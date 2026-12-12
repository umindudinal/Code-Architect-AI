"use client";

import React from "react";
import { GitFork } from "lucide-react";

interface CodeScoreCardProps {
  repoName: string;
  qualityScore: number;
  architectureSummary: string;
}

export default function CodeScoreCard({
  repoName,
  qualityScore,
  architectureSummary,
}: CodeScoreCardProps) {
  const getScoreMeta = (score: number) => {
    if (score >= 80) {
      return {
        text: "text-emerald-600 dark:text-emerald-400",
        bar: "bg-emerald-500 dark:bg-emerald-400",
        pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/20 dark:text-emerald-400",
        label: "Production Ready",
      };
    }
    if (score >= 60) {
      return {
        text: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500 dark:bg-amber-400",
        pill: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-500/20 dark:text-amber-400",
        label: "Needs Polish",
      };
    }
    return {
      text: "text-rose-600 dark:text-rose-400",
      bar: "bg-rose-500 dark:bg-rose-400",
      pill: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:border-rose-500/20 dark:text-rose-400",
      label: "Needs Refactoring",
    };
  };

  const clampedScore = Math.max(0, Math.min(100, qualityScore));
  const meta = getScoreMeta(clampedScore);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111113]">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-300">
            <GitFork className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            {repoName}
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            System Architecture Overview
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {architectureSummary}
          </p>
        </div>

        {/* Tabular Quality Score Block */}
        <div className="w-full shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 p-4 md:w-56 dark:border-zinc-800 dark:bg-[#09090B]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Quality Score
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-medium ${meta.pill}`}
            >
              {meta.label}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1 font-mono tabular-nums">
            <span className={`text-3xl font-semibold ${meta.text}`}>
              {clampedScore}
            </span>
            <span className="text-sm text-zinc-400 dark:text-zinc-500">
              /100
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all ${meta.bar}`}
              style={{ width: `${clampedScore}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
