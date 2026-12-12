import { Octokit } from "octokit";

// 1. Extract owner and repo name from a GitHub URL
export function parseGitHubUrl(
  url: string
): { owner: string; repo: string } | null {
  try {
    const cleanUrl = url.trim().replace(/\.git$/, "").replace(/\/$/, "");
    const parsed = new URL(cleanUrl);
    if (parsed.hostname !== "github.com") return null;

    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;

    return { owner: parts[0], repo: parts[1] };
  } catch {
    return null;
  }
}

// 2. Select relevant source and configuration files for analysis
const ALLOWED_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".py",
  ".java",
  ".go",
  ".rb",
  ".php",
  ".dart",
  ".sql",
  ".prisma",
];

const IMPORTANT_FILENAMES = [
  "package.json",
  "requirements.txt",
  "pom.xml",
  "pubspec.yaml",
  "docker-compose.yml",
  "Dockerfile",
  ".env.example",
];

const IGNORED_DIRS = [
  "node_modules/",
  ".git/",
  ".next/",
  "dist/",
  "build/",
  "out/",
  "coverage/",
  "__pycache__/",
  "vendor/",
  "assets/",
  "public/",
];

function isRelevantFile(filePath: string): boolean {
  if (
    IGNORED_DIRS.some(
      (dir) => filePath.startsWith(dir) || filePath.includes(`/${dir}`)
    )
  ) {
    return false;
  }

  const fileName = filePath.split("/").pop() || "";
  if (IMPORTANT_FILENAMES.includes(fileName)) return true;

  return ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));
}

export interface FetchedFile {
  path: string;
  content: string;
}

function getCauseDetail(error: unknown): string {
  const err = error as {
    message?: string;
    cause?: { code?: string; message?: string };
  } | null;
  const causeCode = err?.cause?.code;
  const causeMsg = err?.cause?.message;
  if (causeCode && causeMsg) return `${causeCode}: ${causeMsg}`;
  if (causeCode) return causeCode;
  if (causeMsg) return causeMsg;
  return err?.message || "Unknown network error";
}

async function withGitHubRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const err = error as { status?: number; message?: string } | null;
      const msg = (err?.message || "").toLowerCase();
      const isTransient =
        msg.includes("fetch failed") ||
        msg.includes("econnreset") ||
        msg.includes("etimedout") ||
        err?.status === 502 ||
        err?.status === 503;

      if (!isTransient || attempt === retries) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

// 3. Fetch repository file tree and key file contents
export async function fetchRepoCodebase(
  repoUrl: string,
  userAccessToken?: string
) {
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL.");
  }

  const octokit = new Octokit({
    auth: userAccessToken || process.env.GITHUB_TOKEN || undefined,
  });

  const { owner, repo } = parsed;

  const { repoData, treeData } = await (async () => {
    try {
      const repoResponse = await withGitHubRetry(() =>
        octokit.rest.repos.get({ owner, repo })
      );
      const treeResponse = await withGitHubRetry(() =>
        octokit.rest.git.getTree({
          owner,
          repo,
          tree_sha: repoResponse.data.default_branch,
          recursive: "true",
        })
      );
      return {
        repoData: repoResponse.data,
        treeData: treeResponse.data,
      };
    } catch (error) {
      const err = error as { status?: number; message?: string } | null;
      if (err?.status === 404 || err?.status === 401 || err?.status === 403) {
        throw error;
      }
      const detail = getCauseDetail(error);
      throw new Error(`GitHub API request failed (${detail}).`);
    }
  })();

  const defaultBranch = repoData.default_branch;

  const allFiles = treeData.tree
    .filter((item) => item.type === "blob" && item.path)
    .map((item) => item.path as string);

  const relevantPaths = allFiles.filter(isRelevantFile);

  // Prioritize architecturally significant files
  const priorityKeywords = [
    "package.json",
    "pubspec.yaml",
    "schema",
    "model",
    "route",
    "api",
    "controller",
    "service",
    "auth",
    "server",
    "app",
    "index",
    "main",
  ];

  const prioritizedPaths = relevantPaths.sort((a, b) => {
    const aScore = priorityKeywords.some((k) => a.toLowerCase().includes(k))
      ? 1
      : 0;
    const bScore = priorityKeywords.some((k) => b.toLowerCase().includes(k))
      ? 1
      : 0;
    return bScore - aScore;
  });

  // Fetch up to 25 files in bounded batches of 5 to avoid socket exhaustion
  const filesToFetch = prioritizedPaths.slice(0, 25);
  const fetchedFiles: FetchedFile[] = [];
  const BATCH_SIZE = 5;

  for (let i = 0; i < filesToFetch.length; i += BATCH_SIZE) {
    const batch = filesToFetch.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (path) => {
        try {
          const { data } = await withGitHubRetry(() =>
            octokit.rest.repos.getContent({
              owner,
              repo,
              path,
              ref: defaultBranch,
            })
          );

          if ("content" in data && data.encoding === "base64") {
            const decoded = Buffer.from(data.content, "base64").toString(
              "utf-8"
            );
            fetchedFiles.push({
              path,
              content: decoded.slice(0, 8000),
            });
          }
        } catch (err) {
          console.warn(`Failed to fetch ${path}:`, err);
        }
      })
    );
  }

  return {
    repoName: `${owner}/${repo}`,
    description: repoData.description || "",
    language: repoData.language || "Unknown",
    fileTree: allFiles.slice(0, 150),
    files: fetchedFiles,
  };
}
