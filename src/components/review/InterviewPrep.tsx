"use client";

import React, { useState } from "react";
import { InterviewQuestion } from "@/types/analysis";
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Send,
  Loader2,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

interface InterviewPrepProps {
  questions: InterviewQuestion[];
}

interface EvaluationResult {
  score: number;
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
}

export default function InterviewPrep({ questions }: InterviewPrepProps) {
  const [revealedIndexes, setRevealedIndexes] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [evaluating, setEvaluating] = useState<Record<number, boolean>>({});
  const [evaluations, setEvaluations] = useState<Record<number, EvaluationResult>>({});

  const toggleReveal = (index: number) => {
    setRevealedIndexes((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleEvaluate = async (index: number, item: InterviewQuestion) => {
    const userAnswer = answers[index];
    if (!userAnswer || !userAnswer.trim()) return;

    setEvaluating((prev) => ({ ...prev, [index]: true }));

    try {
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: item.question,
          topic: item.topic,
          expectedKeyPoints: item.expectedAnswerKeyPoints,
          userAnswer,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEvaluations((prev) => ({ ...prev, [index]: data }));
      }
    } catch (err) {
      console.error("Failed to evaluate:", err);
    } finally {
      setEvaluating((prev) => ({ ...prev, [index]: false }));
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-4 text-xs text-indigo-200">
        💡 <strong>Mock Interview Mode:</strong> Type your answer in the box below each question and click <strong>Evaluate My Answer</strong> to get instant AI grading and technical feedback.
      </div>

      {questions.map((item, idx) => {
        const isRevealed = !!revealedIndexes[idx];
        const isEvaluating = !!evaluating[idx];
        const evaluation = evaluations[idx];

        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition-all space-y-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-indigo-300 mb-2">
                <HelpCircle className="h-3.5 w-3.5" />
                Q{idx + 1} • {item.topic}
              </span>

              <h3 className="text-base font-semibold leading-snug text-white">
                {item.question}
              </h3>
            </div>

            {/* Candidate Answer Input Box */}
            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={answers[idx] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))
                }
                placeholder="Write how you would explain this in a technical interview..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-sm text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleEvaluate(idx, item)}
                  disabled={isEvaluating || !(answers[idx] || "").trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Evaluate My Answer
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleReveal(idx)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  {isRevealed ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      Hide Key Points
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      Reveal Expected Answer Points
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Evaluation Feedback Card */}
            {evaluation && (
              <div className="rounded-xl border border-indigo-500/30 bg-slate-950 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-400">
                    <Sparkles className="h-4 w-4" />
                    AI Interviewer Feedback
                  </div>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                      evaluation.score >= 8
                        ? "bg-emerald-500/20 text-emerald-300"
                        : evaluation.score >= 5
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    Score: {evaluation.score}/10
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {evaluation.feedbackSummary}
                </p>

                {evaluation.strengths.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-400">
                      What you covered well:
                    </div>
                    <ul className="space-y-1">
                      {evaluation.strengths.map((s, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-1.5 text-xs text-slate-300"
                        >
                          <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.improvements.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-amber-400">
                      Points to strengthen:
                    </div>
                    <ul className="space-y-1">
                      {evaluation.improvements.map((imp, iIdx) => (
                        <li
                          key={iIdx}
                          className="flex items-start gap-1.5 text-xs text-slate-300"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Expected Key Talking Points */}
            {isRevealed && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Expected Key Talking Points
                </div>
                <ul className="space-y-2">
                  {item.expectedAnswerKeyPoints.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                    >
                      <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}