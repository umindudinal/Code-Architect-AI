"use client";

import React from "react";
import { Award, Layers } from "lucide-react";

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
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 60) return "text-amber-400 border-amber-500/40 bg-amber-500/10";
    return "text-rose-400 border-rose-500/40 bg-rose-500/10";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Production Ready";
    if (score >= 60) return "Good / Needs Polish";
    return "Needs Refactoring";
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-medium text-indigo-300">
            <Layers className="h-3.5 w-3.5" />
            {repoName}
          </div>
          <h2 className="text-xl font-bold text-white">System Architecture Overview</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {architectureSummary}
          </p>
        </div>

        {/* Quality Score Badge */}
        <div
          className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-6 py-4 ${getScoreColor(
            qualityScore
          )}`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider opacity-90">
            <Award className="h-4 w-4" />
            Code Quality
          </div>
          <div className="mt-1 text-4xl font-extrabold">
            {qualityScore}
            <span className="text-lg font-medium opacity-70">/100</span>
          </div>
          <div className="mt-1 text-xs font-medium">{getScoreLabel(qualityScore)}</div>
        </div>
      </div>
    </div>
  );
}