"use client";

import React, { useState } from "react";
import { InterviewQuestion } from "@/types/analysis";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Send,
  Loader2,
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
  const [revealedIndexes, setRevealedIndexes] = useState<
    Record<number, boolean>
  >({});
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [evaluating, setEvaluating] = useState<Record<number, boolean>>({});
  const [evaluations, setEvaluations] = useState<
    Record<number, EvaluationResult>
  >({});
  const [evalErrors, setEvalErrors] = useState<Record<number, string>>({});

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
    setEvalErrors((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });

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
      } else {
        setEvalErrors((prev) => ({
          ...prev,
          [index]: data.error || "Failed to evaluate your answer.",
        }));
      }
    } catch (err) {
      console.error("Failed to evaluate:", err);
      setEvalErrors((prev) => ({
        ...prev,
        [index]: "Network error while evaluating your answer.",
      }));
    } finally {
      setEvaluating((prev) => ({ ...prev, [index]: false }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-400">
        <span>
          <strong className="font-medium text-zinc-900 dark:text-zinc-200">
            Mock Interview Mode:
          </strong>{" "}
          Draft your technical response below and submit for structured grading.
        </span>
        <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline dark:text-zinc-500">
          {questions.length} questions
        </span>
      </div>

      {questions.map((item, idx) => {
        const isRevealed = !!revealedIndexes[idx];
        const isEvaluating = !!evaluating[idx];
        const evaluation = evaluations[idx];
        const evalError = evalErrors[idx];
        const questionNumber = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={idx}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111113]"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  Q{questionNumber}
                </span>
                <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-700 dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-300">
                  {item.topic}
                </span>
              </div>

              <h3 className="text-sm font-semibold leading-snug text-zinc-900 sm:text-base dark:text-zinc-100">
                {item.question}
              </h3>
            </div>

            {/* Candidate Answer Input */}
            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={answers[idx] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))
                }
                placeholder="Write how you would explain this architecture decision in a technical interview..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-900 placeholder-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none sm:text-sm dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-zinc-600 dark:focus:bg-[#09090B]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleEvaluate(idx, item)}
                  disabled={isEvaluating || !(answers[idx] || "").trim()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Send className="h-3 w-3" />
                      Evaluate Answer
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleReveal(idx)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                >
                  {isRevealed ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      Hide Key Points
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      Show Key Points
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Evaluation Error */}
            {evalError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/25 dark:bg-rose-950/20 dark:text-rose-200">
                {evalError}
              </div>
            )}

            {/* Evaluation Readout */}
            {evaluation && (
              <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#09090B]">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5 dark:border-zinc-800/80">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Evaluation Feedback
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                      evaluation.score >= 8
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : evaluation.score >= 5
                        ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        : "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {evaluation.score}/10
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {evaluation.feedbackSummary}
                </p>

                {evaluation.strengths.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Covered Well
                    </div>
                    <ul className="space-y-1">
                      {evaluation.strengths.map((s, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.improvements.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Gaps &amp; Improvements
                    </div>
                    <ul className="space-y-1">
                      {evaluation.improvements.map((imp, iIdx) => (
                        <li
                          key={iIdx}
                          className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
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
              <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800/90 dark:bg-[#09090B]">
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Expected Key Talking Points
                </div>
                <ul className="space-y-1.5">
                  {item.expectedAnswerKeyPoints.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300"
                    >
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
