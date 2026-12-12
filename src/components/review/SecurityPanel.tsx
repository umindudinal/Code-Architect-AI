"use client";

import React from "react";
import { SecurityIssue } from "@/types/analysis";
import { ShieldAlert, AlertTriangle, Info, FileCode, Wrench, CheckCircle2 } from "lucide-react";

interface SecurityPanelProps {
  issues: SecurityIssue[];
}

const SEVERITY_CONFIG = {
  high: {
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
    border: "border-rose-500/30",
    icon: ShieldAlert,
    iconColor: "text-rose-400",
    order: 1,
  },
  medium: {
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    border: "border-amber-500/30",
    icon: AlertTriangle,
    iconColor: "text-amber-400",
    order: 2,
  },
  low: {
    badge: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    border: "border-sky-500/30",
    icon: Info,
    iconColor: "text-sky-400",
    order: 3,
  },
};

export default function SecurityPanel({ issues }: SecurityPanelProps) {
  const sortedIssues = [...issues].sort(
    (a, b) =>
      (SEVERITY_CONFIG[a.severity]?.order || 99) -
      (SEVERITY_CONFIG[b.severity]?.order || 99)
  );

  if (sortedIssues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-400 mb-3" />
        <h3 className="text-lg font-semibold text-white">No Major Issues Detected</h3>
        <p className="text-sm text-slate-400 mt-1">
          Gemini didn&apos;t spot critical security flaws or bottlenecks in the analyzed files.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedIssues.map((issue, idx) => {
        const config = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.medium;
        const Icon = config.icon;

        return (
          <div
            key={idx}
            className={`rounded-xl border ${config.border} bg-slate-900/70 p-5 transition-all hover:bg-slate-900`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon className={`h-5 w-5 shrink-0 ${config.iconColor}`} />
                <h3 className="text-base font-bold text-white">{issue.title}</h3>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${config.badge}`}
              >
                {issue.severity} Severity
              </span>
            </div>

            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-mono text-slate-300 border border-slate-800">
              <FileCode className="h-3.5 w-3.5 text-slate-400" />
              {issue.filePath}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {issue.description}
            </p>

            <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1">
                <Wrench className="h-3.5 w-3.5" />
                Recommended Fix
              </div>
              <p className="text-xs leading-relaxed text-slate-200">
                {issue.fixSuggestion}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}