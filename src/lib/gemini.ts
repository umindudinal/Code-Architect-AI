import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FetchedFile } from "./github";
import { RepoAnalysisResult } from "@/types/analysis";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL_FALLBACK_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
] as const;

export interface ParsedGeminiError {
  status?: number;
  message: string;
}

export function parseGeminiError(error: unknown): ParsedGeminiError {
  const err = error as {
    status?: number;
    message?: string;
    cause?: { code?: string; message?: string };
  } | null;
  let status = err?.status;
  let message = err?.message || "Unexpected Gemini API error.";

  if (typeof message === "string" && message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(message) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.code && !status) {
        status = parsed.error.code;
      }
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // Keep original message if JSON parsing fails
    }
  }

  if (message.toLowerCase() === "fetch failed" && err?.cause) {
    const causeDetail = [err.cause.code, err.cause.message]
      .filter(Boolean)
      .join(": ");
    if (causeDetail) {
      message = `Network request failed (${causeDetail})`;
    }
  }

  return { status, message };
}

function isRetryableStatus(status?: number, message?: string): boolean {
  if (status === 429 || status === 503 || status === 500) return true;
  const normalized = (message || "").toLowerCase();
  return (
    normalized.includes("high demand") ||
    normalized.includes("unavailable") ||
    normalized.includes("rate limit") ||
    normalized.includes("resource_exhausted") ||
    normalized.includes("fetch failed") ||
    normalized.includes("network request failed") ||
    normalized.includes("econnreset") ||
    normalized.includes("etimedout") ||
    normalized.includes("und_err")
  );
}

function isModelUnavailableError(status?: number, message?: string): boolean {
  if (status === 404) return true;
  const normalized = (message || "").toLowerCase();
  return (
    normalized.includes("not found") ||
    normalized.includes("not supported") ||
    normalized.includes("no longer available") ||
    normalized.includes("deprecated")
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calls Gemini with structured JSON output, retrying transient overload/rate-limit
 * errors and falling back across Flash models before failing.
 */
export async function generateStructuredJson<T>(
  prompt: string,
  schema: Schema
): Promise<T> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Server configuration error: GEMINI_API_KEY is missing.");
  }

  let lastError: unknown;

  for (let i = 0; i < MODEL_FALLBACK_CHAIN.length; i++) {
    const model = MODEL_FALLBACK_CHAIN[i];
    const maxAttempts = i === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.2,
          },
        });

        if (!response.text) {
          throw new Error(`Empty response received from Gemini (${model}).`);
        }

        return JSON.parse(response.text) as T;
      } catch (err) {
        lastError = err;
        const { status, message } = parseGeminiError(err);

        if (isModelUnavailableError(status, message)) {
          console.warn(`Gemini model ${model} unavailable, switching fallback.`);
          break;
        }

        if (isRetryableStatus(status, message)) {
          if (attempt < maxAttempts) {
            console.warn(
              `Gemini ${model} returned ${status ?? "transient error"}, retrying in 800ms...`
            );
            await sleep(800);
            continue;
          }
          console.warn(
            `Gemini ${model} overloaded (${status ?? "transient"}), trying next fallback model.`
          );
          break;
        }

        throw err;
      }
    }
  }

  throw lastError;
}

export function formatGeminiApiErrorResponse(
  error: unknown,
  fallbackMessage: string
): { error: string; status: number } {
  const { status, message } = parseGeminiError(error);

  if (status === 429) {
    return {
      error:
        "Gemini API rate limit reached across available models. Please wait a moment and try again.",
      status: 429,
    };
  }

  if (status === 503 || message.toLowerCase().includes("high demand")) {
    return {
      error:
        "Gemini AI is currently experiencing high demand (503). Automatic retries and fallback models were also busy — please try again shortly.",
      status: 503,
    };
  }

  return {
    error: message || fallbackMessage,
    status: status && status >= 400 && status < 600 ? status : 500,
  };
}

// Gemini Structured Output Schema
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    repoName: {
      type: Type.STRING,
      description: "Repository name in owner/repo format",
    },
    qualityScore: {
      type: Type.INTEGER,
      description:
        "Overall code quality, maintainability, and architecture score from 0 to 100",
    },
    architectureSummary: {
      type: Type.STRING,
      description:
        "A concise 2-3 sentence overview of the system architecture, tech stack, and data flow.",
    },
    nodes: {
      type: Type.ARRAY,
      description:
        "Key architectural components (frontend pages, API routes, services, database models)",
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description:
              "Unique short identifier for the node (e.g., 'node-1', 'auth-api', 'user-model')",
          },
          label: {
            type: Type.STRING,
            description:
              "Human-readable name of the component (e.g., 'Auth API Route', 'User Schema', 'Dashboard UI')",
          },
          type: {
            type: Type.STRING,
            enum: ["frontend", "api", "database", "service"],
            description: "Layer category of this component",
          },
          filePath: {
            type: Type.STRING,
            description:
              "Primary file path in the repository associated with this node",
          },
          summary: {
            type: Type.STRING,
            description:
              "Brief explanation of what this component does and any refactoring suggestions for it.",
          },
        },
        required: ["id", "label", "type", "filePath", "summary"],
      },
    },
    edges: {
      type: Type.ARRAY,
      description:
        "Connections/dependencies showing how data or requests flow between nodes",
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: "Unique edge ID (e.g., 'edge-1')",
          },
          source: {
            type: Type.STRING,
            description: "ID of the source node",
          },
          target: {
            type: Type.STRING,
            description: "ID of the target node",
          },
          label: {
            type: Type.STRING,
            description:
              "Short label describing the interaction (e.g., 'POST /login', 'queries', 'renders')",
          },
        },
        required: ["id", "source", "target"],
      },
    },
    securityIssues: {
      type: Type.ARRAY,
      description:
        "Identified security vulnerabilities, exposed secrets, missing validations, or performance bottlenecks",
      items: {
        type: Type.OBJECT,
        properties: {
          severity: {
            type: Type.STRING,
            enum: ["high", "medium", "low"],
          },
          title: {
            type: Type.STRING,
            description:
              "Short title of the security flaw or performance bottleneck",
          },
          filePath: {
            type: Type.STRING,
            description: "File path where the issue occurs",
          },
          description: {
            type: Type.STRING,
            description: "Detailed explanation of the vulnerability or bottleneck",
          },
          fixSuggestion: {
            type: Type.STRING,
            description: "Actionable code fix or architectural improvement",
          },
        },
        required: [
          "severity",
          "title",
          "filePath",
          "description",
          "fixSuggestion",
        ],
      },
    },
    interviewQuestions: {
      type: Type.ARRAY,
      description:
        "5 realistic technical interview questions tailored specifically to this repository's architecture and code choices",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description:
              "The technical interview question referencing specific files, patterns, or tech in this repo",
          },
          topic: {
            type: Type.STRING,
            description:
              "Category (e.g., 'System Design', 'Security', 'Database Optimization', 'State Management')",
          },
          expectedAnswerKeyPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "3-4 key technical points the candidate should mention to ace this question",
          },
        },
        required: ["question", "topic", "expectedAnswerKeyPoints"],
      },
    },
  },
  required: [
    "repoName",
    "qualityScore",
    "architectureSummary",
    "nodes",
    "edges",
    "securityIssues",
    "interviewQuestions",
  ],
};

interface AnalyzeInput {
  repoName: string;
  description: string;
  language: string;
  fileTree: string[];
  files: FetchedFile[];
}

export async function analyzeCodebaseWithGemini(
  input: AnalyzeInput
): Promise<RepoAnalysisResult> {
  const formattedFiles = input.files
    .map((f) => `--- FILE: ${f.path} ---\n${f.content}`)
    .join("\n\n");

  const prompt = `
You are a Principal Software Architect and Senior Security Engineer conducting a deep-dive code review and architecture mapping of a GitHub repository.

Repository: ${input.repoName}
Primary Language: ${input.language}
Description: ${input.description || "No description provided"}

Directory Structure (Sample):
${input.fileTree.join("\n")}

Source Code Files:
${formattedFiles}

Instructions:
1. **Architecture Graph (nodes & edges)**: Map out 6 to 14 core architectural nodes (frontend views/components, API routes/controllers, backend services, and database schemas/models) and connect them with directed edges showing real data/control flow. Ensure every edge's 'source' and 'target' strictly match valid 'id' values in your 'nodes' array.
2. **Code Quality Score**: Score from 0-100 based on modularity, error handling, type safety, and structure. Include specific refactoring advice inside each node's 'summary'.
3. **Security & Performance Audit**: Identify concrete security flaws (e.g., missing auth checks, injection risks, hardcoded secrets, CORS issues) and performance bottlenecks (e.g., N+1 queries, missing pagination, unoptimized re-renders).
4. **Developer Interview Prep**: Generate 5 targeted technical interview questions that a hiring manager would ask the developer who built THIS exact repository, including expected key talking points.
`;

  const parsedResult = await generateStructuredJson<RepoAnalysisResult>(
    prompt,
    analysisSchema
  );

  // Filter out invalid edges to prevent React Flow rendering errors
  const validNodeIds = new Set(parsedResult.nodes.map((n) => n.id));
  parsedResult.edges = parsedResult.edges.filter(
    (edge) => validNodeIds.has(edge.source) && validNodeIds.has(edge.target)
  );

  return parsedResult;
}
