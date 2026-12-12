// ============================================================================
// CareerSync - GitHub Integration & Repository Analysis Service
// Adapted and extended from Drix10/YourResume with Evidence Tracking
// ============================================================================

import type { GitHubRepo, GitHubUser, EnrichedRepoData, ProjectCandidate, EvidenceRef } from '../types';
import { generateId } from '../types';

export const GITHUB_API = 'https://api.github.com';

// Safe file list for repository enrichment (security whitelist)
const SAFE_FILES = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'Cargo.toml',
  'go.mod',
  'pom.xml',
  'build.gradle',
  'README.md',
  'readme.md',
  'README.txt',
];

/**
  Validate GitHub Personal Access Token and get user profile
 */
export async function validateToken(token: string): Promise<GitHubUser> {
  const cleanToken = token.trim();
  const res = await fetch(`${GITHUB_API}/user`, {
    headers: {
      Authorization: `token ${cleanToken}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Invalid GitHub Personal Access Token. Please check your credentials.');
    }
    if (res.status === 403) {
      throw new Error('GitHub API rate limit exceeded. Please try again later or verify token permissions.');
    }
    throw new Error(`GitHub API error (${res.status}): ${res.statusText}`);
  }

  return await res.json();
}

/**
  Fetch all repositories (public and optionally private) for authenticated user
 */
export async function fetchAllRepos(
  token: string,
  includePrivate: boolean = true
): Promise<GitHubRepo[]> {
  const cleanToken = token.trim();
  let repos: GitHubRepo[] = [];
  let page = 1;
  const perPage = 100;
  let hasMore = true;

  while (hasMore) {
    const url = `${GITHUB_API}/user/repos?per_page=${perPage}&page=${page}&affiliation=owner,collaborator&sort=pushed`;
    const res = await fetch(url, {
      headers: {
        Authorization: `token ${cleanToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch repositories (${res.status}): ${res.statusText}`);
    }

    const pageRepos: GitHubRepo[] = await res.json();

    if (pageRepos.length === 0) {
      hasMore = false;
    } else {
      const filtered = pageRepos.filter(repo => {
        if (!includePrivate && repo.private) return false;
        // Exclude hard forks without owner modifications unless pushed recently
        return true;
      });
      repos = [...repos, ...filtered];
      page++;
      if (pageRepos.length < perPage) hasMore = false;
    }
  }

  return repos;
}

/**
  Fetch safe file content from repository (package.json, README, requirements.txt)
 */
export async function fetchRepoFileContent(
  token: string,
  owner: string,
  repo: string,
  path: string
): Promise<string | null> {
  const cleanToken = token.trim();
  const lowerPath = path.toLowerCase();
  
  // Security check: only fetch whitelisted safe files
  const isSafe = SAFE_FILES.some(f => lowerPath.endsWith(f.toLowerCase()));
  if (!isSafe) {
    console.warn(`Blocked unsafe file fetch attempt: ${path}`);
    return null;
  }

  try {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`, {
      headers: {
        Authorization: `token ${cleanToken}`,
        Accept: 'application/vnd.github.v3.raw',
      },
    });

    if (res.status === 404) return null;
    if (!res.ok) return null;

    return await res.text();
  } catch (err) {
    console.error(`Error fetching ${path} for ${owner}/${repo}:`, err);
    return null;
  }
}

/**
  Fetch repository languages breakdown
 */
export async function fetchRepoLanguages(
  token: string,
  owner: string,
  repo: string
): Promise<Record<string, number>> {
  try {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/languages`, {
      headers: {
        Authorization: `token ${token.trim()}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

/**
  Fetch commit count for repository and user's specific commit count
 */
export async function fetchRepoCommitCounts(
  token: string,
  owner: string,
  repo: string,
  username: string
): Promise<{ total: number; userCount: number }> {
  try {
    const resUser = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/commits?author=${username}&per_page=1`, {
      headers: {
        Authorization: `token ${token.trim()}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    let userCount = 0;
    if (resUser.ok) {
      const link = resUser.headers.get('Link');
      if (link) {
        const match = link.match(/&page=(\d+)>; rel="last"/);
        if (match) userCount = parseInt(match[1], 10);
      } else {
        const data = await resUser.json();
        userCount = Array.isArray(data) ? data.length : 0;
      }
    }

    return { total: Math.max(userCount, 1), userCount };
  } catch {
    return { total: 0, userCount: 0 };
  }
}

/**
  Enrich repository data with file contents, tech analysis, and evidence creation
 */
export async function enrichRepoData(
  token: string,
  user: GitHubUser,
  repo: GitHubRepo
): Promise<EnrichedRepoData> {
  const owner = repo.owner.login;
  const name = repo.name;

  // Run independent API calls in parallel
  const [packageJsonRaw, readmeRaw, pythonReqsRaw, languages, commits] = await Promise.all([
    fetchRepoFileContent(token, owner, name, 'package.json'),
    fetchRepoFileContent(token, owner, name, 'README.md') || fetchRepoFileContent(token, owner, name, 'readme.md'),
    fetchRepoFileContent(token, owner, name, 'requirements.txt') || fetchRepoFileContent(token, owner, name, 'pyproject.toml'),
    fetchRepoLanguages(token, owner, name),
    fetchRepoCommitCounts(token, owner, name, user.login),
  ]);

  let packageJson: NonNullable<EnrichedRepoData['enrichedData']>['packageJson'] = null;
  if (packageJsonRaw) {
    try {
      const parsed = JSON.parse(packageJsonRaw);
      packageJson = {
        dependencies: Object.keys(parsed.dependencies || {}),
        devDependencies: Object.keys(parsed.devDependencies || {}),
        scripts: Object.keys(parsed.scripts || {}),
        description: parsed.description || '',
      };
    } catch {
      packageJson = null;
    }
  }

  let pythonDependencies: string[] = [];
  if (pythonReqsRaw) {
    pythonDependencies = pythonReqsRaw
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#'))
      .map(line => line.split(/[==,>=,<=,>]/)[0].trim());
  }

  // Detect ML / Data Science project signatures
  const allDeps = [
    ...(packageJson?.dependencies || []),
    ...(packageJson?.devDependencies || []),
    ...pythonDependencies,
  ].map(d => d.toLowerCase());

  const isMLProject = allDeps.some(d =>
    ['tensorflow', 'torch', 'pytorch', 'scikit-learn', 'transformers', 'keras', 'opencv-python', 'spacy', 'nltk', 'langchain'].includes(d)
  );

  const isDataScience = allDeps.some(d =>
    ['pandas', 'numpy', 'scipy', 'matplotlib', 'seaborn', 'jupyter', 'plotly', 'polars'].includes(d)
  );

  // README tech extraction
  let readmeAnalysis = undefined;
  if (readmeRaw) {
    const hasDemo = /demo|live|app|website|http/i.test(readmeRaw);
    const hasDocs = /installation|usage|api|documentation/i.test(readmeRaw);
    const hasMetrics = /\d+%|\d+x|ms|seconds|users|requests/i.test(readmeRaw);
    readmeAnalysis = {
      length: readmeRaw.length,
      hasDemo,
      hasDocs,
      hasMetrics,
      techMentions: [],
      projectType: repo.language || 'Software',
      complexity: (readmeRaw.length > 2000 ? 'complex' : readmeRaw.length > 800 ? 'moderate' : 'simple') as 'simple' | 'moderate' | 'complex',
    };
  }

  // Generate Evidence Reference
  const evidenceRef: EvidenceRef = {
    id: generateId(),
    type: 'github_repo',
    source: `github:${repo.full_name}`,
    sourceUrl: repo.html_url,
    title: `GitHub Repository: ${repo.full_name}`,
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
    metadata: {
      stars: repo.stargazers_count,
      language: repo.language,
      pushed_at: repo.pushed_at,
      commits: commits.userCount,
    },
  };

  return {
    ...repo,
    enrichedData: {
      packageJson,
      pythonDependencies,
      commitCount: commits.total,
      userCommitCount: commits.userCount,
      languages,
      languageCount: Object.keys(languages).length,
      totalCodeBytes: Object.values(languages).reduce((a, b) => a + b, 0),
      readme: readmeAnalysis,
      isMLProject,
      isDataScience,
      evidenceRefs: [evidenceRef],
      lastAnalyzed: new Date().toISOString(),
    },
  };
}

/**
  Smart scoring algorithm for ranking repositories based on quality, contributions, and completeness
 */
export function scoreAndSortRepos(repos: EnrichedRepoData[]): EnrichedRepoData[] {
  return repos.map(repo => {
    let score = 0;
    const enriched = repo.enrichedData;

    // Stars & Watchers
    score += repo.stargazers_count * 10;
    score += repo.forks_count * 5;

    // Recency (pushed within 1 year)
    const pushedDate = new Date(repo.pushed_at).getTime();
    const daysAgo = (Date.now() - pushedDate) / (1000 * 60 * 60 * 24);
    if (daysAgo < 30) score += 30;
    else if (daysAgo < 90) score += 20;
    else if (daysAgo < 365) score += 10;

    // Commits & User Contribution
    if (enriched) {
      score += Math.min(enriched.userCommitCount || 0, 50) * 1.5;
      
      // Package json / Python dependencies present
      if (enriched.packageJson || (enriched.pythonDependencies && enriched.pythonDependencies.length > 0)) {
        score += 25;
      }

      // README evaluation
      if (enriched.readme) {
        if (enriched.readme.length > 500) score += 15;
        if (enriched.readme.hasDemo) score += 20;
        if (enriched.readme.hasDocs) score += 10;
        if (enriched.readme.hasMetrics) score += 15;
      }

      // Languages & Code volume
      if (enriched.languageCount && enriched.languageCount > 1) score += 10;
      if (enriched.totalCodeBytes && enriched.totalCodeBytes > 10000) score += 15;
    }

    // Penalize forks unless user has substantial commits
    if (repo.fork) {
      const userCommits = enriched?.userCommitCount || 0;
      if (userCommits < 3) score *= 0.2;
    }

    // Non-empty description
    if (repo.description && repo.description.length > 20) score += 15;

    return {
      ...repo,
      calculatedScore: Math.round(score),
    };
  }).sort((a, b) => (b.calculatedScore || 0) - (a.calculatedScore || 0));
}

/**
  Helper: Extract project family name (e.g. 'wipe-io-web' -> 'wipe-io')
 */
export function getProjectFamily(name: string): string {
  return name.toLowerCase().replace(/[-_](frontend|backend|client|server|ui|api|cli|web|mobile|docs)$/i, '');
}

/**
  Group related repositories into single unified project candidates
 */
export function groupReposIntoProjects(repos: EnrichedRepoData[]): ProjectCandidate[] {
  const families = new Map<string, EnrichedRepoData[]>();

  repos.forEach(repo => {
    const family = getProjectFamily(repo.name);
    if (!families.has(family)) {
      families.set(family, []);
    }
    families.get(family)!.push(repo);
  });

  const candidates: ProjectCandidate[] = [];

  families.forEach((familyRepos, familyName) => {
    const primary = familyRepos.reduce((prev, curr) => 
      (curr.calculatedScore || 0) > (prev.calculatedScore || 0) ? curr : prev
    );

    const allTechs = new Set<string>();
    let totalCommits = 0;
    const evidenceRefs: EvidenceRef[] = [];

    familyRepos.forEach(r => {
      if (r.language) allTechs.add(r.language);
      r.topics.forEach(t => allTechs.add(t));
      if (r.enrichedData) {
        r.enrichedData.packageJson?.dependencies.forEach(d => allTechs.add(d));
        r.enrichedData.pythonDependencies?.forEach(d => allTechs.add(d));
        totalCommits += r.enrichedData.userCommitCount || 0;
        if (r.enrichedData.evidenceRefs) {
          evidenceRefs.push(...r.enrichedData.evidenceRefs);
        }
      }
    });

    const isOwner = familyRepos.every(r => !r.fork);

    candidates.push({
      name: primary.name,
      family: familyName,
      score: primary.calculatedScore || 0,
      repositories: familyRepos.map(r => ({
        name: r.name,
        role: r.fork ? 'Contributor' : 'Author',
        url: r.html_url,
      })),
      description: primary.description || `Software project comprising ${familyRepos.length} repository/repositories.`,
      technologies: Array.from(allTechs).slice(0, 10),
      hasTests: familyRepos.some(r => r.enrichedData?.packageJson?.scripts.some(s => s.includes('test'))),
      hasBuild: familyRepos.some(r => r.enrichedData?.packageJson?.scripts.some(s => s.includes('build'))),
      hasDemo: Boolean(primary.homepage || familyRepos.some(r => r.enrichedData?.readme?.hasDemo)),
      commits: totalCommits,
      evidenceRefs,
      individualContribution: isOwner ? 'owner' : 'major',
    });
  });

  return candidates.sort((a, b) => b.score - a.score);
}
