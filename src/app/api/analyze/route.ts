import { NextRequest, NextResponse } from "next/server";
import { fetchRepoCodebase } from "@/lib/github";
import {
  analyzeCodebaseWithGemini,
  formatGeminiApiErrorResponse,
} from "@/lib/gemini";
import { auth } from "@/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { repoUrl } = body;

    if (!repoUrl || typeof repoUrl !== "string") {
      return NextResponse.json(
        { error: "Please provide a valid GitHub repository URL." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: GEMINI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const session = await auth();
    const userAccessToken = (session as { accessToken?: string } | null)
      ?.accessToken;

    let repoData;
    try {
      repoData = await fetchRepoCodebase(repoUrl, userAccessToken);
    } catch (ghError: unknown) {
      const err = ghError as { status?: number; message?: string };
      if (err.status === 404) {
        return NextResponse.json(
          {
            error:
              "GitHub repository not found. If this is a private repository, sign in with GitHub first.",
          },
          { status: 404 }
        );
      }
      if (err.status === 401 || err.status === 403) {
        return NextResponse.json(
          {
            error:
              "GitHub API authentication or rate limit error. Try signing out and back in, or configuring GITHUB_TOKEN.",
          },
          { status: err.status }
        );
      }
      return NextResponse.json(
        {
          error:
            err.message ||
            "Failed to fetch repository contents from GitHub.",
        },
        { status: 502 }
      );
    }

    if (repoData.files.length === 0) {
      return NextResponse.json(
        {
          error:
            "No supported source code files were found in this repository to analyze.",
        },
        { status: 400 }
      );
    }

    const analysisResult = await analyzeCodebaseWithGemini(repoData);
    return NextResponse.json(analysisResult, { status: 200 });
  } catch (error: unknown) {
    console.error("Analysis API Error:", error);
    const { error: message, status } = formatGeminiApiErrorResponse(
      error,
      "An error occurred while analyzing the codebase."
    );
    return NextResponse.json({ error: message }, { status });
  }
}
