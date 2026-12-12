"use client";

import React, { useState } from "react";
import { InterviewQuestion } from "@/types/analysis";
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";

interface InterviewPrepProps {
  questions: InterviewQuestion[];
}

export default function InterviewPrep({ questions }: InterviewPrepProps) {
  const [revealedIndexes, setRevealedIndexes] = useState<Record<number, boolean>>({});

  const toggleReveal = (index: number) => {
    setRevealedIndexes((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-4 text-xs text-indigo-200">
        💡 <strong>Interview Practice Tip:</strong> Try answering each question out loud first, then expand the expected key talking points to verify your explanation.
      </div>

      {questions.map((item, idx) => {
        const isRevealed = !!revealedIndexes[idx];

        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition-all"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-indigo-300">
                <HelpCircle className="h-3.5 w-3.5" />
                Q{idx + 1} • {item.topic}
              </span>
            </div>

            <h3 className="text-base font-semibold leading-snug text-white">
              {item.question}
            </h3>

            <button
              onClick={() => toggleReveal(idx)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
            >
              {isRevealed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Hide Expected Answer Points
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Reveal Expected Answer Points
                </>
              )}
            </button>

            {isRevealed && (
              <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Key Talking Points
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