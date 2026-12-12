"use client";

import React, { useState } from "react";
import { RepoAnalysisResult } from "@/types/analysis";
import ArchitectureFlow from "@/components/visualizer/ArchitectureFlow";
import CodeScoreCard from "@/components/review/CodeScoreCard";
import SecurityPanel from "@/components/review/SecurityPanel";
import InterviewPrep from "@/components/review/InterviewPrep";
import {
  GitBranch,
  Search,
  Loader2,
  Network,
  ShieldAlert,
  MessageSquareCode,
  AlertCircle,
  Sparkles,
} from "lucide-react";

type ActiveTab = "architecture" | "security" | "interview";

export default function HomePage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RepoAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("architecture");

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: repoUrl.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze repository.");
      }

      setResult(data);
      setActiveTab("architecture");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                CodeArchitect <span className="text-indigo-400">AI</span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Automated System Architecture, Security Audit & Interview Prep
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {/* Hero & URL Input Section */}
        <section className="mx-auto max-w-3xl text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Visualize & Audit Any{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              GitHub Repository
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Paste a public GitHub repository URL to generate an interactive
            architecture node-graph, uncover security flaws, and practice
            tailored technical interview questions.
          </p>

          <form
            onSubmit={handleAnalyze}
            className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="relative flex-1">
              <GitBranch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="url"
                required
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
                disabled={loading}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !repoUrl.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Analyze Repo
                </>
              )}
            </button>
          </form>

          {/* Quick Sample Fill */}
          {!result && !loading && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-slate-500">
              <span>Try sample:</span>
              <button
                type="button"
                onClick={() =>
                  setRepoUrl("https://github.com/umindudinal/GuideLanka-2.0")
                }
                className="rounded-md border border-slate-800 bg-slate-900/60 px-2.5 py-1 text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
              >
                umindudinal/GuideLanka-2.0
              </button>
            </div>
          )}
        </section>

        {/* Loading State */}
        {loading && (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center space-y-4">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-400" />
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">
                Scanning Repository & Mapping Architecture...
              </h3>
              <p className="text-xs text-slate-400">
                Fetching file tree via GitHub API and running deep code analysis
                with Gemini. This usually takes 5–12 seconds.
              </p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mx-auto max-w-2xl flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="font-semibold">Analysis Failed</p>
              <p className="text-xs text-rose-300/90 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Analysis Results Workspace */}
        {result && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Overview & Score Card */}
            <CodeScoreCard
              repoName={result.repoName}
              qualityScore={result.qualityScore}
              architectureSummary={result.architectureSummary}
            />

            {/* Workspace Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              <button
                onClick={() => setActiveTab("architecture")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === "architecture"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Network className="h-4 w-4" />
                Architecture Diagram
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs">
                  {result.nodes.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("security")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === "security"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                Security & Bottlenecks
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs">
                  {result.securityIssues.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("interview")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === "interview"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <MessageSquareCode className="h-4 w-4" />
                Interview Prep Q&A
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs">
                  {result.interviewQuestions.length}
                </span>
              </button>
            </div>

            {/* Tab Content */}
            <div>
              {activeTab === "architecture" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      💡 Click any node on the canvas to inspect its file path
                      and AI refactoring suggestions.
                    </span>
                    <div className="hidden sm:flex items-center gap-3">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                        Frontend
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        API
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        Service
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
                        Database
                      </span>
                    </div>
                  </div>
                  <ArchitectureFlow
                    nodes={result.nodes}
                    edges={result.edges}
                  />
                </div>
              )}

              {activeTab === "security" && (
                <SecurityPanel issues={result.securityIssues} />
              )}

              {activeTab === "interview" && (
                <InterviewPrep questions={result.interviewQuestions} />
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}