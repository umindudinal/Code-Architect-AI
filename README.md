<div align="center">

# CodeArchitect AI

**Automated GitHub Repository Architecture Visualizer, Security Auditor & Technical Interview Prep**

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![React Flow](https://img.shields.io/badge/React_Flow-FF0072?style=for-the-badge&logo=react&logoColor=white)](https://reactflow.dev/)
[![GitHub Octokit](https://img.shields.io/badge/GitHub_Octokit-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/octokit/octokit.js)
[![Auth.js](https://img.shields.io/badge/NextAuth_GitHub_OAuth-4F46E5?style=for-the-badge&logo=github&logoColor=white)](https://authjs.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)

</div>

---

## Overview

**CodeArchitect AI** analyzes any public or private GitHub repository using **Google Gemini** (`gemini-3.5-flash-lite`) with structured JSON outputs and transforms the codebase into:

1. An **interactive system architecture diagram** with automated hierarchical layout and high-resolution PNG export.
2. A **0–100 Code Quality Score** with an architectural summary and per-component refactoring recommendations.
3. A **Security & Performance Audit** highlighting vulnerabilities, bottlenecks, affected file paths, and actionable fixes.
4. An **AI Mock Interview Prep Workspace** tailored specifically to the analyzed repository, complete with instant AI answer grading.

---

## Key Features

### Interactive Architecture Visualizer
- Automatically maps **6–14 core components** across `frontend`, `api`, `service`, and `database` layers (`src/lib/gemini.ts`).
- Hierarchical top-to-bottom (`TB`) auto-layout powered by **Dagre** and rendered on an interactive **React Flow** canvas (`@xyflow/react`) with MiniMap, zoom/pan controls, and animated data-flow edges.
- **Node Inspector Drawer:** Click any node to view its primary file path and AI refactoring suggestions.
- **PNG Export:** Download the full architecture graph as a crisp 2x resolution PNG (`<owner>-<repo>-architecture.png`) via `html-to-image`.

### Code Quality & System Overview
- Evaluates modularity, error handling, type safety, and project structure to compute a **0–100 Quality Score**:
  - `80–100`: **Production Ready**
  - `60–79`: **Good / Needs Polish**
  - `0–59`: **Needs Refactoring**
- Summarizes the overall system design, tech stack, and request/data flow.

### Security & Performance Audit
- Detects issues sorted by severity (`high`, `medium`, `low`), including missing auth checks, injection risks, exposed secrets, N+1 queries, and rendering/performance bottlenecks.
- Displays the exact `filePath`, problem explanation, and a concrete `fixSuggestion` for each finding.

### AI Mock Interview Prep & Answer Evaluator
- Generates **5 repository-specific technical interview questions** grouped by topic (e.g., System Design, Security, State Management).
- **Mock Interview Mode:** Write your answer in the editor and click **Evaluate My Answer** to receive a `0–10` score, summary feedback, strengths, and points to strengthen via `/api/evaluate-answer`.
- Toggle **Expected Key Talking Points** at any time to compare your response against key concepts.

### GitHub OAuth & Private Repository Support
- Paste any public GitHub URL directly (or test with the built-in sample repository), or **Sign in with GitHub** (`next-auth` with `read:user user:email repo` scope).
- Authenticated users get a repository selector populated with their 50 most recently updated public and private repositories via `/api/repos`.

---

## Tech Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack) | Full-stack React framework & API routes (`cacheComponents`, `partialPrefetching`) |
| **UI Library** | React 19 & Lucide React | Component architecture & iconography |
| **Language** | TypeScript 5 | Strict end-to-end type safety |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/turbopack`) | Dark-mode UI styling |
| **AI Engine** | Google GenAI SDK (`@google/genai`) | Codebase analysis & interview answer grading (`gemini-3.5-flash-lite` + JSON Schema) |
| **Diagramming** | React Flow (`@xyflow/react`), Dagre, `html-to-image` | Interactive node graph, auto-layout, and PNG export |
| **GitHub API** | Octokit (`octokit`) | Fetching repository metadata, recursive file trees, and source contents |
| **Authentication** | NextAuth (`next-auth`) | GitHub OAuth session & access token management for private repos |

---

## How It Works

```mermaid
flowchart LR
    U[User / GitHub OAuth] -->|Repo URL| A["POST /api/analyze"]
    A -->|Octokit| G["GitHub REST API<br/>(Tree + Top 25 Files)"]
    G -->|Filtered Source Code| AI["Google Gemini<br/>(gemini-3.5-flash-lite)"]
    AI -->|Structured JSON| UI["Architecture Flow, Score Card,<br/>Security Panel & Interview Q&A"]
    UI -->|Candidate Answer| EV["POST /api/evaluate-answer"]
    EV -->|Score & Feedback| UI
```

1. **Repository Filtering & Prioritization (`src/lib/github.ts`):**
   - Ignores build/dependency directories (`node_modules/`, `.git/`, `.next/`, `dist/`, `build/`, `out/`, `coverage/`, `public/`, etc.).
   - Selects relevant source and config files (`.ts`, `.tsx`, `.js`, `.jsx`, `.py`, `.java`, `.go`, `.rb`, `.php`, `.dart`, `.sql`, `.prisma`, `package.json`, `requirements.txt`, `pom.xml`, `pubspec.yaml`, `docker-compose.yml`, `Dockerfile`, `.env.example`).
   - Prioritizes architectural files (`schema`, `model`, `route`, `api`, `controller`, `service`, `auth`, `server`, `app`, `index`, `main`) and fetches up to **25 files** (capped at 8,000 characters each) alongside up to 150 paths from the directory tree.
2. **Structured AI Analysis (`src/lib/gemini.ts`):**
   - Uses Gemini's `responseSchema` to guarantee typed `RepoAnalysisResult` JSON output (`nodes`, `edges`, `qualityScore`, `architectureSummary`, `securityIssues`, `interviewQuestions`) and strips any invalid edges before rendering.

---

## Project Structure

```text
code-architect-ai/
├── public/                                 # Static SVG assets
├── src/
│   ├── auth.ts                             # NextAuth GitHub OAuth configuration & token callbacks
│   ├── types/
│   │   └── analysis.ts                     # TypeScript interfaces for analysis results
│   ├── lib/
│   │   ├── gemini.ts                       # Gemini SDK client, JSON schema & codebase prompt
│   │   ├── github.ts                       # Octokit integration, file filtering & prioritization
│   │   └── layoutUtils.ts                  # Dagre graph layout & edge styling helpers
│   ├── components/
│   │   ├── review/
│   │   │   ├── CodeScoreCard.tsx           # Quality score badge & architecture overview card
│   │   │   ├── InterviewPrep.tsx           # Mock interview Q&A & AI answer evaluation UI
│   │   │   └── SecurityPanel.tsx           # Severity-sorted security & bottleneck cards
│   │   └── visualizer/
│   │       ├── ArchitectureFlow.tsx        # React Flow canvas, PNG export & node drawer
│   │       └── CustomNode.tsx              # Color-coded node cards by architectural layer
│   └── app/
│       ├── globals.css                     # Global Tailwind styles
│       ├── layout.tsx                      # Root layout with Inter font & SessionProvider
│       ├── page.tsx                        # Main dashboard, repo selector & tabbed workspace
│       └── api/
│           ├── analyze/route.ts            # POST: Fetch repo & run Gemini architecture audit
│           ├── evaluate-answer/route.ts    # POST: Grade candidate interview answer with Gemini
│           ├── repos/route.ts              # GET: List authenticated user's GitHub repos
│           └── auth/[...nextauth]/route.ts # NextAuth route handlers
├── next.config.ts                          # Next.js 16 & Turbopack Tailwind CSS configuration
├── tsconfig.json                           # TypeScript compiler options
└── package.json                            # Project scripts and dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional)* A **GitHub OAuth App** for signing in and analyzing private repositories

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/code-architect-ai.git
cd code-architect-ai
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Required: Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: GitHub OAuth (required for "Sign in with GitHub" & private repos)
AUTH_GITHUB_ID=your_github_oauth_client_id
AUTH_GITHUB_SECRET=your_github_oauth_client_secret
AUTH_SECRET=your_random_nextauth_secret

# Optional: Server-side Personal Access Token for higher public GitHub API rate limits
GITHUB_TOKEN=your_github_pat_here
```

> **Tip:** Generate `AUTH_SECRET` using `npx auth secret` or `openssl rand -base64 32`. When configuring your GitHub OAuth App, set the callback URL to `http://localhost:3000/api/auth/callback/github`.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |

---

## API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/analyze` | `POST` | Accepts `{ repoUrl }`, fetches repository files via Octokit, and returns `RepoAnalysisResult`. Uses the signed-in user's OAuth token when available. |
| `/api/evaluate-answer` | `POST` | Accepts `{ question, topic, expectedKeyPoints, userAnswer }` and returns `{ score, feedbackSummary, strengths, improvements }`. |
| `/api/repos` | `GET` | Requires an authenticated session; returns up to 50 recently updated public/private repositories for the signed-in GitHub user. |
| `/api/auth/[...nextauth]` | `GET` / `POST` | Handles GitHub OAuth sign-in, sign-out, and session callbacks. |
