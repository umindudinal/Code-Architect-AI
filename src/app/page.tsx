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
  ArrowRight,
  Loader2,
  Network,
  ShieldAlert,
  Terminal,
  AlertCircle,
  LogOut,
  Lock,
  Globe,
  ChevronDown,
} from "lucide-react";

type ActiveTab = "architecture" | "security" | "interview";

interface UserRepo {
  id: number;
  fullName: string;
  htmlUrl: string;
  isPrivate: boolean;
  language: string | null;
}

function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="8.5" y="14" width="7" height="7" rx="1.5" />
      <path d="M6.5 10v2.5a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V10" />
      <path d="M12 14v0" />
    </svg>
  );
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

const CAPABILITIES = [
  {
    index: "01",
    title: "Architecture Graph",
    description:
      "Auto-laid-out system topology across frontend, API, service, and database layers with PNG export.",
  },
  {
    index: "02",
    title: "Security & Bottlenecks",
    description:
      "File-level vulnerability detection, severity classification, and concrete remediation steps.",
  },
  {
    index: "03",
    title: "Technical Interview Prep",
    description:
      "Codebase-specific architecture questions with instant AI evaluation against key talking points.",
  },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const [userRepos, setUserRepos] = useState<UserRepo[]>([]);
  const [reposLoaded, setReposLoaded] = useState(false);

  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RepoAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("architecture");

  const loadingRepos = status === "authenticated" && !reposLoaded;
  const visibleRepos = status === "authenticated" ? userRepos : [];

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;
    const loadRepos = async () => {
      try {
        const res = await fetch("/api/repos");
        const data = await res.json();
        if (!cancelled && data.repos) {
          setUserRepos(data.repos);
        }
      } catch (err) {
        console.error("Repo list error:", err);
      } finally {
        if (!cancelled) {
          setReposLoaded(true);
        }
      }
    };

    void loadRepos();
    return () => {
      cancelled = true;
    };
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
    <main className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090B]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-[#111113] text-zinc-100">
              <BrandMark className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-zinc-100">
                CodeArchitect
              </span>
              <span className="hidden sm:inline-flex items-center rounded border border-zinc-800 bg-[#111113] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                Workbench
              </span>
            </div>
          </div>

          {/* Auth Controls */}
          <div>
            {status === "loading" ? (
              <div className="h-8 w-28 animate-pulse rounded-md bg-zinc-900" />
            ) : session?.user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-[#111113] px-2.5 py-1">
                  {session.user.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="h-5 w-5 rounded-full"
                    />
                  )}
                  <span className="hidden text-xs font-medium text-zinc-200 sm:inline">
                    {session.user.name}
                  </span>
                </div>
                <button
                  onClick={() => signOut()}
                  title="Sign out"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-[#111113] px-2.5 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn("github")}
                className="inline-flex h-8 items-center gap-2 rounded-md border border-zinc-800 bg-[#111113] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                Connect GitHub
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {/* Repository Command Bar Section */}
        <section className="space-y-4">
          {!result && (
            <div className="max-w-2xl space-y-2 pt-2">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
                Repository architecture &amp; security analysis
              </h1>
              <p className="text-sm leading-relaxed text-zinc-400">
                {session?.user
                  ? "Choose a repository from your GitHub account or paste any repository URL to inspect its architecture, security posture, and interview surface."
                  : "Enter a public GitHub repository URL or connect your GitHub account to analyze private repositories."}
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            {/* Authenticated User Repository Selector */}
            {session?.user && (
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full max-w-md">
                  <select
                    disabled={loadingRepos || loading}
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    className="h-9 w-full appearance-none rounded-md border border-zinc-800 bg-[#111113] pl-3 pr-8 text-xs text-zinc-200 transition-colors focus:border-zinc-600 focus:outline-none disabled:opacity-50"
                  >
                    <option value="">
                      {loadingRepos
                        ? "Loading your repositories..."
                        : `Select from your GitHub repositories (${visibleRepos.length})`}
                    </option>
                    {visibleRepos.map((repo) => (
                      <option key={repo.id} value={repo.htmlUrl}>
                        {repo.isPrivate ? "[private]" : "[public]"} {repo.fullName}
                        {repo.language ? ` — ${repo.language}` : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                </div>
                <span className="hidden items-center gap-3 font-mono text-[11px] text-zinc-500 sm:inline-flex">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Private access enabled
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3 w-3" /> Public repos
                  </span>
                </span>
              </div>
            )}

            {/* Unified Command Input */}
            <form
              onSubmit={handleAnalyze}
              className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-[#111113] p-1.5 transition-colors focus-within:border-zinc-700 sm:flex-row sm:items-center"
            >
              <div className="relative flex flex-1 items-center">
                <GitBranch className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-500" />
                <input
                  type="url"
                  required
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repository"
                  disabled={loading}
                  className="h-9 w-full bg-transparent pl-9 pr-3 font-mono text-xs sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !repoUrl.trim()}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-zinc-100 px-4 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Analyzing
                  </>
                ) : (
                  <>
                    Analyze repository
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Sample Trigger */}
            {!session?.user && !result && !loading && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span>Sample repository:</span>
                <button
                  type="button"
                  onClick={() =>
                    setRepoUrl("https://github.com/umindudinal/GuideLanka-2.0")
                  }
                  className="rounded border border-zinc-800 bg-[#111113] px-2 py-0.5 font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
                >
                  umindudinal/GuideLanka-2.0
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Idle Capability Grid */}
        {!result && !loading && !error && (
          <section className="grid grid-cols-1 divide-y divide-zinc-800/80 rounded-xl border border-zinc-800/80 bg-[#111113]/50 md:grid-cols-3 md:divide-x md:divide-y-0">
            {CAPABILITIES.map((cap) => (
              <div key={cap.index} className="p-5 space-y-2">
                <div className="font-mono text-[11px] text-zinc-500">
                  {cap.index}
                </div>
                <h2 className="text-sm font-medium text-zinc-100">
                  {cap.title}
                </h2>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {cap.description}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Loading State */}
        {loading && (
          <div className="rounded-xl border border-zinc-800 bg-[#111113] p-8">
            <div className="flex items-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-100">
                  Scanning repository tree and mapping architecture
                </p>
                <p className="font-mono text-xs text-zinc-500">
                  Fetching source files via GitHub API and running structured
                  analysis. Usually completes in 5–12 seconds.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-rose-500/25 bg-rose-950/20 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                Analysis failed
              </p>
              <p className="mt-1 text-xs text-rose-200/90">{error}</p>
            </div>
          </div>
        )}

        {/* Analysis Results Workspace */}
        {result && (
          <div className="space-y-6">
            <CodeScoreCard
              repoName={result.repoName}
              qualityScore={result.qualityScore}
              architectureSummary={result.architectureSummary}
            />

            {/* Underline Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800">
              <nav className="-mb-px flex items-center gap-6 overflow-x-auto">
                <button
                  onClick={() => setActiveTab("architecture")}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === "architecture"
                      ? "border-zinc-100 text-zinc-100"
                      : "border-transparent text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Network className="h-3.5 w-3.5" />
                  Architecture
                  <span className="rounded bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                    {result.nodes.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("security")}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === "security"
                      ? "border-zinc-100 text-zinc-100"
                      : "border-transparent text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Security &amp; Bottlenecks
                  <span className="rounded bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                    {result.securityIssues.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("interview")}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === "interview"
                      ? "border-zinc-100 text-zinc-100"
                      : "border-transparent text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Interview Prep
                  <span className="rounded bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                    {result.interviewQuestions.length}
                  </span>
                </button>
              </nav>

              {activeTab === "architecture" && (
                <div className="hidden items-center gap-4 pb-3 text-[11px] text-zinc-400 sm:flex">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-sky-400" />
                    Frontend
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    API
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Service
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-violet-400" />
                    Database
                  </span>
                </div>
              )}
            </div>

            <div>
              {activeTab === "architecture" && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      Select any node on the canvas to inspect its file path and
                      refactoring notes.
                    </span>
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
