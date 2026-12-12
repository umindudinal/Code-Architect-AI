"use client";

import React, { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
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
  LogOut,
} from "lucide-react";

type ActiveTab = "architecture" | "security" | "interview";

interface UserRepo {
  id: number;
  fullName: string;
  htmlUrl: string;
  isPrivate: boolean;
  language: string | null;
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const [userRepos, setUserRepos] = useState<UserRepo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);

  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RepoAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("architecture");

  useEffect(() => {
    if (status === "authenticated") {
      setLoadingRepos(true);
      fetch("/api/repos")
        .then((res) => res.json())
        .then((data) => {
          if (data.repos) setUserRepos(data.repos);
        })
        .catch((err) => console.error("Repo list error:", err))
        .finally(() => setLoadingRepos(false));
    } else {
      setUserRepos([]);
    }
  }, [status]);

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

          {/* GitHub Auth Controls */}
          <div>
            {status === "loading" ? (
              <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-800" />
            ) : session?.user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
                  {session.user.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="h-6 w-6 rounded-full"
                    />
                  )}
                  <span className="text-xs font-medium text-slate-200 hidden sm:inline">
                    {session.user.name}
                  </span>
                </div>
                <button
                  onClick={() => signOut()}
                  title="Sign out"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn("github")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-all"
              >
                <GitHubIcon className="h-4 w-4" />
                Sign in with GitHub
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {/* Hero & URL Input Section */}
        <section className="mx-auto max-w-3xl text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Visualize & Audit Any{" "}
            <span className="bg-linear-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              GitHub Repository
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            {session?.user
              ? "Select one of your public or private repositories below, or paste any GitHub URL."
              : "Paste a public GitHub URL below, or sign in with GitHub to analyze your private repositories."}
          </p>

          {/* Logged-in User's Repository Dropdown */}
          {session?.user && (
            <div className="mx-auto max-w-xl text-left">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Your GitHub Repositories ({userRepos.length})
              </label>
              <select
                disabled={loadingRepos || loading}
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="">
                  {loadingRepos
                    ? "Loading your repositories..."
                    : "-- Select a repository from your account --"}
                </option>
                {userRepos.map((repo) => (
                  <option key={repo.id} value={repo.htmlUrl}>
                    {repo.isPrivate ? "🔒 [Private]" : "🌐 [Public]"} {repo.fullName}{" "}
                    {repo.language ? `(${repo.language})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <form
            onSubmit={handleAnalyze}
            className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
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

          {/* Quick Sample Fill (When not logged in) */}
          {!session?.user && !result && !loading && (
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
            <CodeScoreCard
              repoName={result.repoName}
              qualityScore={result.qualityScore}
              architectureSummary={result.architectureSummary}
            />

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
                    repoName={result.repoName}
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