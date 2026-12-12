import { Octokit } from "octokit";

// 1. GitHub URL එකෙන් owner සහ repo name වෙන් කරගැනීම
export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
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

// 2. Analyze කිරීමට සුදුසු code files පමණක් තෝරාගැනීම
const ALLOWED_EXTENSIONS = [
  ".ts", ".tsx", ".js", ".jsx", ".py", ".java", ".go", ".rb", ".php", ".dart", ".sql", ".prisma"
];

const IMPORTANT_FILENAMES = [
  "package.json", "requirements.txt", "pom.xml", "pubspec.yaml", "docker-compose.yml", "Dockerfile", ".env.example"
];

const IGNORED_DIRS = [
  "node_modules/", ".git/", ".next/", "dist/", "build/", "out/", "coverage/", "__pycache__/", "vendor/", "assets/", "public/"
];

function isRelevantFile(filePath: string): boolean {
  if (IGNORED_DIRS.some((dir) => filePath.startsWith(dir) || filePath.includes(`/${dir}`))) {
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

// 3. Repository file tree සහ key files content fetch කිරීම (Private repos සඳහා userAccessToken සමඟ)
export async function fetchRepoCodebase(repoUrl: string, userAccessToken?: string) {
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL.");
  }

  // User login වී ඇත්නම් එයාගේ OAuth token එකත්, නැත්නම් server GITHUB_TOKEN එකත් පාවිච්චි කරයි
  const octokit = new Octokit({
    auth: userAccessToken || process.env.GITHUB_TOKEN || undefined,
  });

  const { owner, repo } = parsed;

  // Repo metadata සහ default branch එක ලබාගැනීම
  const { data: repoData } = await octokit.rest.repos.get({ owner, repo });
  const defaultBranch = repoData.default_branch;

  // Recursive file tree එක fetch කිරීම
  const { data: treeData } = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: defaultBranch,
    recursive: "true",
  });

  const allFiles = treeData.tree
    .filter((item) => item.type === "blob" && item.path)
    .map((item) => item.path as string);

  // Relevant code files පමණක් filter කිරීම
  const relevantPaths = allFiles.filter(isRelevantFile);

  // Architecture සඳහා වැදගත් files වලට priority ලබා දීම (config, routes, models, controllers, main pages)
  const prioritizedPaths = relevantPaths.sort((a, b) => {
    const priorityKeywords = [
      "package.json",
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
    const aScore = priorityKeywords.some((k) => a.toLowerCase().includes(k)) ? 1 : 0;
    const bScore = priorityKeywords.some((k) => b.toLowerCase().includes(k)) ? 1 : 0;
    return bScore - aScore;
  });

  // Top 25 files වල content පමණක් fetch කිරීම (Rate limit සහ AI context සඳහා)
  const filesToFetch = prioritizedPaths.slice(0, 25);
  const fetchedFiles: FetchedFile[] = [];

  await Promise.all(
    filesToFetch.map(async (path) => {
      try {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path,
          ref: defaultBranch,
        });

        if ("content" in data && data.encoding === "base64") {
          const decoded = Buffer.from(data.content, "base64").toString("utf-8");
          // ඉතා විශාල single files truncate කිරීම (characters 8000 කට)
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

  return {
    repoName: `${owner}/${repo}`,
    description: repoData.description || "",
    language: repoData.language || "Unknown",
    fileTree: allFiles.slice(0, 150), // සම්පූර්ණ folder structure එක AI එකට පෙන්වීමට
    files: fetchedFiles,
  };
}