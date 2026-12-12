export interface ArchNode {
  id: string;
  label: string;
  type: "frontend" | "api" | "database" | "service";
  filePath: string;
  summary: string;
}

export interface ArchEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface SecurityIssue {
  severity: "high" | "medium" | "low";
  title: string;
  filePath: string;
  description: string;
  fixSuggestion: string;
}

export interface InterviewQuestion {
  question: string;
  topic: string;
  expectedAnswerKeyPoints: string[];
}

export interface RepoAnalysisResult {
  repoName: string;
  qualityScore: number;
  architectureSummary: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  securityIssues: SecurityIssue[];
  interviewQuestions: InterviewQuestion[];
}