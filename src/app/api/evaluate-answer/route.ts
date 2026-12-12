import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const evaluationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Score out of 10 based on technical accuracy and completeness",
    },
    feedbackSummary: {
      type: Type.STRING,
      description: "Constructive 2-3 sentence feedback from a senior technical interviewer perspective",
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
        { error: "කරුණාකර ඔබේ පිළිතුර ඇතුළත් කරන්න." },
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

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: evaluationSchema,
        temperature: 0.2,
      },
    });

    if (!response.text) {
      throw new Error("Empty evaluation response from Gemini.");
    }

    return NextResponse.json(JSON.parse(response.text), { status: 200 });
  } catch (error: unknown) {
    console.error("Evaluation Error:", error);
    return NextResponse.json(
      { error: "පිළිතුර ඇගයීමේදී දෝෂයක් ඇති විය." },
      { status: 500 }
    );
  }
}