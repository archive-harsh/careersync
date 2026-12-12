// ============================================================================
// CareerSync - Resume Generator
// JD analysis → requirement matching → tailored resume generation
// ============================================================================

import { useState, Fragment } from 'react';
import { 
  Target,
  FileText,
  Loader2,
  CheckCircle,
  XCircle,
  Printer,
  FileJson,
  RefreshCw,
  Sparkles,
  Eye,
  BarChart2,
  TrendingUp,
  Minus,
} from 'lucide-react';
import type { CareerVault, JDAnalysis, JDMatches, ResumeData, ResumeTailoringOptions, ExportOptions } from '../types';
import { AIOperations } from '../services/aiProviders';
import { exportResume } from '../services/resumeExport';

interface ResumeGeneratorProps {
  vault: CareerVault | null;
  aiOperations: AIOperations;
  exportLoading?: ExportOptions['format'] | null;
}

type GeneratorStep = 'jd' | 'matching' | 'review' | 'export';

export const ResumeGenerator: React.FC<ResumeGeneratorProps> = ({
  vault,
  aiOperations,
  exportLoading,
}) => {
  const [step, setStep] = useState<GeneratorStep>('jd');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jdText, setJdText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [matching, setMatching] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [jdAnalysis, setJdAnalysis] = useState<JDAnalysis | null>(null);
  const [matches, setMatches] = useState<JDMatches | null>(null);
  const [generatedResume, setGeneratedResume] = useState<ResumeData | null>(null);

  const [showPreview, setShowPreview] = useState(false);

  const handleAnalyzeJD = async () => {
    if (!vault || !jdText.trim()) return;
    setAnalyzing(true);
    try {
      const analysis = await aiOperations.analyzeJobDescription(jdText, companyName, jobTitle);
      setJdAnalysis(analysis);
      setStep('matching');
    } catch (err: any) {
      alert(`JD Analysis failed: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleMatch = async () => {
    if (!vault || !jdAnalysis) return;
    setMatching(true);
    try {
      const result = await aiOperations.matchRequirementsToVault(jdAnalysis, vault);
      setMatches(result);
      setStep('review');
    } catch (err: any) {
      alert(`Matching failed: ${err.message}`);
    } finally {
      setMatching(false);
    }
  };

  const handleGenerate = async () => {
    if (!vault || !jdAnalysis || !matches) return;
    setGenerating(true);
    try {
      const options: ResumeTailoringOptions = {
        jdAnalysisId: jdAnalysis.id,
        companyName,
        jobTitle,
        targetRole: jobTitle,
        maxPages: 1,
        template: 'college',
        sectionOrder: ['personal', 'education', 'certifications', 'skills', 'projects', 'experience', 'achievements'],
        emphasizeKeywords: true,
      };
      const resume = await aiOperations.generateTailoredResume(vault, matches, options);
      setGeneratedResume(resume);
      setStep('export');
      setShowPreview(true);
    } catch (err: any) {
      alert(`Generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleExportFormat = async (format: ExportOptions['format']) => {
    if (!generatedResume) return;
    await exportResume(generatedResume, {
      format,
      template: 'college',
      includeEvidenceRefs: false,
      pageSize: 'A4',
      margins: { top: 20, bottom: 20, left: 15, right: 15 },
    });
  };

  const handleReset = () => {
    setStep('jd');
    setCompanyName('');
    setJobTitle('');
    setJdText('');
    setJdAnalysis(null);
    setMatches(null);
    setGeneratedResume(null);
    setShowPreview(false);
  };

  const matchTypeConfig = (type: string) => {
    switch (type) {
      case 'strong': return { icon: CheckCircle, color: 'text-careersync-green', bg: 'bg-careersync-greenLight', label: 'Strong Match' };
      case 'partial': return { icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-900/20', label: 'Partial Match' };
      case 'missing': return { icon: XCircle, color: 'text-careersync-red', bg: 'bg-careersync-redLight', label: 'Missing' };
      default: return { icon: Minus, color: 'text-careersync-textDim', bg: 'bg-careersync-bg', label: 'Unsupported' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-careersync-text">Resume Generator</h1>
          <p className="text-careersync-textMuted">
            Analyze a job description and generate a tailored, evidence-backed resume
          </p>
        </div>
        {(jdAnalysis || matches || generatedResume) && (
          <button onClick={handleReset} className="btn-outline text-sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Start New
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-1">
        {(['jd', 'matching', 'review', 'export'] as GeneratorStep[]).map((s, idx) => (
          <Fragment key={s}>
            <StepIndicator
              step={s}
              current={step}
              label={
                s === 'jd' ? '1. Job Description' :
                s === 'matching' ? '2. Requirement Match' :
                s === 'review' ? '3. Review & Generate' :
                '4. Export'
              }
            />
            {idx < 3 && <div className="flex-1 h-px bg-careersync-border" />}
          </Fragment>
        ))}
      </div>

      {/* Step 1: JD Input */}
      {step === 'jd' && (
        <div className="card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-careersync-textMuted block mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                placeholder="e.g., TechCorp"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-careersync-textMuted block mb-2">
                Job Title *
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                placeholder="e.g., Frontend Developer Intern"
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-careersync-textMuted block mb-2">
              Job Description *
            </label>
            <textarea
              value={jdText}
              onChange={e => setJdText(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={10}
              className="input-field resize-none font-mono text-xs"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button 
              onClick={handleAnalyzeJD}
              disabled={analyzing || !jdText.trim() || !companyName.trim() || !jobTitle.trim()}
              className="btn-primary flex items-center gap-2"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
              {analyzing ? 'Analyzing...' : 'Analyze JD'}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: JD Analysis + Matching */}
      {step === 'matching' && jdAnalysis && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="section-header mb-4">Extracted Requirements</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {jdAnalysis.requirements.map(req => (
                <div key={req.id} className="p-3 bg-careersync-bg rounded-lg border border-careersync-border">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-careersync-text flex-1">{req.text}</p>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                      req.priority === 'critical' ? 'bg-careersync-redLight text-careersync-red' :
                      req.priority === 'high' ? 'bg-yellow-900/20 text-yellow-400' :
                      'bg-careersync-borderLight text-careersync-textMuted'
                    }`}>
                      {req.priority}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <span className="px-2 py-0.5 text-xs rounded bg-careersync-borderLight text-careersync-textDim">
                      {req.category}
                    </span>
                    {req.keywords.slice(0, 3).map(k => (
                      <span key={k} className="px-2 py-0.5 text-xs rounded bg-careersync-accentLight text-careersync-accent">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-careersync-border flex justify-between items-center">
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-careersync-textMuted">Mandatory: </span>
                  <span className="font-medium text-careersync-text">{jdAnalysis.skills.mandatory.length}</span>
                </div>
                <div>
                  <span className="text-careersync-textMuted">Preferred: </span>
                  <span className="font-medium text-careersync-text">{jdAnalysis.skills.preferred.length}</span>
                </div>
                <div>
                  <span className="text-careersync-textMuted">Technologies: </span>
                  <span className="font-medium text-careersync-text">{jdAnalysis.skills.technologies.length}</span>
                </div>
              </div>
              <button 
                onClick={handleMatch}
                disabled={matching}
                className="btn-primary flex items-center gap-2"
              >
                {matching ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart2 className="w-4 h-4" />}
                {matching ? 'Matching...' : 'Match Requirements'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Match Review + Generate */}
      {step === 'review' && matches && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-header">Requirement Match Results</h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-careersync-green" />
                  <span className="text-careersync-text">{matches.summary.strongMatches} Strong</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-yellow-400" />
                  <span className="text-careersync-text">{matches.summary.partialMatches} Partial</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-careersync-red" />
                  <span className="text-careersync-text">{matches.summary.missingRequirements} Missing</span>
                </div>
              </div>
            </div>

            {/* Overall Score */}
            <div className="p-4 bg-careersync-bg rounded-lg border border-careersync-border mb-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-careersync-text">Overall Match Score</span>
                <span className={`text-2xl font-bold ${
                  matches.summary.overallMatchScore >= 75 ? 'text-careersync-green' :
                  matches.summary.overallMatchScore >= 50 ? 'text-yellow-400' :
                  'text-careersync-red'
                }`}>
                  {matches.summary.overallMatchScore}%
                </span>
              </div>
              <div className="mt-2 h-2 bg-careersync-border rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${
                    matches.summary.overallMatchScore >= 75 ? 'bg-careersync-green' :
                    matches.summary.overallMatchScore >= 50 ? 'bg-yellow-500' :
                    'bg-careersync-red'
                  }`}
                  style={{ width: `${matches.summary.overallMatchScore}%` }}
                />
              </div>
            </div>

            {/* Individual Matches */}
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {matches.matches.map(m => {
                const config = matchTypeConfig(m.matchType);
                const Icon = config.icon;
                return (
                  <div 
                    key={m.requirementId}
                    className={`p-3 rounded-lg border ${
                      m.matchType === 'strong' ? 'border-careersync-green/30 bg-careersync-greenLight/50' :
                      m.matchType === 'partial' ? 'border-yellow-500/30 bg-yellow-900/10' :
                      m.matchType === 'missing' ? 'border-careersync-red/30 bg-careersync-redLight/50' :
                      'border-careersync-border bg-careersync-bg'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${config.color}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-bold uppercase tracking-wider ${config.color}`}>
                            {config.label}
                          </span>
                          <span className="text-xs text-careersync-textDim">
                            Confidence: {Math.round(m.confidence * 100)}%
                          </span>
                        </div>
                        <p className="text-sm text-careersync-text mt-1">{m.requirement.text}</p>
                        <p className="text-xs text-careersync-textMuted mt-1">{m.explanation}</p>
                        {(m.relevantProjects.length > 0 || m.relevantSkills.length > 0) && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {m.relevantProjects.map((p, i) => (
                              <span key={i} className="px-2 py-0.5 text-xs rounded bg-purple-900/30 text-purple-400">
                                {p.name.value}
                              </span>
                            ))}
                            {m.relevantSkills.slice(0, 3).map((s, i) => (
                              <span key={i} className="px-2 py-0.5 text-xs rounded bg-blue-900/30 text-blue-400">
                                {s.name.value}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-careersync-border flex justify-end">
              <button 
                onClick={handleGenerate}
                disabled={generating}
                className="btn-primary flex items-center gap-2"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {generating ? 'Generating...' : 'Generate Tailored Resume'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Export */}
      {step === 'export' && generatedResume && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-header">Generated Resume</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowPreview(!showPreview)}
                  className={`btn-outline text-sm ${showPreview ? 'bg-careersync-accentLight text-careersync-accent' : ''}`}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <button 
                onClick={() => handleExportFormat('pdf')}
                disabled={exportLoading === 'pdf'}
                className="btn-primary flex items-center justify-center gap-2 p-4"
              >
                {exportLoading === 'pdf' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Printer className="w-5 h-5" />}
                <div className="text-left">
                  <div className="font-bold">PDF (A4)</div>
                  <div className="text-xs opacity-80">One-page, college-compliant</div>
                </div>
              </button>
              <button 
                onClick={() => handleExportFormat('docx')}
                disabled={exportLoading === 'docx'}
                className="btn-secondary flex items-center justify-center gap-2 p-4"
              >
                {exportLoading === 'docx' ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                <div className="text-left">
                  <div className="font-bold">DOCX</div>
                  <div className="text-xs opacity-80">Editable Word document</div>
                </div>
              </button>
              <button 
                onClick={() => handleExportFormat('json')}
                disabled={exportLoading === 'json'}
                className="btn-outline flex items-center justify-center gap-2 p-4 !border-2 !border-careersync-borderLight"
              >
                {exportLoading === 'json' ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileJson className="w-5 h-5" />}
                <div className="text-left">
                  <div className="font-bold">JSON</div>
                  <div className="text-xs opacity-80">JSON Resume format</div>
                </div>
              </button>
            </div>

            {/* Resume Content Preview */}
            {showPreview && (
              <div className="p-4 bg-white rounded-lg border border-careersync-border max-h-96 overflow-y-auto">
                <ResumePreview resume={generatedResume} />
              </div>
            )}

            {/* Metadata */}
            <div className="mt-4 pt-4 border-t border-careersync-border flex flex-wrap gap-6 text-xs text-careersync-textMuted">
              <div>
                <span className="font-medium">Target:</span> {generatedResume.tailoredFor?.companyName} — {generatedResume.tailoredFor?.jobTitle}
              </div>
              <div>
                <span className="font-medium">Generated:</span> {new Date(generatedResume.generatedAt).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Version:</span> {generatedResume.version}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Sub-components
// ============================================================================

function StepIndicator({ step, current, label }: { step: string; current: string; label: string }) {
  const order = ['jd', 'matching', 'review', 'export'];
  const isActive = step === current;
  const isComplete = order.indexOf(current) > order.indexOf(step);

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
      isActive ? 'bg-careersync-accentLight text-careersync-accent border border-careersync-accent' :
      isComplete ? 'text-careersync-green' :
      'text-careersync-textDim'
    }`}>
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
        isActive ? 'bg-careersync-accent text-white' :
        isComplete ? 'bg-careersync-green text-white' :
        'bg-careersync-borderLight text-careersync-textDim'
      }`}>
        {isComplete ? '✓' : order.indexOf(step) + 1}
      </span>
      <span className="hidden sm:inline">{label}</span>
    </div>
  );
}

function ResumePreview({ resume }: { resume: ResumeData }) {
  return (
    <div className="text-black" style={{ fontFamily: 'Georgia, serif', fontSize: '10pt' }}>
      <div className="text-center mb-4 border-b-2 border-black pb-2">
        <div className="text-2xl font-bold uppercase tracking-wide">{resume.fullName}</div>
        <div className="text-sm text-gray-700">{resume.title}</div>
        <div className="text-xs font-mono text-gray-600 mt-1">
          {resume.email}{resume.phone ? ` • ${resume.phone}` : ''}{resume.location ? ` • ${resume.location}` : ''}
          {resume.githubUrl ? ` • GitHub` : ''}
        </div>
      </div>

      {resume.summary && (
        <div className="mb-3">
          <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">PROFESSIONAL SUMMARY</h4>
          <p className="text-justify">{resume.summary}</p>
        </div>
      )}

      <div className="mb-3">
        <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">EDUCATION</h4>
        {resume.education.map(edu => (
          <div key={edu.id} className="mb-2">
            <div className="flex justify-between">
              <span className="font-bold">{edu.institution}</span>
              <span className="text-xs font-mono">{edu.period}</span>
            </div>
            <div className="text-sm">{edu.degree}{edu.gpa ? ` • ${edu.gpa}` : ''}</div>
          </div>
        ))}
      </div>

      {resume.certifications.length > 0 && (
        <div className="mb-3">
          <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">CERTIFICATIONS</h4>
          {resume.certifications.map(cert => (
            <div key={cert.id} className="flex justify-between mb-1">
              <span>{cert.name} — {cert.issuer}</span>
              <span className="text-xs font-mono">{cert.date}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mb-3">
        <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">TECHNICAL SKILLS</h4>
        {resume.skills.languages.length > 0 && (
          <div className="mb-1"><strong>Languages:</strong> {resume.skills.languages.join(', ')}</div>
        )}
        {resume.skills.frameworks.length > 0 && (
          <div className="mb-1"><strong>Frameworks:</strong> {resume.skills.frameworks.join(', ')}</div>
        )}
        {resume.skills.tools.length > 0 && (
          <div className="mb-1"><strong>Tools:</strong> {resume.skills.tools.join(', ')}</div>
        )}
        {resume.skills.concepts && resume.skills.concepts.length > 0 && (
          <div className="mb-1"><strong>Concepts:</strong> {resume.skills.concepts.join(', ')}</div>
        )}
      </div>

      <div className="mb-3">
        <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">PROJECTS</h4>
        {resume.projects.map(proj => (
          <div key={proj.id} className="mb-2">
            <div className="flex justify-between">
              <span className="font-bold">{proj.name}</span>
              {proj.url && <span className="text-xs font-mono">GitHub</span>}
            </div>
            <div className="text-sm text-gray-700">{proj.technologies.join(', ')}</div>
            <ul className="ml-4 list-disc">
              {proj.description.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mb-3">
        <h4 className="font-bold uppercase text-sm tracking-wider border-b border-black pb-1 mb-2">EXPERIENCE</h4>
        {resume.experience.map(exp => (
          <div key={exp.id} className="mb-2">
            <div className="flex justify-between">
              <span className="font-bold">{exp.title} — {exp.company}</span>
              <span className="text-xs font-mono">{exp.period}</span>
            </div>
            <ul className="ml-4 list-disc">
              {exp.description.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
