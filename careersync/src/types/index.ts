// ============================================================================
// CareerSync - Core Type Definitions
// Based on JSON Resume schema with extensions for evidence, sync, and AI tailoring
// ============================================================================

// ---------------------------------------------------------------------------
// Base Identifiers & Metadata
// ---------------------------------------------------------------------------

export type UUID = string & { readonly __brand: unique symbol };
export const generateId = (): UUID => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID() as UUID;
  }
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}` as UUID;
};

// ---------------------------------------------------------------------------
// Evidence & Verification System (Critical for Authenticity Engine)
// ---------------------------------------------------------------------------

export type EvidenceType =
  | 'github_repo'
  | 'github_commit'
  | 'github_pr'
  | 'github_release'
  | 'linkedin_profile'
  | 'linkedin_archive'
  | 'certificate_pdf'
  | 'certificate_email'
  | 'credential_url'
  | 'coding_platform'
  | 'local_project'
  | 'resume_import'
  | 'user_confirmed'
  | 'manual_entry';

export interface EvidenceRef {
  id: UUID;
  type: EvidenceType;
  source: string;                    // e.g., "github:archive-harsh/Wipe.io"
  sourceUrl?: string;                // Direct link to evidence
  title: string;                     // Human-readable description
  dateDiscovered: string;            // ISO 8601
  lastVerified?: string;             // ISO 8601
  contentHash?: string;              // SHA-256 of source content for change detection
  metadata?: Record<string, unknown>;// Additional context (commit hash, PR number, etc.)
}

export type VerificationStatus =
  | 'source_supported'    // Direct evidence from authoritative source
  | 'corroborated'        // Multiple independent sources agree
  | 'user_confirmed'      // User explicitly verified
  | 'self_reported'       // User entered without external evidence
  | 'unconfirmed'         // No evidence yet
  | 'conflicting'         // Evidence contradicts itself
  | 'unsupported';        // Claim made but no evidence found

export interface VerifiedFact<T = unknown> {
  value: T;
  evidence: EvidenceRef[];
  verificationStatus: VerificationStatus;
  lastSynced: string;                // ISO 8601
  userApproved: boolean;
  conflicts?: VerifiedFact<T>[];     // Alternative values with their evidence
}

// ---------------------------------------------------------------------------
// Source Connectors & Synchronization
// ---------------------------------------------------------------------------

export type ConnectorType =
  | 'github'
  | 'linkedin'
  | 'leetcode'
  | 'codeforces'
  | 'codechef'
  | 'geeksforgeeks'
  | 'hackerrank'
  | 'gmail'
  | 'local_folder'
  | 'file_upload';

export interface ConnectorConfig {
  id: UUID;
  type: ConnectorType;
  name: string;
  enabled: boolean;
  credentials?: Record<string, string>;  // Encrypted/stored securely
  settings?: Record<string, unknown>;
  lastSyncAttempt?: string;              // ISO 8601
  lastSuccessfulSync?: string;           // ISO 8601
  syncStatus: 'idle' | 'syncing' | 'success' | 'error' | 'rate_limited';
  errorMessage?: string;
  itemsSynced: number;
  itemsNew: number;
  itemsUpdated: number;
  itemsFailed: number;
}

export interface SyncResult {
  connectorId: UUID;
  timestamp: string;
  success: boolean;
  itemsProcessed: number;
  itemsNew: number;
  itemsUpdated: number;
  itemsFailed: number;
  errors: SyncError[];
  newEvidence: EvidenceRef[];
}

export interface SyncError {
  code: string;
  message: string;
  itemId?: string;
  recoverable: boolean;
}

// ---------------------------------------------------------------------------
// GitHub Integration Types (from YourResume, extended)
// ---------------------------------------------------------------------------

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    type: string;
  };
  private: boolean;
  html_url: string;
  description: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  size: number;              // KB
  stargazers_count: number;
  watchers_count: number;
  language: string | null;
  forks_count: number;
  topics: string[];
  archived?: boolean;
  license?: { key: string; name: string } | null;
}

export interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface EnrichedRepoData extends GitHubRepo {
  calculatedScore?: number;
  enrichedData?: {
    packageJson?: {
      dependencies: string[];
      devDependencies: string[];
      scripts: string[];
      description?: string;
    } | null;
    pythonDependencies?: string[];
    commitCount?: number;
    userCommitCount?: number;
    languages?: Record<string, number>;
    languageCount?: number;
    totalCodeBytes?: number;
    readme?: {
      length: number;
      hasDemo: boolean;
      hasDocs: boolean;
      techMentions: string[];
      projectType: string;
      hasMetrics: boolean;
      complexity: 'simple' | 'moderate' | 'complex';
    };
    isMLProject?: boolean;
    isDataScience?: boolean;
    detectedTechnologies?: string[];
    // Evidence tracking
    evidenceRefs?: EvidenceRef[];
    lastAnalyzed?: string;
    contentHashes?: Record<string, string>; // file -> hash
  };
}

export interface ProjectCandidate {
  name: string;
  family: string;
  score: number;
  repositories: Array<{
    name: string;
    role: string;
    url: string;
  }>;
  description: string;
  technologies: string[];
  hasTests: boolean;
  hasBuild: boolean;
  hasDemo: boolean;
  commits: number;
  evidenceRefs: EvidenceRef[];
  individualContribution: 'owner' | 'major' | 'minor' | 'fork' | 'unknown';
}

// ---------------------------------------------------------------------------
// Career Vault - Core Entities (JSON Resume inspired + evidence)
// ---------------------------------------------------------------------------

export interface PersonalInfo {
  fullName: VerifiedFact<string>;
  title: VerifiedFact<string>;
  email: VerifiedFact<string>;
  phone?: VerifiedFact<string>;
  location?: VerifiedFact<string>;
  linkedinUrl?: VerifiedFact<string>;
  githubUrl?: VerifiedFact<string>;
  website?: VerifiedFact<string>;
  summary?: VerifiedFact<string>;
}

export interface EducationEntry {
  id: UUID;
  institution: VerifiedFact<string>;
  degree: VerifiedFact<string>;
  fieldOfStudy?: VerifiedFact<string>;
  location?: VerifiedFact<string>;
  period: VerifiedFact<string>;           // "Sep 2018 - May 2022" or "2024 - Present"
  gpa?: VerifiedFact<string>;             // "9.15/10" or "3.8/4.0"
  honors?: VerifiedFact<string>[];
  coursework?: VerifiedFact<string>[];
  evidenceRefs: EvidenceRef[];
}

export interface ExperienceEntry {
  id: UUID;
  company: VerifiedFact<string>;
  title: VerifiedFact<string>;
  location?: VerifiedFact<string>;
  period: VerifiedFact<string>;
  description: VerifiedFact<string>[];    // Bullet points
  technologies: VerifiedFact<string>[];
  type: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance' | 'volunteer';
  evidenceRefs: EvidenceRef[];
}

export interface ProjectEntry {
  id: UUID;
  name: VerifiedFact<string>;
  description: VerifiedFact<string>[];    // Bullet points (max 3)
  technologies: VerifiedFact<string>[];
  role: VerifiedFact<string>;             // Your individual role
  period?: VerifiedFact<string>;
  url?: VerifiedFact<string>;             // GitHub repo
  homepage?: VerifiedFact<string>;        // Live demo
  isPrivate?: boolean;
  stars?: number;
  status: 'completed' | 'in-progress' | 'archived' | 'on-hold';
  projectType: 'personal' | 'academic' | 'hackathon' | 'open-source' | 'work' | 'coursework';
  individualContribution: 'owner' | 'major' | 'minor' | 'collaborator' | 'fork';
  evidenceRefs: EvidenceRef[];
  githubRepoId?: number;                  // Link to GitHub repo
}

export interface CertificationEntry {
  id: UUID;
  name: VerifiedFact<string>;
  issuer: VerifiedFact<string>;
  date: VerifiedFact<string>;             // Issue date
  expirationDate?: VerifiedFact<string>;
  credentialId?: VerifiedFact<string>;
  credentialUrl?: VerifiedFact<string>;
  category: 'professional' | 'academic' | 'course-completion' | 'participation' | 'badge';
  evidenceRefs: EvidenceRef[];
}

export interface SkillEntry {
  id: UUID;
  name: VerifiedFact<string>;
  category: 'language' | 'framework' | 'tool' | 'database' | 'cloud' | 'concept' | 'soft-skill';
  proficiency?: VerifiedFact<'beginner' | 'intermediate' | 'advanced' | 'expert'>;
  yearsExperience?: VerifiedFact<number>;
  evidenceRefs: EvidenceRef[];
}

export interface CodingStatsEntry {
  id: UUID;
  platform: 'leetcode' | 'codeforces' | 'codechef' | 'geeksforgeeks' | 'hackerrank' | 'other';
  username: VerifiedFact<string>;
  totalSolved: VerifiedFact<number>;
  easySolved: VerifiedFact<number>;
  mediumSolved: VerifiedFact<number>;
  hardSolved: VerifiedFact<number>;
  contestRating?: VerifiedFact<number>;
  maxRating?: VerifiedFact<number>;
  ranking?: VerifiedFact<number>;
  streak?: VerifiedFact<number>;
  badges: VerifiedFact<string>[];
  lastSynced: string;
  evidenceRefs: EvidenceRef[];
}

export interface AchievementEntry {
  id: UUID;
  title: VerifiedFact<string>;
  description: VerifiedFact<string>;
  date: VerifiedFact<string>;
  category: 'hackathon' | 'competition' | 'award' | 'scholarship' | 'leadership' | 'publication' | 'other';
  organization?: VerifiedFact<string>;
  url?: VerifiedFact<string>;
  evidenceRefs: EvidenceRef[];
}

// ---------------------------------------------------------------------------
// Career Vault - Aggregate
// ---------------------------------------------------------------------------

export interface CareerVault {
  version: number;
  lastUpdated: string;
  personalInfo: PersonalInfo;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  skills: SkillEntry[];
  codingStats: CodingStatsEntry[];
  achievements: AchievementEntry[];
  connectors: ConnectorConfig[];
  syncHistory: SyncResult[];
  resumeVersions: ResumeVersion[];
}

export interface ResumeVersion {
  id: UUID;
  createdAt: string;
  companyName?: string;
  jobTitle?: string;
  jobDescriptionHash?: string;
  resumeData: ResumeData;
  exportedFormats: ('pdf' | 'docx' | 'json')[];
}

// ---------------------------------------------------------------------------
// Job Description Analysis
// ---------------------------------------------------------------------------

export interface JobRequirement {
  id: UUID;
  text: string;
  category: 'mandatory' | 'preferred' | 'responsibility' | 'skill' | 'domain' | 'eligibility' | 'academic';
  priority: 'critical' | 'high' | 'medium' | 'low';
  keywords: string[];
}

export interface JDAnalysis {
  id: UUID;
  companyName: string;
  jobTitle: string;
  rawText: string;
  source: 'paste' | 'pdf' | 'url' | 'file';
  requirements: JobRequirement[];
  extractedAt: string;
  skills: {
    mandatory: string[];
    preferred: string[];
    technologies: string[];
    domainKnowledge: string[];
  };
  eligibility: {
    graduationBatch?: string;
    minCGPA?: number;
    experienceYears?: number;
    allowedBatches?: string[];
  };
}

export interface RequirementMatch {
  requirementId: UUID;
  requirement: JobRequirement;
  matchType: 'strong' | 'partial' | 'missing' | 'unsupported';
  matchedEvidence: EvidenceRef[];
  relevantProjects: ProjectEntry[];
  relevantExperience: ExperienceEntry[];
  relevantCertifications: CertificationEntry[];
  relevantSkills: SkillEntry[];
  explanation: string;
  confidence: number;  // 0-1
}

export interface JDMatches {
  jdAnalysisId: UUID;
  matches: RequirementMatch[];
  summary: {
    strongMatches: number;
    partialMatches: number;
    missingRequirements: number;
    unsupportedKeywords: number;
    overallMatchScore: number;  // 0-100
  };
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Resume Generation & Tailoring
// ---------------------------------------------------------------------------

export interface ResumeProject {
  id: UUID;
  name: string;
  description: string[];           // Bullet points (1-2)
  technologies: string[];
  url?: string;
  homepage?: string;
  isPrivate?: boolean;
  stars?: number;
  evidenceRefs: EvidenceRef[];
}

export interface ResumeExperience {
  id: UUID;
  title: string;
  company: string;
  period: string;
  description: string[];           // Bullet points (1-2)
  evidenceRefs: EvidenceRef[];
}

export interface ResumeEducation {
  id: UUID;
  institution: string;
  degree: string;
  location?: string;
  period: string;
  gpa?: string;
  evidenceRefs: EvidenceRef[];
}

export interface ResumeCertification {
  id: UUID;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
  credentialUrl?: string;
  evidenceRefs: EvidenceRef[];
}

export interface ResumeData {
  fullName: string;
  title: string;
  email: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  website?: string;
  summary?: string;
  education: ResumeEducation[];
  certifications: ResumeCertification[];
  skills: {
    languages: string[];
    frameworks: string[];
    tools: string[];
    concepts?: string[];
    softSkills?: string[];
  };
  projects: ResumeProject[];
  experience: ResumeExperience[];
  achievements?: Array<{ title: string; date: string; description: string }>;
  // Metadata for tailoring
  tailoredFor?: {
    companyName: string;
    jobTitle: string;
    jdAnalysisId: UUID;
  };
  generatedAt: string;
  version: number;
}

export interface ResumeTailoringOptions {
  jdAnalysisId: UUID;
  companyName: string;
  jobTitle: string;
  targetRole: string;
  maxPages: 1 | 2;
  template: 'college' | 'industry' | 'minimal';
  sectionOrder: string[];
  emphasizeKeywords: boolean;
}

// ---------------------------------------------------------------------------
// AI Provider Configuration
// ---------------------------------------------------------------------------

export type AIProvider = 'openai' | 'gemini' | 'openai-compatible';

export interface AIProviderConfig {
  id: UUID;
  name: string;
  provider: AIProvider;
  baseUrl?: string;           // For OpenAI-compatible
  apiKey: string;             // Stored encrypted
  model: string;
  enabled: boolean;
  isDefault: boolean;
  // Rate limiting
  requestsPerMinute?: number;
  tokensPerMinute?: number;
  // Model parameters
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface AIRequest {
  prompt: string;
  systemPrompt?: string;
  schema?: Record<string, unknown>;  // JSON schema for structured output
  temperature?: number;
  maxTokens?: number;
}

export interface AIResponse<T = unknown> {
  data: T;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
  cached: boolean;
}

// ---------------------------------------------------------------------------
// Application State & UI
// ---------------------------------------------------------------------------

export type AppView =
  | 'dashboard'
  | 'vault'
  | 'connectors'
  | 'resume-generator'
  | 'history'
  | 'settings';

export interface AppState {
  currentView: AppView;
  careerVault: CareerVault | null;
  activeJD: JDAnalysis | null;
  activeMatches: JDMatches | null;
  generatedResume: ResumeData | null;
  isLoading: boolean;
  error: string | null;
  notifications: Notification[];
}

export interface Notification {
  id: UUID;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: { label: string; handler: () => void };
}

// ---------------------------------------------------------------------------
// Export/Import
// ---------------------------------------------------------------------------

export type ExportFormat = 'pdf' | 'docx' | 'json';

export interface ExportOptions {
  format: ExportFormat;
  template: 'college' | 'industry' | 'minimal';
  includeEvidenceRefs: boolean;  // For internal review, not final resume
  pageSize: 'A4' | 'Letter';
  margins: { top: number; bottom: number; left: number; right: number }; // mm
}

export interface ImportResult {
  success: boolean;
  imported: {
    education: number;
    experience: number;
    projects: number;
    certifications: number;
    skills: number;
    achievements: number;
  };
  conflicts: ImportConflict[];
  errors: string[];
}

export interface ImportConflict {
  entityType: 'education' | 'experience' | 'project' | 'certification' | 'skill';
  field: string;
  existingValue: unknown;
  importedValue: unknown;
  existingEvidence: EvidenceRef[];
  importedEvidence: EvidenceRef[];
  suggestedResolution: 'keep_existing' | 'use_imported' | 'merge' | 'manual';
}