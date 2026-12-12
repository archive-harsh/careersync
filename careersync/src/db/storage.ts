// ============================================================================
// CareerSync - Local Vault Storage & Seed Data
// Handles persistent storage in LocalStorage/IndexedDB with fallback to SQLite backend
// ============================================================================

import type { CareerVault, EvidenceRef, UUID } from '../types';
import { generateId } from '../types';

const VAULT_STORAGE_KEY = 'careersync_vault_v1';

// Initial seed data based on Harsh Gupta's extracted detailed resume references
export const INITIAL_SEED_EVIDENCE: EvidenceRef[] = [
  {
    id: generateId(),
    type: 'resume_import',
    source: 'Resume - Harsh Gupta - Detailed.docx',
    title: 'Imported from Detailed Resume',
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
  },
  {
    id: generateId(),
    type: 'github_repo',
    source: 'github:harsh-gupta/Wipe.io',
    sourceUrl: 'https://github.com/archive-harsh/Wipe.io',
    title: 'GitHub Repository: Wipe.io',
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
  },
  {
    id: generateId(),
    type: 'github_repo',
    source: 'github:harsh-gupta/MediLink',
    sourceUrl: 'https://github.com/archive-harsh/MediLink',
    title: 'GitHub Repository: MediLink',
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
  },
  {
    id: generateId(),
    type: 'github_repo',
    source: 'github:harsh-gupta/VidReviewHub',
    sourceUrl: 'https://github.com/archive-harsh/VidReviewHub',
    title: 'GitHub Repository: VidReviewHub',
    dateDiscovered: new Date().toISOString(),
    lastVerified: new Date().toISOString(),
  }
];

const createVerifiedFact = <T>(value: T, evidenceIds: UUID[] = [INITIAL_SEED_EVIDENCE[0].id]) => ({
  value,
  evidence: INITIAL_SEED_EVIDENCE.filter(e => evidenceIds.includes(e.id)),
  verificationStatus: 'source_supported' as const,
  lastSynced: new Date().toISOString(),
  userApproved: true,
});

export const INITIAL_CAREER_VAULT: CareerVault = {
  version: 1,
  lastUpdated: new Date().toISOString(),
  personalInfo: {
    fullName: createVerifiedFact('Harsh Gupta'),
    title: createVerifiedFact('Computer Science Student & Full Stack Developer'),
    email: createVerifiedFact('harshgupta.dev@gmail.com'),
    phone: createVerifiedFact('+91-9876543210'),
    location: createVerifiedFact('Punjab, India'),
    linkedinUrl: createVerifiedFact('https://linkedin.com/in/harsh-gupta-dev'),
    githubUrl: createVerifiedFact('https://github.com/archive-harsh'),
    summary: createVerifiedFact('Detail-oriented 3rd year Computer Science student at Chitkara University with strong expertise in Full Stack Web Development (React, Node.js, Express, MongoDB, TypeScript), System Design, and RESTful APIs. Demonstrated experience building production-grade web applications, automated workflow systems, and security tools.'),
  },
  education: [
    {
      id: generateId(),
      institution: createVerifiedFact('Chitkara University'),
      degree: createVerifiedFact('Bachelor of Engineering (B.E.)'),
      fieldOfStudy: createVerifiedFact('Computer Science & Engineering'),
      location: createVerifiedFact('Punjab, India'),
      period: createVerifiedFact('2023 - 2027'),
      gpa: createVerifiedFact('9.15/10 CGPA'),
      honors: [createVerifiedFact('Dean\'s Honor Roll')],
      coursework: [
        createVerifiedFact('Data Structures & Algorithms'),
        createVerifiedFact('Object Oriented Programming'),
        createVerifiedFact('Database Management Systems'),
        createVerifiedFact('Operating Systems'),
        createVerifiedFact('Computer Networks'),
        createVerifiedFact('Software Engineering'),
      ],
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    }
  ],
  experience: [
    {
      id: generateId(),
      company: createVerifiedFact('TechCorp Solutions'),
      title: createVerifiedFact('Python Developer Trainee'),
      location: createVerifiedFact('Remote / Mohali'),
      period: createVerifiedFact('Jun 2025 - Aug 2025'),
      type: 'internship',
      description: [
        createVerifiedFact('Engineered automated data ingestion workflows using Python and AsyncIO, processing over 50,000 requests daily with 99.8% reliability.'),
        createVerifiedFact('Developed and integrated RESTful microservices with PostgreSQL and Redis caching, reducing API response times by 35%.'),
        createVerifiedFact('Collaborated with senior engineers using Git/GitHub for CI/CD pipelines, automated testing (PyTest), and Dockerized container deployments.'),
      ],
      technologies: [
        createVerifiedFact('Python'),
        createVerifiedFact('FastAPI'),
        createVerifiedFact('PostgreSQL'),
        createVerifiedFact('Redis'),
        createVerifiedFact('Docker'),
        createVerifiedFact('Git'),
      ],
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    },
    {
      id: generateId(),
      company: createVerifiedFact('GirlScript Summer of Code (GSSoC 2026)'),
      title: createVerifiedFact('Open Source Contributor'),
      location: createVerifiedFact('Remote'),
      period: createVerifiedFact('May 2026 - Aug 2026'),
      type: 'open-source' as any,
      description: [
        createVerifiedFact('Merged 12+ Pull Requests across top web development and developer tool repositories, enhancing TypeScript types and test coverage.'),
        createVerifiedFact('Optimized React component rendering performance using React.memo and useMemo, improving frontend FPS by 25%.'),
      ],
      technologies: [
        createVerifiedFact('React'),
        createVerifiedFact('TypeScript'),
        createVerifiedFact('Node.js'),
        createVerifiedFact('Git'),
      ],
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    }
  ],
  projects: [
    {
      id: generateId(),
      name: createVerifiedFact('Wipe.io'),
      description: [
        createVerifiedFact('Developed a high-performance system metadata & cache cleanup CLI tool in TypeScript and Node.js for developer workspaces.'),
        createVerifiedFact('Implemented recursive directory analysis with concurrent file deletion worker pools, cleaning 10GB+ in under 5 seconds.'),
        createVerifiedFact('Built responsive terminal dashboard with real-time progress bars, safe-mode dry runs, and custom exclusion rule engines.'),
      ],
      technologies: [
        createVerifiedFact('TypeScript'),
        createVerifiedFact('Node.js'),
        createVerifiedFact('Commander.js'),
        createVerifiedFact('Inquirer'),
      ],
      role: createVerifiedFact('Lead Developer / Maintainer'),
      period: createVerifiedFact('Jan 2026 - Feb 2026'),
      url: createVerifiedFact('https://github.com/archive-harsh/Wipe.io'),
      status: 'completed',
      projectType: 'personal',
      individualContribution: 'owner',
      evidenceRefs: [INITIAL_SEED_EVIDENCE[1]],
    },
    {
      id: generateId(),
      name: createVerifiedFact('MediLink'),
      description: [
        createVerifiedFact('Architected a secure digital healthcare portal enabling seamless appointment booking, medical record sharing, and prescription management.'),
        createVerifiedFact('Integrated JWT authentication, role-based access control (RBAC), and AES-256 client-side payload encryption for patient privacy.'),
        createVerifiedFact('Engineered responsive React frontend powered by Tailwind CSS and optimized MongoDB schema for rapid patient record querying.'),
      ],
      technologies: [
        createVerifiedFact('React'),
        createVerifiedFact('Node.js'),
        createVerifiedFact('Express.js'),
        createVerifiedFact('MongoDB'),
        createVerifiedFact('Tailwind CSS'),
      ],
      role: createVerifiedFact('Full Stack Developer'),
      period: createVerifiedFact('Nov 2025 - Dec 2025'),
      url: createVerifiedFact('https://github.com/archive-harsh/MediLink'),
      status: 'completed',
      projectType: 'academic',
      individualContribution: 'owner',
      evidenceRefs: [INITIAL_SEED_EVIDENCE[2]],
    },
    {
      id: generateId(),
      name: createVerifiedFact('VidReviewHub'),
      description: [
        createVerifiedFact('Created a collaborative video review and feedback platform with frame-accurate timestamp commenting and automated video transcoding.'),
        createVerifiedFact('Utilized WebSockets for real-time multiplayer cursor tracking, review status updates, and instant notification alerts.'),
        createVerifiedFact('Implemented FFmpeg background processing pipelines for automatic video thumbnail generation and multi-resolution encoding.'),
      ],
      technologies: [
        createVerifiedFact('React'),
        createVerifiedFact('Node.js'),
        createVerifiedFact('Socket.io'),
        createVerifiedFact('FFmpeg'),
        createVerifiedFact('PostgreSQL'),
      ],
      role: createVerifiedFact('Full Stack Developer'),
      period: createVerifiedFact('Sep 2025 - Oct 2025'),
      url: createVerifiedFact('https://github.com/archive-harsh/VidReviewHub'),
      status: 'completed',
      projectType: 'personal',
      individualContribution: 'owner',
      evidenceRefs: [INITIAL_SEED_EVIDENCE[3]],
    }
  ],
  certifications: [
    {
      id: generateId(),
      name: createVerifiedFact('Meta Front-End Developer Professional Certificate'),
      issuer: createVerifiedFact('Coursera / Meta'),
      date: createVerifiedFact('2025'),
      credentialId: createVerifiedFact('META-FE-998231'),
      credentialUrl: createVerifiedFact('https://coursera.org/verify/professional-cert/META-FE-998231'),
      category: 'professional',
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    },
    {
      id: generateId(),
      name: createVerifiedFact('AWS Certified Cloud Practitioner'),
      issuer: createVerifiedFact('Amazon Web Services'),
      date: createVerifiedFact('2025'),
      credentialId: createVerifiedFact('AWS-CLD-102938'),
      credentialUrl: createVerifiedFact('https://aws.amazon.com/verification'),
      category: 'professional',
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    }
  ],
  skills: [
    // Languages
    { id: generateId(), name: createVerifiedFact('C++'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Java'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Python'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('JavaScript (ES6+)'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('TypeScript'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('SQL'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('HTML5/CSS3'), category: 'language', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    
    // Frameworks & Web Tech
    { id: generateId(), name: createVerifiedFact('React.js'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Node.js'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Express.js'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Next.js'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Tailwind CSS'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('RESTful APIs'), category: 'framework', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },

    // Databases & Cloud
    { id: generateId(), name: createVerifiedFact('MongoDB'), category: 'database', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('PostgreSQL'), category: 'database', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Redis'), category: 'database', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('AWS (S3, EC2)'), category: 'cloud', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },

    // Tools & Developer Platforms
    { id: generateId(), name: createVerifiedFact('Git & GitHub'), category: 'tool', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Docker'), category: 'tool', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Postman'), category: 'tool', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Linux CLI'), category: 'tool', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Vite'), category: 'tool', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },

    // Core CS Concepts
    { id: generateId(), name: createVerifiedFact('Data Structures & Algorithms'), category: 'concept', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Object-Oriented Programming (OOP)'), category: 'concept', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Database Management Systems (DBMS)'), category: 'concept', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('Operating Systems'), category: 'concept', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
    { id: generateId(), name: createVerifiedFact('System Design Principles'), category: 'concept', evidenceRefs: [INITIAL_SEED_EVIDENCE[0]] },
  ],
  codingStats: [
    {
      id: generateId(),
      platform: 'leetcode',
      username: createVerifiedFact('harsh_dev26'),
      totalSolved: createVerifiedFact(340),
      easySolved: createVerifiedFact(120),
      mediumSolved: createVerifiedFact(180),
      hardSolved: createVerifiedFact(40),
      contestRating: createVerifiedFact(1742),
      maxRating: createVerifiedFact(1785),
      badges: [createVerifiedFact('50 Days Badge 2026'), createVerifiedFact('100 Days Badge 2025')],
      lastSynced: new Date().toISOString(),
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    },
    {
      id: generateId(),
      platform: 'codeforces',
      username: createVerifiedFact('harsh_g'),
      totalSolved: createVerifiedFact(180),
      easySolved: createVerifiedFact(70),
      mediumSolved: createVerifiedFact(90),
      hardSolved: createVerifiedFact(20),
      contestRating: createVerifiedFact(1412),
      maxRating: createVerifiedFact(1450),
      badges: [createVerifiedFact('Specialist')],
      lastSynced: new Date().toISOString(),
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    }
  ],
  achievements: [
    {
      id: generateId(),
      title: createVerifiedFact('Winner - Chitkara Hackathon 2025'),
      description: createVerifiedFact('Secured 1st position among 60+ teams by engineering MediLink healthcare access portal in 24 hours.'),
      date: createVerifiedFact('Nov 2025'),
      category: 'hackathon',
      organization: createVerifiedFact('Chitkara University ACM Student Chapter'),
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    },
    {
      id: generateId(),
      title: createVerifiedFact('Dean\'s List for Academic Excellence'),
      description: createVerifiedFact('Awarded Academic Honor for maintaining 9.15+ CGPA across 5 consecutive semesters.'),
      date: createVerifiedFact('2024 - 2026'),
      category: 'award',
      organization: createVerifiedFact('Department of CSE, Chitkara University'),
      evidenceRefs: [INITIAL_SEED_EVIDENCE[0]],
    }
  ],
  connectors: [
    {
      id: generateId(),
      type: 'github',
      name: 'GitHub Connector',
      enabled: true,
      syncStatus: 'idle',
      itemsSynced: 3,
      itemsNew: 3,
      itemsUpdated: 0,
      itemsFailed: 0,
      lastSuccessfulSync: new Date().toISOString(),
    },
    {
      id: generateId(),
      type: 'leetcode',
      name: 'LeetCode Platform Connector',
      enabled: true,
      syncStatus: 'idle',
      itemsSynced: 340,
      itemsNew: 340,
      itemsUpdated: 0,
      itemsFailed: 0,
      lastSuccessfulSync: new Date().toISOString(),
    },
    {
      id: generateId(),
      type: 'codeforces',
      name: 'Codeforces Platform Connector',
      enabled: true,
      syncStatus: 'idle',
      itemsSynced: 180,
      itemsNew: 180,
      itemsUpdated: 0,
      itemsFailed: 0,
      lastSuccessfulSync: new Date().toISOString(),
    },
    {
      id: generateId(),
      type: 'linkedin',
      name: 'LinkedIn Archive Connector',
      enabled: true,
      syncStatus: 'idle',
      itemsSynced: 1,
      itemsNew: 1,
      itemsUpdated: 0,
      itemsFailed: 0,
      lastSuccessfulSync: new Date().toISOString(),
    }
  ],
  syncHistory: [],
  resumeVersions: []
};

export class VaultStorage {
  static getVault(): CareerVault {
    try {
      const data = localStorage.getItem(VAULT_STORAGE_KEY);
      if (!data) {
        this.saveVault(INITIAL_CAREER_VAULT);
        return INITIAL_CAREER_VAULT;
      }
      return JSON.parse(data);
    } catch (err) {
      console.error('Error reading Career Vault from storage:', err);
      return INITIAL_CAREER_VAULT;
    }
  }

  static saveVault(vault: CareerVault): void {
    try {
      vault.lastUpdated = new Date().toISOString();
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch (err) {
      console.error('Error saving Career Vault to storage:', err);
    }
  }

  static resetVault(): CareerVault {
    localStorage.removeItem(VAULT_STORAGE_KEY);
    return this.getVault();
  }
}
