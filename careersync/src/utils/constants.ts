// ============================================================================
// CareerSync - Constants
// ============================================================================

export const CONNECTOR_LABELS: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  leetcode: 'LeetCode',
  codeforces: 'Codeforces',
  codechef: 'CodeChef',
  geeksforgeeks: 'GeeksforGeeks',
  hackerrank: 'HackerRank',
  gmail: 'Gmail',
  local_folder: 'Local Folder',
  file_upload: 'File Upload',
};

export const CONNECTOR_DESCRIPTIONS: Record<string, string> = {
  github: 'Sync repositories, commits, and contributions',
  linkedin: 'Import profile from LinkedIn data archive',
  leetcode: 'Fetch problem-solving stats and submissions',
  codeforces: 'Sync contest ratings and solved problems',
  codechef: 'Import coding statistics',
  geeksforgeeks: 'Sync practice problems and badges',
  hackerrank: 'Fetch challenge results and certificates',
  gmail: 'Scan for certificate emails and credentials',
  local_folder: 'Monitor folders for certificates and documents',
  file_upload: 'Manual file uploads (PDF, DOCX, JSON)',
};

export const CONNECTOR_COLORS: Record<string, string> = {
  github: 'text-purple-400',
  linkedin: 'text-blue-400',
  leetcode: 'text-orange-400',
  codeforces: 'text-blue-500',
  codechef: 'text-green-400',
  geeksforgeeks: 'text-green-500',
  hackerrank: 'text-emerald-400',
  gmail: 'text-red-400',
  local_folder: 'text-amber-400',
  file_upload: 'text-slate-400',
};

export const RESUME_SECTIONS = [
  { id: 'personal', label: 'Personal Info', required: true },
  { id: 'education', label: 'Education', required: true },
  { id: 'certifications', label: 'Certifications', required: false },
  { id: 'skills', label: 'Technical Skills', required: true },
  { id: 'projects', label: 'Projects', required: true },
  { id: 'experience', label: 'Experience', required: false },
  { id: 'achievements', label: 'Achievements', required: false },
];

export const VERIFICATION_STATUSES = [
  { value: 'source_supported', label: 'Source Verified', color: 'green' },
  { value: 'corroborated', label: 'Corroborated', color: 'blue' },
  { value: 'user_confirmed', label: 'User Confirmed', color: 'amber' },
  { value: 'self_reported', label: 'Self-Reported', color: 'yellow' },
  { value: 'unconfirmed', label: 'Unconfirmed', color: 'gray' },
  { value: 'conflicting', label: 'Conflict', color: 'red' },
  { value: 'unsupported', label: 'Unsupported', color: 'red' },
];

export const EVIDENCE_TYPES = [
  'github_repo',
  'github_commit',
  'github_pr',
  'github_release',
  'linkedin_profile',
  'linkedin_archive',
  'certificate_pdf',
  'certificate_email',
  'credential_url',
  'coding_platform',
  'local_project',
  'resume_import',
  'user_confirmed',
  'manual_entry',
] as const;

export const SKILL_CATEGORIES = [
  'language',
  'framework',
  'tool',
  'database',
  'cloud',
  'concept',
  'soft-skill',
] as const;

export const PROJECT_TYPES = [
  'personal',
  'academic',
  'hackathon',
  'open-source',
  'work',
  'coursework',
] as const;

export const EXPERIENCE_TYPES = [
  'full-time',
  'part-time',
  'internship',
  'contract',
  'freelance',
  'volunteer',
] as const;

export const CERTIFICATION_CATEGORIES = [
  'professional',
  'academic',
  'course-completion',
  'participation',
  'badge',
] as const;

export const ACHIEVEMENT_CATEGORIES = [
  'hackathon',
  'competition',
  'award',
  'scholarship',
  'leadership',
  'publication',
  'other',
] as const;

export const JD_CATEGORIES = [
  'mandatory',
  'preferred',
  'responsibility',
  'skill',
  'domain',
  'eligibility',
  'academic',
] as const;

export const JD_PRIORITIES = [
  'critical',
  'high',
  'medium',
  'low',
] as const;

export const MATCH_TYPES = [
  'strong',
  'partial',
  'missing',
  'unsupported',
] as const;

export const EXPORT_FORMATS = [
  'pdf',
  'docx',
  'json',
] as const;

export const RESUME_TEMPLATES = [
  { id: 'college', label: 'College (CSE)', description: 'Chitkara CSE guidelines compliant' },
  { id: 'industry', label: 'Industry Standard', description: 'Professional format' },
  { id: 'minimal', label: 'Minimal', description: 'Clean ATS-optimized' },
];

export const AI_PROVIDERS = [
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'] },
  { id: 'gemini', label: 'Google Gemini', models: ['gemini-2.0-flash', 'gemini-2.0-pro', 'gemini-1.5-pro'] },
  { id: 'openai-compatible', label: 'OpenAI-Compatible', models: ['gpt-4o-mini', 'custom'] },
];
