"use client";

import React from "react";
import { SecurityIssue } from "@/types/analysis";
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  FileCode,
  Wrench,
  CheckCircle2,
} from "lucide-react";

interface SecurityPanelProps {
  issues: SecurityIssue[];
}

const SEVERITY_CONFIG = {
  high: {
    badge:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400",
    accentBar: "bg-rose-500/80 dark:bg-rose-500/70",
    icon: ShieldAlert,
    iconColor: "text-rose-600 dark:text-rose-400",
    order: 1,
  },
  medium: {
    badge:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    accentBar: "bg-amber-500/80 dark:bg-amber-500/70",
    icon: AlertTriangle,
    iconColor: "text-amber-600 dark:text-amber-400",
    order: 2,
  },
  low: {
    badge:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    accentBar: "bg-sky-500/80 dark:bg-sky-500/70",
    icon: Info,
    iconColor: "text-sky-600 dark:text-sky-400",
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-[#111113]">
        <CheckCircle2 className="mb-3 h-8 w-8 text-emerald-600 dark:text-emerald-400" />
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          No critical vulnerabilities detected
        </h3>
        <p className="mt-1 max-w-md text-xs text-zinc-600 dark:text-zinc-400">
          Static and AI review did not flag security vulnerabilities or major
          bottlenecks in the inspected files.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedIssues.map((issue, idx) => {
        const config = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.medium;
        const Icon = config.icon;

        return (
          <div
            key={idx}
            className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#111113] dark:hover:border-zinc-700"
          >
            <span
              className={`absolute inset-y-0 left-0 w-0.5 ${config.accentBar}`}
            />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 shrink-0 ${config.iconColor}`} />
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {issue.title}
                </h3>
              </div>

              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${config.badge}`}
              >
                {issue.severity}
              </span>
            </div>

            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-[#09090B] dark:text-zinc-400">
              <FileCode className="h-3 w-3 text-zinc-400 dark:text-zinc-500" />
              {issue.filePath}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              {issue.description}
            </p>

            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800/90 dark:bg-[#09090B]">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Wrench className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                Remediation
              </div>
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {issue.fixSuggestion}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
