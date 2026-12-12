// ============================================================================
// CareerSync - AI Provider Abstraction Layer
// Supports: OpenAI, Google Gemini, OpenAI-compatible endpoints (FreeLLMAPI, etc.)
// Structured JSON output via function calling / response schema
// ============================================================================

import type {
  AIProviderConfig,
  AIRequest,
  AIResponse,
  JDAnalysis,
  JDMatches,
  ResumeData,
  ResumeTailoringOptions,
} from '../types';
import { generateId, type UUID } from '../types';

// Schema definitions for structured output
const JD_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    companyName: { type: 'string' },
    jobTitle: { type: 'string' },
    requirements: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          text: { type: 'string' },
          category: { 
            type: 'string', 
            enum: ['mandatory', 'preferred', 'responsibility', 'skill', 'domain', 'eligibility', 'academic'] 
          },
          priority: { type: 'string', enum: ['critical', 'high', 'medium', 'low'] },
          keywords: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'text', 'category', 'priority', 'keywords'],
      },
    },
    skills: {
      type: 'object',
      properties: {
        mandatory: { type: 'array', items: { type: 'string' } },
        preferred: { type: 'array', items: { type: 'string' } },
        technologies: { type: 'array', items: { type: 'string' } },
        domainKnowledge: { type: 'array', items: { type: 'string' } },
      },
      required: ['mandatory', 'preferred', 'technologies', 'domainKnowledge'],
    },
    eligibility: {
      type: 'object',
      properties: {
        graduationBatch: { type: 'string' },
        minCGPA: { type: 'number' },
        experienceYears: { type: 'number' },
        allowedBatches: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  required: ['companyName', 'jobTitle', 'requirements', 'skills', 'eligibility'],
};

const JD_MATCHES_SCHEMA = {
  type: 'object',
  properties: {
    matches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          requirementId: { type: 'string' },
          matchType: { type: 'string', enum: ['strong', 'partial', 'missing', 'unsupported'] },
          matchedEvidence: { type: 'array', items: { type: 'string' } },
          relevantProjects: { type: 'array', items: { type: 'string' } },
          relevantExperience: { type: 'array', items: { type: 'string' } },
          relevantCertifications: { type: 'array', items: { type: 'string' } },
          relevantSkills: { type: 'array', items: { type: 'string' } },
          explanation: { type: 'string' },
          confidence: { type: 'number', minimum: 0, maximum: 1 },
        },
        required: ['requirementId', 'matchType', 'explanation', 'confidence'],
      },
    },
    summary: {
      type: 'object',
      properties: {
        strongMatches: { type: 'number' },
        partialMatches: { type: 'number' },
        missingRequirements: { type: 'number' },
        unsupportedKeywords: { type: 'number' },
        overallMatchScore: { type: 'number', minimum: 0, maximum: 100 },
      },
      required: ['strongMatches', 'partialMatches', 'missingRequirements', 'unsupportedKeywords', 'overallMatchScore'],
    },
  },
  required: ['matches', 'summary'],
};

const RESUME_TAILORING_SCHEMA = {
  type: 'object',
  properties: {
    fullName: { type: 'string' },
    title: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    location: { type: 'string' },
    linkedinUrl: { type: 'string' },
    githubUrl: { type: 'string' },
    website: { type: 'string' },
    summary: { type: 'string' },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          institution: { type: 'string' },
          degree: { type: 'string' },
          location: { type: 'string' },
          period: { type: 'string' },
          gpa: { type: 'string' },
        },
        required: ['id', 'institution', 'degree', 'period'],
      },
    },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          issuer: { type: 'string' },
          date: { type: 'string' },
          credentialId: { type: 'string' },
          credentialUrl: { type: 'string' },
        },
        required: ['id', 'name', 'issuer', 'date'],
      },
    },
    skills: {
      type: 'object',
      properties: {
        languages: { type: 'array', items: { type: 'string' } },
        frameworks: { type: 'array', items: { type: 'string' } },
        tools: { type: 'array', items: { type: 'string' } },
        concepts: { type: 'array', items: { type: 'string' } },
        softSkills: { type: 'array', items: { type: 'string' } },
      },
      required: ['languages', 'frameworks', 'tools'],
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'array', items: { type: 'string' } },
          technologies: { type: 'array', items: { type: 'string' } },
          url: { type: 'string' },
          homepage: { type: 'string' },
          isPrivate: { type: 'boolean' },
          stars: { type: 'number' },
        },
        required: ['id', 'name', 'description', 'technologies'],
      },
    },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          company: { type: 'string' },
          period: { type: 'string' },
          description: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'title', 'company', 'period', 'description'],
      },
    },
    achievements: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          date: { type: 'string' },
          description: { type: 'string' },
        },
        required: ['title', 'date', 'description'],
      },
    },
  },
  required: ['fullName', 'title', 'email', 'education', 'certifications', 'skills', 'projects', 'experience'],
};

export interface AIProviderClient {
  generate<T>(request: AIRequest): Promise<AIResponse<T>>;
  generateStructured<T>(request: AIRequest, schema: object): Promise<AIResponse<T>>;
}

// ============================================================================
// OpenAI-Compatible Provider (OpenAI, FreeLLMAPI, Together, etc.)
// ============================================================================
export class OpenAICompatibleClient implements AIProviderClient {
  private baseUrl: string;
  private apiKey: string;
  private model: string;
  private defaultTimeout = 60000;

  constructor(config: AIProviderConfig) {
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    this.apiKey = config.apiKey;
    this.model = config.model || 'gpt-4o-mini';
  }

  async generate<T>(request: AIRequest): Promise<AIResponse<T>> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: request.systemPrompt || '' },
          { role: 'user', content: request.prompt },
        ],
        temperature: request.temperature ?? 0.2,
        max_tokens: request.maxTokens ?? 4000,
      }),
      signal: AbortSignal.timeout(this.defaultTimeout),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(`OpenAI API error (${res.status}): ${error.error?.message || res.statusText}`);
    }

    const data = await res.json();
    return {
      data: JSON.parse(data.choices[0].message.content) as T,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      model: this.model,
      cached: false,
    };
  }

  async generateStructured<T>(request: AIRequest, schema: object): Promise<AIResponse<T>> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: request.systemPrompt || '' },
          { role: 'user', content: request.prompt },
        ],
        temperature: request.temperature ?? 0.1,
        max_tokens: request.maxTokens ?? 4000,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'structured_response',
            schema,
            strict: true,
          },
        },
      }),
      signal: AbortSignal.timeout(this.defaultTimeout),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(`OpenAI structured output error (${res.status}): ${error.error?.message || res.statusText}`);
    }

    const data = await res.json();
    return {
      data: JSON.parse(data.choices[0].message.content) as T,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      model: this.model,
      cached: false,
    };
  }
}

// ============================================================================
// Google Gemini Provider
// ============================================================================
export class GeminiClient implements AIProviderClient {
  private apiKey: string;
  private model: string;
  private defaultTimeout = 60000;

  constructor(config: AIProviderConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'gemini-2.0-flash';
  }

  async generate<T>(request: AIRequest): Promise<AIResponse<T>> {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${request.systemPrompt || ''}\n\n${request.prompt}` }] },
          ],
          generationConfig: {
            temperature: request.temperature ?? 0.2,
            maxOutputTokens: request.maxTokens ?? 4000,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(this.defaultTimeout),
      }
    );

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(`Gemini API error (${res.status}): ${error.error?.message || res.statusText}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    
    return {
      data: JSON.parse(text) as T,
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount || 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: data.usageMetadata?.totalTokenCount || 0,
      },
      model: this.model,
      cached: false,
    };
  }

  async generateStructured<T>(request: AIRequest, schema: object): Promise<AIResponse<T>> {
    // Gemini uses responseMimeType: 'application/json' + schema via system prompt
    const schemaPrompt = `You MUST respond with valid JSON matching this exact schema:\n${JSON.stringify(schema, null, 2)}`;
    
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { 
              role: 'user', 
              parts: [{ 
                text: `${request.systemPrompt || ''}\n\n${schemaPrompt}\n\n${request.prompt}` 
              }] 
            },
          ],
          generationConfig: {
            temperature: request.temperature ?? 0.1,
            maxOutputTokens: request.maxTokens ?? 4000,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(this.defaultTimeout),
      }
    );

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(`Gemini structured output error (${res.status}): ${error.error?.message || res.statusText}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    
    return {
      data: JSON.parse(text) as T,
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount || 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: data.usageMetadata?.totalTokenCount || 0,
      },
      model: this.model,
      cached: false,
    };
  }
}

// ============================================================================
// Factory & Manager
// ============================================================================
export function createAIClient(config: AIProviderConfig): AIProviderClient {
  switch (config.provider) {
    case 'openai':
    case 'openai-compatible':
      return new OpenAICompatibleClient(config);
    case 'gemini':
      return new GeminiClient(config);
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}

export class AIProviderManager {
  private configs: Map<string, AIProviderConfig> = new Map();
  private defaultConfigId: string | null = null;

  addConfig(config: AIProviderConfig): void {
    this.configs.set(config.id, config);
    if (config.isDefault || this.configs.size === 1) {
      this.defaultConfigId = config.id;
    }
  }

  getConfig(id: string): AIProviderConfig | undefined {
    return this.configs.get(id);
  }

  getDefaultConfig(): AIProviderConfig | undefined {
    if (this.defaultConfigId) {
      return this.configs.get(this.defaultConfigId);
    }
    return this.configs.values().next().value;
  }

  setDefault(id: string): void {
    if (this.configs.has(id)) {
      this.defaultConfigId = id;
      this.configs.forEach(c => c.isDefault = c.id === id);
    }
  }

  getClient(configId?: string): AIProviderClient {
    const config = configId 
      ? this.configs.get(configId) 
      : this.getDefaultConfig();
    
    if (!config) {
      throw new Error('No AI provider configured. Add a provider in Settings.');
    }
    return createAIClient(config);
  }

  listConfigs(): AIProviderConfig[] {
    return Array.from(this.configs.values());
  }

  removeConfig(id: string): boolean {
    const result = this.configs.delete(id);
    if (this.defaultConfigId === id) {
      this.defaultConfigId = this.configs.values().next().value?.id || null;
    }
    return result;
  }
}

// ============================================================================
// High-Level AI Operations
// ============================================================================
const JD_ANALYSIS_SYSTEM_PROMPT = `You are an expert technical recruiter and job description analyst.
Extract structured requirements from job descriptions for a Computer Science student's resume tailoring.
Be precise, identify both explicit and implicit requirements.
Classify each requirement by category and priority.
Identify all skills, technologies, domain knowledge, and eligibility criteria.`;

const JD_MATCHING_SYSTEM_PROMPT = `You are an expert career coach analyzing a candidate's evidence-backed career vault against job requirements.
For each requirement, determine if the candidate has STRONG evidence (direct project/experience match), PARTIAL evidence (related but not exact), MISSING (no evidence), or UNSUPPORTED (vague requirement).
Only claim matches backed by explicit evidence from the vault.
Be conservative: when in doubt, mark as PARTIAL or MISSING rather than STRONG.
Provide specific evidence IDs and explanations for every match.`;

const RESUME_TAILORING_SYSTEM_PROMPT = `You are an expert ATS-optimized resume writer for Computer Science students.
Generate a tailored, evidence-grounded resume targeting a specific job description.
CRITICAL RULES:
1. ONLY include facts backed by evidence in the career vault. Never fabricate.
2. Prioritize requirements marked as STRONG or PARTIAL matches.
3. Use college-compliant formatting: reverse chronological, categorized skills, A4, 1-page limit.
4. Quantify achievements with metrics from evidence.
5. Match JD keywords naturally in bullet points.
6. Section order: Personal Info → Education → Certifications → Skills → Projects → Experience → Achievements.
7. Max 3 bullet points per project/experience. 1-2 for education certifications.
8. Skills MUST be categorized: Languages, Frameworks, Tools, Concepts, Soft Skills.
9. Output valid JSON matching the exact schema provided.`;

export class AIOperations {
  private manager: AIProviderManager;
  constructor(manager: AIProviderManager) {
    this.manager = manager;
  }

  async analyzeJobDescription(
    jdText: string,
    companyName: string,
    jobTitle: string,
    source: 'paste' | 'pdf' | 'url' | 'file' = 'paste',
    configId?: string
  ): Promise<JDAnalysis> {
    const client = this.manager.getClient(configId);
    
    const prompt = `Analyze this job description for ${companyName} - ${jobTitle}:

${jdText}

Extract all requirements, skills, and eligibility criteria.`;

    const response = await client.generateStructured<{
      companyName: string;
      jobTitle: string;
      requirements: Array<{
        id: string;
        text: string;
        category: string;
        priority: string;
        keywords: string[];
      }>;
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
    }>({
      prompt,
      systemPrompt: JD_ANALYSIS_SYSTEM_PROMPT,
      temperature: 0.1,
    }, JD_ANALYSIS_SCHEMA);

    const jdAnalysis: JDAnalysis = {
      id: generateId(),
      companyName: response.data.companyName,
      jobTitle: response.data.jobTitle,
      rawText: jdText,
      source,
      requirements: response.data.requirements.map(r => ({
        id: (r.id || generateId()) as UUID,
        text: r.text,
        category: r.category as any,
        priority: r.priority as any,
        keywords: r.keywords,
      })),
      extractedAt: new Date().toISOString(),
      skills: response.data.skills,
      eligibility: response.data.eligibility,
    };

    return jdAnalysis;
  }

  async matchRequirementsToVault(
    jdAnalysis: JDAnalysis,
    vault: any, // CareerVault
    configId?: string
  ): Promise<JDMatches> {
    const client = this.manager.getClient(configId);
    
    // Prepare vault summary for AI (evidence-only, no fabrication)
    const vaultSummary = this.prepareVaultSummary(vault);

    const prompt = `JOB REQUIREMENTS:
${JSON.stringify(jdAnalysis.requirements, null, 2)}

CANDIDATE EVIDENCE VAULT:
${JSON.stringify(vaultSummary, null, 2)}

Match each requirement to candidate evidence. For each requirement, provide:
- matchType: "strong" | "partial" | "missing" | "unsupported"
- matchedEvidence: array of evidence IDs from the vault
- relevantProjects/experience/certifications/skills: IDs of matching entries
- explanation: specific reason for the match assessment
- confidence: 0.0 to 1.0`;

    const response = await client.generateStructured<{
      matches: Array<{
        requirementId: string;
        matchType: string;
        matchedEvidence: string[];
        relevantProjects: string[];
        relevantExperience: string[];
        relevantCertifications: string[];
        relevantSkills: string[];
        explanation: string;
        confidence: number;
      }>;
      summary: {
        strongMatches: number;
        partialMatches: number;
        missingRequirements: number;
        unsupportedKeywords: number;
        overallMatchScore: number;
      };
    }>({
      prompt,
      systemPrompt: JD_MATCHING_SYSTEM_PROMPT,
      temperature: 0.1,
    }, JD_MATCHES_SCHEMA);

    return {
      jdAnalysisId: jdAnalysis.id,
      matches: response.data.matches.map(m => ({
        requirementId: m.requirementId as UUID,
        requirement: jdAnalysis.requirements.find(r => r.id === m.requirementId)!,
        matchType: m.matchType as any,
        matchedEvidence: m.matchedEvidence.map(id => vault.evidenceRefs?.find((e: any) => e.id === id)).filter(Boolean),
        relevantProjects: m.relevantProjects.map(id => vault.projects?.find((p: any) => p.id === id)).filter(Boolean),
        relevantExperience: m.relevantExperience.map(id => vault.experience?.find((e: any) => e.id === id)).filter(Boolean),
        relevantCertifications: m.relevantCertifications.map(id => vault.certifications?.find((c: any) => c.id === id)).filter(Boolean),
        relevantSkills: m.relevantSkills.map(id => vault.skills?.find((s: any) => s.id === id)).filter(Boolean),
        explanation: m.explanation,
        confidence: m.confidence,
      })),
      summary: response.data.summary,
      generatedAt: new Date().toISOString(),
    };
  }

  async generateTailoredResume(
    vault: any,
    matches: JDMatches,
    options: ResumeTailoringOptions,
    configId?: string
  ): Promise<ResumeData> {
    const client = this.manager.getClient(configId);
    
    // Prepare relevant evidence only (strong + partial matches)
    const relevantEvidence = this.filterRelevantEvidence(vault, matches);
    
    const prompt = `JOB TARGET: ${options.companyName} - ${options.jobTitle}

MATCHED REQUIREMENTS (Strong + Partial):
${JSON.stringify(matches.matches
  .filter(m => m.matchType === 'strong' || m.matchType === 'partial')
  .map(m => ({ requirement: m.requirement.text, matchType: m.matchType, explanation: m.explanation })), null, 2)}

CANDIDATE EVIDENCE (relevant only):
${JSON.stringify(relevantEvidence, null, 2)}

Generate a tailored resume for this specific role. 
Max pages: ${options.maxPages}
Template: ${options.template}
Section order: ${options.sectionOrder.join(' > ')}
Emphasize JD keywords: ${options.emphasizeKeywords}`;

    const response = await client.generateStructured<ResumeData>({
      prompt,
      systemPrompt: RESUME_TAILORING_SYSTEM_PROMPT,
      temperature: 0.2,
    }, RESUME_TAILORING_SCHEMA);

    const resume: ResumeData = {
      ...response.data,
      tailoredFor: {
        companyName: options.companyName,
        jobTitle: options.jobTitle,
        jdAnalysisId: options.jdAnalysisId,
      },
      generatedAt: new Date().toISOString(),
      version: Date.now(),
    };

    return resume;
  }

  private prepareVaultSummary(vault: any): any {
    return {
      personalInfo: {
        fullName: vault.personalInfo?.fullName?.value,
        title: vault.personalInfo?.title?.value,
        email: vault.personalInfo?.email?.value,
        phone: vault.personalInfo?.phone?.value,
        location: vault.personalInfo?.location?.value,
        linkedinUrl: vault.personalInfo?.linkedinUrl?.value,
        githubUrl: vault.personalInfo?.githubUrl?.value,
      },
      education: vault.education?.map((e: any) => ({
        id: e.id,
        institution: e.institution?.value,
        degree: e.degree?.value,
        fieldOfStudy: e.fieldOfStudy?.value,
        period: e.period?.value,
        gpa: e.gpa?.value,
        honors: e.honors?.map((h: any) => h.value),
      })),
      experience: vault.experience?.map((e: any) => ({
        id: e.id,
        company: e.company?.value,
        title: e.title?.value,
        period: e.period?.value,
        description: e.description?.map((d: any) => d.value),
        technologies: e.technologies?.map((t: any) => t.value),
        type: e.type,
      })),
      projects: vault.projects?.map((p: any) => ({
        id: p.id,
        name: p.name?.value,
        description: p.description?.map((d: any) => d.value),
        technologies: p.technologies?.map((t: any) => t.value),
        role: p.role?.value,
        period: p.period?.value,
        url: p.url?.value,
        status: p.status,
        projectType: p.projectType,
        individualContribution: p.individualContribution,
      })),
      certifications: vault.certifications?.map((c: any) => ({
        id: c.id,
        name: c.name?.value,
        issuer: c.issuer?.value,
        date: c.date?.value,
        credentialId: c.credentialId?.value,
        credentialUrl: c.credentialUrl?.value,
        category: c.category,
      })),
      skills: vault.skills?.map((s: any) => ({
        id: s.id,
        name: s.name?.value,
        category: s.category,
        proficiency: s.proficiency?.value,
      })),
      codingStats: vault.codingStats?.map((c: any) => ({
        id: c.id,
        platform: c.platform,
        username: c.username?.value,
        totalSolved: c.totalSolved?.value,
        contestRating: c.contestRating?.value,
      })),
      achievements: vault.achievements?.map((a: any) => ({
        id: a.id,
        title: a.title?.value,
        description: a.description?.value,
        date: a.date?.value,
        category: a.category,
        organization: a.organization?.value,
      })),
      evidenceRefs: vault.connectors?.flatMap((c: any) => c.evidenceRefs) || [],
    };
  }

  private filterRelevantEvidence(vault: any, matches: JDMatches): any {
    const relevantIds = new Set<string>();
    matches.matches
      .filter(m => m.matchType === 'strong' || m.matchType === 'partial')
      .forEach(m => {
        m.matchedEvidence.forEach(e => relevantIds.add(e.id));
        m.relevantProjects.forEach(p => relevantIds.add(p.id));
        m.relevantExperience.forEach(e => relevantIds.add(e.id));
        m.relevantCertifications.forEach(c => relevantIds.add(c.id));
        m.relevantSkills.forEach(s => relevantIds.add(s.id));
      });

    // Filter vault to only relevant entries
    const filterByRelevance = <T extends { id: string }>(arr: T[]): T[] => 
      arr.filter(item => relevantIds.has(item.id));

    return {
      education: filterByRelevance(vault.education || []),
      experience: filterByRelevance(vault.experience || []),
      projects: filterByRelevance(vault.projects || []),
      certifications: filterByRelevance(vault.certifications || []),
      skills: filterByRelevance(vault.skills || []),
      achievements: filterByRelevance(vault.achievements || []),
    };
  }
}
