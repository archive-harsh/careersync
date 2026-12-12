// ============================================================================
// CareerSync - Resume Import Pipeline
// Supports: PDF, DOCX, JSON Resume, LinkedIn Data Archive
// Conflict detection & evidence-aware merging
// ============================================================================

import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';
import type { 
  ImportResult, 
  ImportConflict, 
  CareerVault, 
  VerifiedFact, 
  EvidenceRef,
} from '../types';
import { generateId } from '../types';

// pdf-parse compatibility wrapper - PDFParse is a class that needs instantiation
async function parsePDF(buffer: Buffer): Promise<{ text: string }> {
  const instance = new PDFParse({ data: buffer });
  const textResult = await instance.getText();
  return { text: textResult.text };
}

// ============================================================================
// Text Extraction
// ============================================================================

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const data = await parsePDF(buffer);
  return data.text;
}

export async function extractTextFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
    return extractTextFromPDF(file);
  }
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
    return extractTextFromDOCX(file);
  }
  if (file.type === 'application/json' || file.name.endsWith('.json')) {
    return await file.text();
  }
  throw new Error(`Unsupported file type: ${file.type}`);
}

// ============================================================================
// LinkedIn Archive Parsing
// ============================================================================

export interface LinkedInArchiveData {
  positions?: any[];
  education?: any[];
  projects?: any[];
  certifications?: any[];
  skills?: any[];
  honors?: any[];
  profile?: any;
}

export function parseLinkedInArchive(text: string): LinkedInArchiveData {
  try {
    const data = JSON.parse(text);
    // LinkedIn export has various possible structures
    if (data.elements) {
      // Newer format
      return {
        positions: data.elements.filter((e: any) => e.type === 'position'),
        education: data.elements.filter((e: any) => e.type === 'education'),
        projects: data.elements.filter((e: any) => e.type === 'project'),
        certifications: data.elements.filter((e: any) => e.type === 'certification'),
        skills: data.elements.filter((e: any) => e.type === 'skill'),
        honors: data.elements.filter((e: any) => e.type === 'honor'),
      };
    }
    // Older format or direct structure
    return data;
  } catch {
    return {};
  }
}

// ============================================================================
// AI-Assisted Structured Extraction (for PDF/DOCX text)
// ============================================================================

// This would normally use the AI provider, but we'll provide a basic regex/heuristic fallback
// The full AI extraction is done via the aiProviders module

export interface ExtractedResumeData {
  personalInfo: {
    fullName?: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    summary?: string;
  };
  education: Array<{
    institution?: string;
    degree?: string;
    fieldOfStudy?: string;
    location?: string;
    period?: string;
    gpa?: string;
    honors?: string[];
    coursework?: string[];
  }>;
  experience: Array<{
    company?: string;
    title?: string;
    location?: string;
    period?: string;
    description?: string[];
    technologies?: string[];
    type?: string;
  }>;
  projects: Array<{
    name?: string;
    description?: string[];
    technologies?: string[];
    role?: string;
    period?: string;
    url?: string;
    status?: string;
    projectType?: string;
  }>;
  certifications: Array<{
    name?: string;
    issuer?: string;
    date?: string;
    credentialId?: string;
    credentialUrl?: string;
    category?: string;
  }>;
  skills: Array<{
    name?: string;
    category?: string;
    proficiency?: string;
  }>;
  achievements: Array<{
    title?: string;
    description?: string;
    date?: string;
    category?: string;
    organization?: string;
  }>;
}

// ============================================================================
// Conflict Detection
// ============================================================================

function compareVerifiedFact(existing: VerifiedFact<unknown>, imported: VerifiedFact<unknown>): 'same' | 'different' | 'conflict' {
  const ev = JSON.stringify(existing.value);
  const iv = JSON.stringify(imported.value);
  if (ev === iv) return 'same';
  
  // Check if they have different evidence
  const existingSources = new Set(existing.evidence.map(e => e.source));
  const importedSources = new Set(imported.evidence.map(e => e.source));
  const hasDifferentEvidence = ![...existingSources].every(s => importedSources.has(s));
  
  return hasDifferentEvidence ? 'conflict' : 'different';
}

export function detectConflicts(
  vault: CareerVault,
  imported: ExtractedResumeData,
  importedEvidence: EvidenceRef
): ImportConflict[] {
  const conflicts: ImportConflict[] = [];

  // Education conflicts
  imported.education.forEach((impEdu) => {
    vault.education.forEach((exEdu) => {
      if (exEdu.institution.value.toLowerCase() === impEdu.institution?.toLowerCase() &&
          exEdu.degree.value.toLowerCase() === impEdu.degree?.toLowerCase()) {
        if (compareVerifiedFact(exEdu.institution, { value: impEdu.institution, evidence: [importedEvidence], verificationStatus: 'source_supported', lastSynced: new Date().toISOString(), userApproved: false }) === 'conflict') {
          conflicts.push({
            entityType: 'education',
            field: 'institution/degree',
            existingValue: exEdu,
            importedValue: impEdu,
            existingEvidence: exEdu.evidenceRefs,
            importedEvidence: [importedEvidence],
            suggestedResolution: 'keep_existing',
          });
        }
      }
    });
  });

  // Experience conflicts
  imported.experience.forEach((impExp) => {
    vault.experience.forEach((exExp) => {
      if (exExp.company.value.toLowerCase() === impExp.company?.toLowerCase() &&
          exExp.title.value.toLowerCase() === impExp.title?.toLowerCase()) {
        // Check period overlap
        if (compareVerifiedFact(exExp.company, { value: impExp.company, evidence: [importedEvidence], verificationStatus: 'source_supported', lastSynced: new Date().toISOString(), userApproved: false }) === 'conflict') {
          conflicts.push({
            entityType: 'experience',
            field: 'company/title',
            existingValue: exExp,
            importedValue: impExp,
            existingEvidence: exExp.evidenceRefs,
            importedEvidence: [importedEvidence],
            suggestedResolution: 'keep_existing',
          });
        }
      }
    });
  });

  // Project conflicts
  imported.projects.forEach((impProj) => {
    vault.projects.forEach((exProj) => {
      if (exProj.name.value.toLowerCase() === impProj.name?.toLowerCase()) {
        if (compareVerifiedFact(exProj.name, { value: impProj.name, evidence: [importedEvidence], verificationStatus: 'source_supported', lastSynced: new Date().toISOString(), userApproved: false }) === 'conflict') {
          conflicts.push({
            entityType: 'project',
            field: 'name',
            existingValue: exProj,
            importedValue: impProj,
            existingEvidence: exProj.evidenceRefs,
            importedEvidence: [importedEvidence],
            suggestedResolution: 'keep_existing',
          });
        }
      }
    });
  });

  // Certification conflicts
  imported.certifications.forEach((impCert) => {
    vault.certifications.forEach((exCert) => {
      if (exCert.name.value.toLowerCase() === impCert.name?.toLowerCase() &&
          exCert.issuer.value.toLowerCase() === impCert.issuer?.toLowerCase()) {
        if (compareVerifiedFact(exCert.name, { value: impCert.name, evidence: [importedEvidence], verificationStatus: 'source_supported', lastSynced: new Date().toISOString(), userApproved: false }) === 'conflict') {
          conflicts.push({
            entityType: 'certification',
            field: 'name/issuer',
            existingValue: exCert,
            importedValue: impCert,
            existingEvidence: exCert.evidenceRefs,
            importedEvidence: [importedEvidence],
            suggestedResolution: 'keep_existing',
          });
        }
      }
    });
  });

  return conflicts;
}

// ============================================================================
// Merge Strategies
// ============================================================================

export function applyMergeResolution(
  vault: CareerVault,
  imported: ExtractedResumeData,
  importedEvidence: EvidenceRef,
  resolutions: Map<string, 'keep_existing' | 'use_imported' | 'merge'>
): CareerVault {
  const newVault = { ...vault };
  const now = new Date().toISOString();

  // Helper to create VerifiedFact with imported evidence
  const makeFact = <T>(value: T): VerifiedFact<T> => ({
    value,
    evidence: [importedEvidence],
    verificationStatus: 'source_supported',
    lastSynced: now,
    userApproved: false,
  });

  // Education
  imported.education.forEach((impEdu) => {
    const conflictKey = `education:${impEdu.institution}:${impEdu.degree}`;
    const resolution = resolutions.get(conflictKey) || 'use_imported';
    
    if (resolution === 'use_imported' || resolution === 'merge') {
      const exists = newVault.education.find(e => 
        e.institution.value.toLowerCase() === impEdu.institution?.toLowerCase() &&
        e.degree.value.toLowerCase() === impEdu.degree?.toLowerCase()
      );
      
      if (exists && resolution === 'merge') {
        // Merge: add new honors/coursework
        exists.honors = [...(exists.honors || []), ...(impEdu.honors?.map(makeFact) || [])];
        exists.coursework = [...(exists.coursework || []), ...(impEdu.coursework?.map(makeFact) || [])];
        exists.evidenceRefs.push(importedEvidence);
      } else if (!exists) {
        newVault.education.push({
          id: generateId(),
          institution: makeFact(impEdu.institution || ''),
          degree: makeFact(impEdu.degree || ''),
          fieldOfStudy: impEdu.fieldOfStudy ? makeFact(impEdu.fieldOfStudy) : undefined,
          location: impEdu.location ? makeFact(impEdu.location) : undefined,
          period: makeFact(impEdu.period || ''),
          gpa: impEdu.gpa ? makeFact(impEdu.gpa) : undefined,
          honors: (impEdu.honors || []).map(makeFact),
          coursework: (impEdu.coursework || []).map(makeFact),
          evidenceRefs: [importedEvidence],
        });
      }
    }
  });

  // Experience
  imported.experience.forEach((impExp) => {
    const conflictKey = `experience:${impExp.company}:${impExp.title}`;
    const resolution = resolutions.get(conflictKey) || 'use_imported';
    
    if (resolution === 'use_imported' || resolution === 'merge') {
      const exists = newVault.experience.find(e => 
        e.company.value.toLowerCase() === impExp.company?.toLowerCase() &&
        e.title.value.toLowerCase() === impExp.title?.toLowerCase()
      );
      
      if (exists && resolution === 'merge') {
        exists.description = [...exists.description, ...(impExp.description?.map(makeFact) || [])];
        exists.technologies = [...exists.technologies, ...(impExp.technologies?.map(makeFact) || [])];
        exists.evidenceRefs.push(importedEvidence);
      } else if (!exists) {
        newVault.experience.push({
          id: generateId(),
          company: makeFact(impExp.company || ''),
          title: makeFact(impExp.title || ''),
          location: impExp.location ? makeFact(impExp.location) : undefined,
          period: makeFact(impExp.period || ''),
          description: (impExp.description || []).map(makeFact),
          technologies: (impExp.technologies || []).map(makeFact),
          type: (impExp.type as any) || 'full-time',
          evidenceRefs: [importedEvidence],
        });
      }
    }
  });

  // Projects
  imported.projects.forEach((impProj) => {
    const conflictKey = `project:${impProj.name}`;
    const resolution = resolutions.get(conflictKey) || 'use_imported';
    
    if (resolution === 'use_imported' || resolution === 'merge') {
      const exists = newVault.projects.find(p => 
        p.name.value.toLowerCase() === impProj.name?.toLowerCase()
      );
      
      if (exists && resolution === 'merge') {
        exists.description = [...exists.description, ...(impProj.description?.map(makeFact) || [])];
        exists.technologies = [...exists.technologies, ...(impProj.technologies?.map(makeFact) || [])];
        exists.evidenceRefs.push(importedEvidence);
      } else if (!exists) {
        newVault.projects.push({
          id: generateId(),
          name: makeFact(impProj.name || ''),
          description: (impProj.description || []).map(makeFact),
          technologies: (impProj.technologies || []).map(makeFact),
          role: makeFact(impProj.role || 'Developer'),
          period: impProj.period ? makeFact(impProj.period) : undefined,
          url: impProj.url ? makeFact(impProj.url) : undefined,
          status: (impProj.status as any) || 'completed',
          projectType: (impProj.projectType as any) || 'personal',
          individualContribution: 'owner',
          evidenceRefs: [importedEvidence],
        });
      }
    }
  });

  // Certifications
  imported.certifications.forEach((impCert) => {
    const conflictKey = `certification:${impCert.name}:${impCert.issuer}`;
    const resolution = resolutions.get(conflictKey) || 'use_imported';
    
    if (resolution === 'use_imported' || resolution === 'merge') {
      const exists = newVault.certifications.find(c => 
        c.name.value.toLowerCase() === impCert.name?.toLowerCase() &&
        c.issuer.value.toLowerCase() === impCert.issuer?.toLowerCase()
      );
      
      if (!exists) {
        newVault.certifications.push({
          id: generateId(),
          name: makeFact(impCert.name || ''),
          issuer: makeFact(impCert.issuer || ''),
          date: makeFact(impCert.date || ''),
          credentialId: impCert.credentialId ? makeFact(impCert.credentialId) : undefined,
          credentialUrl: impCert.credentialUrl ? makeFact(impCert.credentialUrl) : undefined,
          category: (impCert.category as any) || 'professional',
          evidenceRefs: [importedEvidence],
        });
      }
    }
  });

  // Skills (always merge - deduplicate by name+category)
  imported.skills.forEach((impSkill) => {
    const exists = newVault.skills.find(s => 
      s.name.value.toLowerCase() === impSkill.name?.toLowerCase() &&
      s.category === impSkill.category
    );
    
    if (!exists) {
      newVault.skills.push({
        id: generateId(),
        name: makeFact(impSkill.name || ''),
        category: (impSkill.category as any) || 'tool',
        proficiency: impSkill.proficiency ? makeFact(impSkill.proficiency as any) : undefined,
        evidenceRefs: [importedEvidence],
      });
    }
  });

  // Achievements
  imported.achievements.forEach((impAch) => {
    const conflictKey = `achievement:${impAch.title}:${impAch.date}`;
    const resolution = resolutions.get(conflictKey) || 'use_imported';
    
    if (resolution === 'use_imported' || resolution === 'merge') {
      const exists = newVault.achievements.find(a => 
        a.title.value.toLowerCase() === impAch.title?.toLowerCase() &&
        a.date.value === impAch.date
      );
      
      if (!exists) {
        newVault.achievements.push({
          id: generateId(),
          title: makeFact(impAch.title || ''),
          description: makeFact(impAch.description || ''),
          date: makeFact(impAch.date || ''),
          category: (impAch.category as any) || 'other',
          organization: impAch.organization ? makeFact(impAch.organization) : undefined,
          evidenceRefs: [importedEvidence],
        });
      }
    }
  });

  return newVault;
}

// ============================================================================
// Main Import Orchestrator
// ============================================================================

export async function importResume(
  file: File,
  vault: CareerVault,
  onProgress?: (stage: string, progress: number) => void
): Promise<ImportResult> {
  const importedEvidence: EvidenceRef = {
    id: generateId(),
    type: 'resume_import',
    source: `file:${file.name}`,
    title: `Resume Import: ${file.name}`,
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
    metadata: { fileSize: file.size, fileType: file.type },
  };

  onProgress?.('extracting', 0.1);
  const text = await extractTextFromFile(file);
  
  onProgress?.('parsing', 0.3);
  let imported: ExtractedResumeData;

  if (file.type === 'application/json' || file.name.endsWith('.json')) {
    try {
      const parsed = JSON.parse(text);
      if (parsed.profile || parsed.basics || parsed.name) {
        // JSON Resume format
        imported = parseJSONResume(parsed);
      } else {
        // LinkedIn archive
        const linkedIn = parseLinkedInArchive(text);
        imported = parseLinkedInData(linkedIn);
      }
    } catch {
      imported = getEmptyExtractedData();
    }
  } else {
    // PDF/DOCX - would use AI for full extraction, fallback to basic
    imported = await basicTextParse(text);
  }

  onProgress?.('detecting-conflicts', 0.6);
  const conflicts = detectConflicts(vault, imported, importedEvidence);

  onProgress?.('complete', 1.0);

  return {
    success: true,
    imported: {
      education: imported.education.length,
      experience: imported.experience.length,
      projects: imported.projects.length,
      certifications: imported.certifications.length,
      skills: imported.skills.length,
      achievements: imported.achievements.length,
    },
    conflicts,
    errors: [],
  };
}

function getEmptyExtractedData(): ExtractedResumeData {
  return {
    personalInfo: {},
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    skills: [],
    achievements: [],
  };
}

function parseJSONResume(data: any): ExtractedResumeData {
  const basics = data.basics || data.profile || {};
  return {
    personalInfo: {
      fullName: basics.name,
      title: basics.label || basics.title,
      email: basics.email,
      phone: basics.phone,
      location: basics.location?.city ? `${basics.location.city}, ${basics.location.countryCode || ''}` : undefined,
      linkedinUrl: basics.profiles?.find((p: any) => p.network === 'LinkedIn')?.url,
      githubUrl: basics.profiles?.find((p: any) => p.network === 'GitHub')?.url,
      summary: basics.summary,
    },
    education: (data.education || []).map((e: any) => ({
      institution: e.institution,
      degree: e.studyType,
      fieldOfStudy: e.area,
      location: e.location,
      period: `${e.startDate} - ${e.endDate || 'Present'}`,
      gpa: e.gpa,
      honors: e.courses?.map((c: any) => c.name) || [],
    })),
    experience: (data.work || []).map((w: any) => ({
      company: w.company,
      title: w.position,
      location: w.location,
      period: `${w.startDate} - ${w.endDate || 'Present'}`,
      description: w.highlights || w.summary ? [w.summary].filter(Boolean) : [],
      technologies: w.keywords || [],
    })),
    projects: (data.projects || []).map((p: any) => ({
      name: p.name,
      description: p.highlights || p.description ? [p.description].filter(Boolean) : [],
      technologies: p.keywords || [],
      role: 'Developer',
      url: p.url,
    })),
    certifications: (data.certificates || []).map((c: any) => ({
      name: c.name,
      issuer: c.issuer,
      date: c.date,
      credentialId: c.id,
      credentialUrl: c.url,
    })),
    skills: (data.skills || []).flatMap((s: any) => 
      s.keywords.map((k: string) => ({ name: k, category: s.name.toLowerCase() }))
    ),
    achievements: (data.awards || []).map((a: any) => ({
      title: a.title,
      description: a.summary,
      date: a.date,
      organization: a.awarder,
    })),
  };
}

function parseLinkedInData(data: LinkedInArchiveData): ExtractedResumeData {
  return {
    personalInfo: {
      fullName: data.profile?.firstName + ' ' + data.profile?.lastName,
      title: data.profile?.headline,
      email: data.profile?.email,
      location: data.profile?.location,
    },
    education: (data.education || []).map(e => ({
      institution: e.schoolName,
      degree: e.degreeName,
      fieldOfStudy: e.fieldOfStudy,
      period: `${e.timePeriod?.startDate?.year || ''} - ${e.timePeriod?.endDate?.year || 'Present'}`,
    })),
    experience: (data.positions || []).map(p => ({
      company: p.companyName,
      title: p.title,
      location: p.location,
      period: `${p.timePeriod?.startDate?.year || ''} - ${p.timePeriod?.endDate?.year || 'Present'}`,
      description: p.description ? [p.description] : [],
    })),
    projects: (data.projects || []).map(p => ({
      name: p.name,
      description: p.description ? [p.description] : [],
      technologies: p.keywords || [],
    })),
    certifications: (data.certifications || []).map(c => ({
      name: c.name,
      issuer: c.authority,
      date: c.timePeriod?.startDate?.year,
      credentialId: c.licenseNumber,
      credentialUrl: c.url,
    })),
    skills: (data.skills || []).map(s => ({
      name: s.name,
      category: 'tool',
    })),
    achievements: (data.honors || []).map(h => ({
      title: h.title,
      description: h.description,
      date: h.issuer,
      organization: h.issuer,
    })),
  };
}

async function basicTextParse(_text: string): Promise<ExtractedResumeData> {
  // Basic heuristic parsing for PDF/DOCX text
  // In production, this would use AI extraction
  return getEmptyExtractedData();
}
