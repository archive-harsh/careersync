// ============================================================================
// CareerSync - Career Vault Browser
// Tabbed interface for exploring all vault entities with evidence
// ============================================================================

import { useState } from 'react';
import React from 'react';
import { 
  GraduationCap, 
  Briefcase, 
  FolderGit2, 
  Award, 
  Code, 
  Trophy,
  Brain,
  Search,
  Plus,
  ExternalLink,
  Shield,
  ChevronDown,
  ChevronUp,
  X,
  Clock,
  MapPin,
} from 'lucide-react';
import type { CareerVault, EvidenceRef, VerifiedFact, EducationEntry, ExperienceEntry, ProjectEntry, CertificationEntry, SkillEntry, AchievementEntry, CodingStatsEntry, UUID } from '../types';

type VaultTab = 'personal' | 'education' | 'experience' | 'projects' | 'certifications' | 'skills' | 'coding' | 'achievements';

const TABS: { id: VaultTab; label: string; icon: React.ComponentType<{ className?: string }>; count: (vault: CareerVault) => number }[] = [
  { id: 'personal', label: 'Profile', icon: Brain, count: () => 1 },
  { id: 'education', label: 'Education', icon: GraduationCap, count: v => v.education.length },
  { id: 'experience', label: 'Experience', icon: Briefcase, count: v => v.experience.length },
  { id: 'projects', label: 'Projects', icon: FolderGit2, count: v => v.projects.length },
  { id: 'certifications', label: 'Certifications', icon: Award, count: v => v.certifications.length },
  { id: 'skills', label: 'Skills', icon: Code, count: v => v.skills.length },
  { id: 'coding', label: 'Coding Stats', icon: Trophy, count: v => v.codingStats.length },
  { id: 'achievements', label: 'Achievements', icon: Trophy, count: v => v.achievements.length },
];

const VERIFICATION_COLORS: Record<string, string> = {
  source_supported: 'text-careersync-green bg-careersync-greenLight border-careersync-green',
  corroborated: 'text-blue-400 bg-blue-900/20 border-blue-500',
  user_confirmed: 'text-careersync-accent bg-careersync-accentLight border-careersync-accent',
  self_reported: 'text-yellow-400 bg-yellow-900/20 border-yellow-500',
  unconfirmed: 'text-careersync-textDim bg-careersync-bg border-careersync-border',
  conflicting: 'text-careersync-red bg-careersync-redLight border-careersync-red',
  unsupported: 'text-careersync-red bg-careersync-redLight border-careersync-red',
};

const VERIFICATION_LABELS: Record<string, string> = {
  source_supported: 'Source Verified',
  corroborated: 'Corroborated',
  user_confirmed: 'User Confirmed',
  self_reported: 'Self-Reported',
  unconfirmed: 'Unconfirmed',
  conflicting: 'Conflict',
  unsupported: 'Unsupported',
};

interface VaultBrowserProps {
  vault: CareerVault | null;
}

export const VaultBrowser: React.FC<VaultBrowserProps> = ({ vault }) => {
  const [activeTab, setActiveTab] = useState<VaultTab>('personal');
  const [searchQuery, setSearchQuery] = useState('');

  if (!vault) return null;

  const renderTabContent = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonalInfo(vault.personalInfo);
      case 'education':
        return renderEntityList(vault.education, 'education', renderEducationItem);
      case 'experience':
        return renderEntityList(vault.experience, 'experience', renderExperienceItem);
      case 'projects':
        return renderEntityList(vault.projects, 'projects', renderProjectItem);
      case 'certifications':
        return renderEntityList(vault.certifications, 'certifications', renderCertificationItem);
      case 'skills':
        return renderSkills(vault.skills);
      case 'coding':
        return renderCodingStats(vault.codingStats);
      case 'achievements':
        return renderEntityList(vault.achievements, 'achievements', renderAchievementItem);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-careersync-text">Career Vault</h1>
          <p className="text-careersync-textMuted">Your evidence-backed professional profile</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-careersync-textDim" />
            <input
              type="text"
              placeholder="Search vault..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input-field pl-10 w-64"
            />
          </div>
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 bg-careersync-bg rounded-lg p-1 border border-careersync-border">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-careersync-card text-careersync-text border border-careersync-border shadow-sm'
                : 'text-careersync-textMuted hover:text-careersync-text hover:bg-careersync-borderLight'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            <span className={`px-2 py-0.5 text-xs rounded-full ${
              activeTab === tab.id 
                ? 'bg-careersync-accentLight text-careersync-accent' 
                : 'bg-careersync-borderLight text-careersync-textDim'
            }`}>
              {tab.count(vault)}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card">
        {renderTabContent()}
      </div>
    </div>
  );
};

// ============================================================================
// Render Functions
// ============================================================================

function renderPersonalInfo(info: CareerVault['personalInfo']) {
  const fields = [
    { key: 'fullName', label: 'Full Name', icon: '👤' },
    { key: 'title', label: 'Professional Title', icon: '💼' },
    { key: 'email', label: 'Email', icon: '✉️' },
    { key: 'phone', label: 'Phone', icon: '📞' },
    { key: 'location', label: 'Location', icon: '📍' },
    { key: 'linkedinUrl', label: 'LinkedIn', icon: '🔗' },
    { key: 'githubUrl', label: 'GitHub', icon: '🐙' },
    { key: 'website', label: 'Website', icon: '🌐' },
    { key: 'summary', label: 'Summary', icon: '📝', multiline: true },
  ];

  return (
    <div className="space-y-4 max-w-2xl">
      {fields.map(field => {
        const fact = info[field.key as keyof typeof info] as VerifiedFact<string> | undefined;
        if (!fact) return null;
        return (
          <PersonalInfoField 
            key={field.key}
            label={field.label}
            icon={field.icon}
            fact={fact}
            multiline={field.multiline}
          />
        );
      })}
    </div>
  );
}

function PersonalInfoField({ label, icon, fact, multiline }: { 
  label: string; 
  icon: string; 
  fact: VerifiedFact<string>; 
  multiline?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="p-4 bg-careersync-bg rounded-lg border border-careersync-border">
      <div className="flex items-start gap-4">
        <span className="text-2xl">{icon}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-careersync-textMuted uppercase tracking-wider">{label}</span>
            <VerificationBadge status={fact.verificationStatus} />
            {fact.userApproved && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-green-900/30 text-green-400 border border-green-500">
                Approved
              </span>
            )}
          </div>
          <div className={multiline ? 'whitespace-pre-wrap' : ''}>
            {fact.value || <span className="text-careersync-textDim italic">Not set</span>}
          </div>
        </div>
        <button 
          onClick={() => setExpanded(!expanded)}
          className="p-1 text-careersync-textDim hover:text-careersync-text"
        >
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>
      {expanded && (
        <div className="mt-4 pt-4 border-t border-careersync-border space-y-2">
          <div className="text-xs text-careersync-textDim">
            <span className="font-medium">Status: </span>{VERIFICATION_LABELS[fact.verificationStatus]}
          </div>
          <div className="text-xs text-careersync-textDim">
            <span className="font-medium">Last Synced: </span>{new Date(fact.lastSynced).toLocaleString()}
          </div>
          <div className="text-xs text-careersync-textDim">
            <span className="font-medium">Evidence ({fact.evidence.length}):</span>
            <ul className="ml-4 list-disc space-y-1">
              {fact.evidence.map(e => (
                <li key={e.id} className="text-careersync-textMuted">
                  {e.title} ({e.source}) - {new Date(e.dateDiscovered).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </div>
          {fact.conflicts && fact.conflicts.length > 0 && (
            <div className="text-xs text-careersync-red">
              <span className="font-medium">⚠ Conflicts:</span>
              <ul className="ml-4 list-disc">
                {fact.conflicts.map((c, i) => (
                  <li key={i}>{JSON.stringify(c.value)} (from {c.evidence[0]?.source})</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function VerificationBadge({ status }: { status: string }) {
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full border ${VERIFICATION_COLORS[status] || VERIFICATION_COLORS.unconfirmed}`}>
      {VERIFICATION_LABELS[status] || status}
    </span>
  );
}

function renderEntityList<T extends { id: UUID; evidenceRefs: EvidenceRef[] }>(
  items: T[],
  type: string,
  renderItem: (item: T, index: number) => React.ReactNode
) {
  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="text-center py-12 text-careersync-textMuted">
          <p>No {type} entries yet</p>
          <button className="btn-primary mt-3">Add {type.slice(0, -1)}</button>
        </div>
      ) : (
        items.map((item, idx) => <React.Fragment key={item.id}>{renderItem(item, idx)}</React.Fragment>)
      )}
    </div>
  );
}

function renderEducationItem(item: EducationEntry) {
  return (
    <VaultEntryCard
      title={item.institution.value}
      subtitle={`${item.degree.value}${item.fieldOfStudy?.value ? ` in ${item.fieldOfStudy.value}` : ''}${item.gpa?.value ? ` • ${item.gpa.value}` : ''}`}
      period={item.period.value}
      location={item.location?.value}
      status={item.institution.verificationStatus}
      evidence={item.evidenceRefs}
      details={[
        item.honors?.length && `Honors: ${item.honors.map(h => h.value).join(', ')}`,
        item.coursework?.length && `Coursework: ${item.coursework.map(c => c.value).join(', ')}`,
      ].filter(Boolean) as string[]}
    />
  );
}

function renderExperienceItem(item: ExperienceEntry) {
  return (
    <VaultEntryCard
      title={item.title.value}
      subtitle={item.company.value}
      period={item.period.value}
      location={item.location?.value}
      status={item.company.verificationStatus}
      evidence={item.evidenceRefs}
      details={item.description.map(d => d.value)}
      tags={item.technologies.map(t => t.value)}
      typeLabel={item.type}
    />
  );
}

function renderProjectItem(item: ProjectEntry) {
  return (
    <VaultEntryCard
      title={item.name.value}
      subtitle={item.role.value}
      period={item.period?.value}
      status={item.name.verificationStatus}
      evidence={item.evidenceRefs}
      details={item.description.map(d => d.value)}
      tags={item.technologies.map(t => t.value)}
      links={[
        item.url?.value && { label: 'Repo', url: item.url.value },
        item.homepage?.value && { label: 'Demo', url: item.homepage.value },
      ].filter(Boolean) as { label: string; url: string }[]}
      meta={`Type: ${item.projectType} • Contribution: ${item.individualContribution} • Status: ${item.status}`}
    />
  );
}

function renderCertificationItem(item: CertificationEntry) {
  return (
    <VaultEntryCard
      title={item.name.value}
      subtitle={item.issuer.value}
      period={item.date.value}
      status={item.name.verificationStatus}
      evidence={item.evidenceRefs}
      details={[
        item.credentialId?.value && `Credential ID: ${item.credentialId.value}`,
        item.expirationDate?.value && `Expires: ${item.expirationDate.value}`,
      ].filter(Boolean) as string[]}
      links={item.credentialUrl?.value ? [{ label: 'Verify', url: item.credentialUrl.value }] : []}
      meta={`Category: ${item.category}`}
    />
  );
}

function renderAchievementItem(item: AchievementEntry) {
  return (
    <VaultEntryCard
      title={item.title.value}
      subtitle={item.organization?.value}
      period={item.date.value}
      status={item.title.verificationStatus}
      evidence={item.evidenceRefs}
      details={[item.description.value]}
      meta={`Category: ${item.category}`}
    />
  );
}

function renderSkills(skills: SkillEntry[]) {
  const categories = [
    { key: 'language', label: 'Languages', icon: '💻' },
    { key: 'framework', label: 'Frameworks & Libraries', icon: '⚛️' },
    { key: 'tool', label: 'Tools & Platforms', icon: '🔧' },
    { key: 'database', label: 'Databases', icon: '🗄️' },
    { key: 'cloud', label: 'Cloud & DevOps', icon: '☁️' },
    { key: 'concept', label: 'Core Concepts', icon: '🧠' },
    { key: 'soft-skill', label: 'Soft Skills', icon: '🤝' },
  ];

  return (
    <div className="space-y-6">
      {categories.map(cat => {
        const catSkills = skills.filter(s => s.category === cat.key);
        if (catSkills.length === 0) return null;
        return (
          <div key={cat.key} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-careersync-textMuted uppercase tracking-wider">
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-careersync-borderLight text-careersync-textDim">
                {catSkills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {catSkills.map(skill => (
                <SkillChip key={skill.id} skill={skill} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SkillChip({ skill }: { skill: SkillEntry }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-careersync-bg rounded-full border border-careersync-borderLight text-sm">
      <span className="font-medium">{skill.name.value}</span>
      {skill.proficiency && (
        <span className="px-1.5 py-0.5 text-xs rounded bg-careersync-accentLight text-careersync-accent">
          {skill.proficiency.value}
        </span>
      )}
      <VerificationBadge status={skill.name.verificationStatus} />
    </span>
  );
}

function renderCodingStats(stats: CodingStatsEntry[]) {
  return (
    <div className="space-y-4">
      {stats.map(platform => (
        <div key={platform.id} className="card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-careersync-accentLight text-careersync-accent">
                <Code className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-careersync-text capitalize">{platform.platform}</p>
                <p className="text-xs text-careersync-textDim">@{platform.username.value}</p>
              </div>
            </div>
            <VerificationBadge status={platform.totalSolved.verificationStatus} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <StatBox label="Total" value={platform.totalSolved.value} />
            <StatBox label="Easy" value={platform.easySolved.value} color="text-green-400" />
            <StatBox label="Medium" value={platform.mediumSolved.value} color="text-yellow-400" />
            <StatBox label="Hard" value={platform.hardSolved.value} color="text-red-400" />
            <StatBox label="Rating" value={platform.contestRating?.value || '—'} />
          </div>
          {platform.badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {platform.badges.map((badge, i) => (
                <span key={i} className="px-2 py-1 text-xs bg-careersync-bg rounded border border-careersync-borderLight">
                  {badge.value}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <div className="p-3 bg-careersync-bg rounded-lg border border-careersync-borderLight">
      <p className={`text-xl font-bold ${color || 'text-careersync-text'}`}>{value}</p>
      <p className="text-xs text-careersync-textMuted">{label}</p>
    </div>
  );
}

// ============================================================================
// Vault Entry Card Component
// ============================================================================

interface VaultEntryCardProps {
  title: string;
  subtitle?: string;
  period?: string;
  location?: string;
  status: string;
  evidence: EvidenceRef[];
  details?: string[];
  tags?: string[];
  links?: { label: string; url: string }[];
  meta?: string;
  typeLabel?: string;
}

function VaultEntryCard({ 
  title, subtitle, period, location, status, evidence, details, tags, links, meta, typeLabel 
}: VaultEntryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showEvidencePanel, setShowEvidencePanel] = useState(false);

  return (
    <div className="bg-careersync-bg rounded-lg border border-careersync-border overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h4 className="font-semibold text-careersync-text truncate">{title}</h4>
              <VerificationBadge status={status} />
              {typeLabel && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-careersync-borderLight text-careersync-textMuted">
                  {typeLabel}
                </span>
              )}
            </div>
            {subtitle && <p className="text-careersync-textMuted mt-1">{subtitle}</p>}
            {meta && <p className="text-xs text-careersync-textDim mt-1">{meta}</p>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {links && links.map((link, i) => (
              <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="btn-outline text-xs">
                <ExternalLink className="w-3 h-3 mr-1" />
                {link.label}
              </a>
            ))}
            <button 
              onClick={() => setShowEvidencePanel(!showEvidencePanel)}
              className="btn-outline text-xs flex items-center gap-1"
            >
              <Shield className="w-3 h-3" />
              Evidence ({evidence.length})
            </button>
            <button 
              onClick={() => setExpanded(!expanded)}
              className="p-1 text-careersync-textDim hover:text-careersync-text"
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Inline meta */}
        <div className="flex flex-wrap gap-4 mt-3 text-xs text-careersync-textDim">
          {period && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{period}</span>}
          {location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{location}</span>}
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-careersync-border">
          {tags && tags.length > 0 && (
            <div className="py-3 flex flex-wrap gap-2">
              {tags.map((tag, i) => (
                <span key={i} className="px-2 py-1 text-xs bg-careersync-card rounded border border-careersync-borderLight">
                  {tag}
                </span>
              ))}
            </div>
          )}
          {details && details.length > 0 && (
            <ul className="space-y-1 ml-4 list-disc">
              {details.map((detail, i) => (
                <li key={i} className="text-sm text-careersync-textMuted">{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Evidence Panel */}
      {showEvidencePanel && (
        <div className="px-4 py-3 bg-careersync-card border-t border-careersync-border">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-careersync-text">Source Evidence</span>
            <button onClick={() => setShowEvidencePanel(false)} className="text-careersync-textDim hover:text-careersync-text">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {evidence.map(e => (
              <EvidenceItem key={e.id} evidence={e} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EvidenceItem({ evidence }: { evidence: EvidenceRef }) {
  return (
    <div className="p-3 bg-careersync-bg rounded-lg border border-careersync-borderLight">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-careersync-text truncate">{evidence.title}</p>
          <p className="text-xs text-careersync-textDim">{evidence.source}</p>
          <p className="text-xs text-careersync-textDim">Discovered: {new Date(evidence.dateDiscovered).toLocaleString()}</p>
          {evidence.lastVerified && (
            <p className="text-xs text-careersync-green">Verified: {new Date(evidence.lastVerified).toLocaleString()}</p>
          )}
        </div>
        {evidence.sourceUrl && (
          <a href={evidence.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-outline text-xs">
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
