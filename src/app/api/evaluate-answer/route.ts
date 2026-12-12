import { NextRequest, NextResponse } from "next/server";
import { Type, Schema } from "@google/genai";
import {
  formatGeminiApiErrorResponse,
  generateStructuredJson,
} from "@/lib/gemini";

interface EvaluationResponse {
  score: number;
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
}

const evaluationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description:
        "Score out of 10 based on technical accuracy and completeness",
    },
    feedbackSummary: {
      type: Type.STRING,
      description:
        "Constructive 2-3 sentence feedback from a senior technical interviewer perspective",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Key technical concepts the candidate explained well",
    },
    improvements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Important points or edge cases the candidate missed",
    },
  },
  required: ["score", "feedbackSummary", "strengths", "improvements"],
};

export async function POST(req: NextRequest) {
  try {
    const { question, topic, expectedKeyPoints, userAnswer } = await req.json();

    if (!userAnswer || !userAnswer.trim()) {
      return NextResponse.json(
        { error: "Please enter an answer before submitting for evaluation." },
        { status: 400 }
      );
    }

    const prompt = `
You are a Senior Software Engineer conducting a technical interview. Evaluate the candidate's answer fairly, constructively, and strictly based on technical depth.

Topic: ${topic}
Interview Question: ${question}

Expected Key Technical Points:
${expectedKeyPoints.map((p: string, i: number) => `${i + 1}. ${p}`).join("\n")}

Candidate's Answer:
"${userAnswer}"

Provide a score out of 10, a concise summary of how well they answered, what they got right (strengths), and what key technical details they missed (improvements).
`;

    const evaluation = await generateStructuredJson<EvaluationResponse>(
      prompt,
      evaluationSchema
    );

    return NextResponse.json(evaluation, { status: 200 });
  } catch (error: unknown) {
    console.error("Evaluation Error:", error);
    const { error: message, status } = formatGeminiApiErrorResponse(
      error,
      "Failed to evaluate your answer."
    );
    return NextResponse.json({ error: message }, { status });
  }
}
