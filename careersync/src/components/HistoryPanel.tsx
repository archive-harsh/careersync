// ============================================================================
// CareerSync - History Panel
// Resume versions, sync history, and activity log
// ============================================================================

import { useState } from 'react';
import { 
  History,
  FileText,
  Printer,
  FileJson,
  Eye,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
} from 'lucide-react';
import type { CareerVault, ResumeVersion, SyncResult } from '../types';
import { exportResume } from '../services/resumeExport';

interface HistoryPanelProps {
  vault: CareerVault | null;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ vault }) => {
  const [tab, setTab] = useState<'resumes' | 'syncs'>('resumes');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-careersync-text">History</h1>
        <p className="text-careersync-textMuted">Resume versions and synchronization history</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-careersync-bg rounded-lg p-1 border border-careersync-border w-fit">
        <button
          onClick={() => setTab('resumes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
            tab === 'resumes'
              ? 'bg-careersync-card text-careersync-text border border-careersync-border shadow-sm'
              : 'text-careersync-textMuted hover:text-careersync-text'
          }`}
        >
          <FileText className="w-4 h-4" />
          Resume Versions
        </button>
        <button
          onClick={() => setTab('syncs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
            tab === 'syncs'
              ? 'bg-careersync-card text-careersync-text border border-careersync-border shadow-sm'
              : 'text-careersync-textMuted hover:text-careersync-text'
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          Sync History
        </button>
      </div>

      {/* Content */}
      {tab === 'resumes' && (
        <div className="space-y-4">
          {vault?.resumeVersions && vault.resumeVersions.length > 0 ? (
            vault.resumeVersions.map(version => (
              <ResumeVersionCard key={version.id} version={version} />
            ))
          ) : (
            <div className="card text-center py-16">
              <History className="w-16 h-16 mx-auto text-careersync-textDim mb-4" />
              <h3 className="text-lg font-medium text-careersync-text">No resume versions yet</h3>
              <p className="text-careersync-textMuted mt-2">
                Generate a tailored resume from the Resume Generator to see versions here
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'syncs' && (
        <div className="space-y-4">
          {vault?.syncHistory && vault.syncHistory.length > 0 ? (
            vault.syncHistory.map((sync, idx) => (
              <SyncHistoryItem key={idx} sync={sync} />
            ))
          ) : (
            <div className="card text-center py-16">
              <RefreshCw className="w-16 h-16 mx-auto text-careersync-textDim mb-4" />
              <h3 className="text-lg font-medium text-careersync-text">No sync activity yet</h3>
              <p className="text-careersync-textMuted mt-2">
                Run sync from the Connected Sources panel to see history here
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Resume Version Card
// ============================================================================

function ResumeVersionCard({ version }: { version: ResumeVersion }) {
  const [expanded, setExpanded] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  const handleExport = async (format: 'pdf' | 'docx' | 'json') => {
    await exportResume(version.resumeData, {
      format,
      template: 'college',
      includeEvidenceRefs: false,
      pageSize: 'A4',
      margins: { top: 20, bottom: 20, left: 15, right: 15 },
    });
  };

  return (
    <div className="card overflow-hidden">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-careersync-accentLight text-careersync-accent">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-careersync-text">
              {version.companyName || 'Untitled Resume'} — {version.jobTitle || 'Generic'}
            </h3>
            <div className="flex items-center gap-4 text-xs text-careersync-textMuted mt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(version.createdAt).toLocaleString()}
              </span>
              <span>Version {version.id.slice(0, 8)}</span>
              <div className="flex gap-1">
                {version.exportedFormats.map(fmt => (
                  <span key={fmt} className="px-2 py-0.5 rounded bg-careersync-borderLight text-careersync-textDim uppercase text-[10px]">
                    {fmt}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setPreviewing(!previewing)}
            className="btn-outline text-sm"
          >
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </button>
          <button 
            onClick={() => handleExport('pdf')}
            className="btn-primary text-sm"
          >
            <Printer className="w-4 h-4 mr-1" />
            PDF
          </button>
          <button 
            onClick={() => handleExport('docx')}
            className="btn-secondary text-sm"
          >
            <FileText className="w-4 h-4 mr-1" />
            DOCX
          </button>
          <button 
            onClick={() => handleExport('json')}
            className="btn-outline text-sm"
          >
            <FileJson className="w-4 h-4 mr-1" />
            JSON
          </button>
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-1 text-careersync-textDim hover:text-careersync-text"
          >
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-careersync-border pt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-careersync-textMuted">Projects:</span>
              <span className="ml-2 font-medium">{version.resumeData.projects.length}</span>
            </div>
            <div>
              <span className="text-careersync-textMuted">Experience:</span>
              <span className="ml-2 font-medium">{version.resumeData.experience.length}</span>
            </div>
            <div>
              <span className="text-careersync-textMuted">Skills:</span>
              <span className="ml-2 font-medium">
                {version.resumeData.skills.languages.length + 
                 version.resumeData.skills.frameworks.length +
                 version.resumeData.skills.tools.length}
              </span>
            </div>
            <div>
              <span className="text-careersync-textMuted">Generated:</span>
              <span className="ml-2 font-medium">{new Date(version.resumeData.generatedAt).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {previewing && (
        <div className="p-4 bg-white rounded-lg border border-careersync-border max-h-96 overflow-y-auto">
          <div style={{ fontFamily: 'Georgia, serif', fontSize: '9pt', color: '#000' }}>
            <div className="text-center mb-3 border-b-2 border-black pb-2">
              <div className="text-xl font-bold uppercase">{version.resumeData.fullName}</div>
              <div className="text-xs text-gray-600">{version.resumeData.title}</div>
            </div>
            {version.resumeData.summary && (
              <p className="text-xs mb-2">{version.resumeData.summary}</p>
            )}
            <h4 className="font-bold text-xs uppercase tracking-wider border-b border-black pb-0.5 mb-1">EDUCATION</h4>
            {version.resumeData.education.map(e => (
              <div key={e.id} className="text-xs mb-1">
                <strong>{e.institution}</strong> — {e.degree} ({e.period})
              </div>
            ))}
            <h4 className="font-bold text-xs uppercase tracking-wider border-b border-black pb-0.5 mt-2 mb-1">PROJECTS</h4>
            {version.resumeData.projects.map(p => (
              <div key={p.id} className="text-xs mb-1">
                <strong>{p.name}</strong> — {p.description[0]}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Sync History Item
// ============================================================================

function SyncHistoryItem({ sync }: { sync: SyncResult }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${sync.success ? 'bg-careersync-greenLight text-careersync-green' : 'bg-careersync-redLight text-careersync-red'}`}>
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-medium text-careersync-text capitalize">
              {sync.connectorId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </h4>
            <p className="text-xs text-careersync-textMuted">
              {new Date(sync.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-careersync-green">+{sync.itemsNew} new</span>
          <span className="text-careersync-accent">{sync.itemsUpdated} updated</span>
          <span className="text-careersync-red">{sync.itemsFailed} failed</span>
          <span className="text-careersync-textDim">{sync.itemsProcessed} total</span>
        </div>
      </div>
      {sync.errors.length > 0 && (
        <div className="mt-3 pt-3 border-t border-careersync-border">
          <div className="text-xs text-careersync-red font-medium mb-2">Errors:</div>
          <ul className="space-y-1">
            {sync.errors.map((err, i) => (
              <li key={i} className="text-xs text-careersync-textMuted">
                [{err.code}] {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
