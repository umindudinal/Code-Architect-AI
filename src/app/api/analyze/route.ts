import { NextRequest, NextResponse } from "next/server";
import { fetchRepoCodebase } from "@/lib/github";
import { analyzeCodebaseWithGemini } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { repoUrl } = body;

    if (!repoUrl || typeof repoUrl !== "string") {
      return NextResponse.json(
        { error: "කරුණාකර වලංගු GitHub repository URL එකක් ලබා දෙන්න." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: GEMINI_API_KEY is missing." },
        { status: 500 }
      );
    }

    // 1. GitHub repository එකෙන් file tree සහ source files fetch කිරීම
    let repoData;
    try {
      repoData = await fetchRepoCodebase(repoUrl);
    } catch (ghError: unknown) {
      const err = ghError as { status?: number; message?: string };
      if (err.status === 404) {
        return NextResponse.json(
          { error: "GitHub Repository එක හමු නොවීය. URL එක නිවැරදිද සහ repo එක Public දැයි පරීක්ෂා කරන්න." },
          { status: 404 }
        );
      }
      throw ghError;
    }

    if (repoData.files.length === 0) {
      return NextResponse.json(
        { error: "මෙම repository එක තුළ analyze කිරීමට සුදුසු source code files හමු නොවීය." },
        { status: 400 }
      );
    }

    // 2. Fetch කරගත් codebase එක Gemini වෙත යවා analysis එක ලබා ගැනීම
    const analysisResult = await analyzeCodebaseWithGemini(repoData);

    // 3. Frontend එකට සම්පූර්ණ JSON result එක යැවීම
    return NextResponse.json(analysisResult, { status: 200 });

  } catch (error: unknown) {
    console.error("Analysis API Error:", error);

    const err = error as { status?: number; message?: string };

    if (err.status === 429) {
      return NextResponse.json(
        { error: "API rate limit ඉක්මවා ඇත. මඳ වේලාවකින් නැවත උත්සාහ කරන්න." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: err.message || "Codebase එක analyze කිරීමේදී දෝෂයක් ඇති විය." },
      { status: 500 }
    );
  }
}