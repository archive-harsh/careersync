// ============================================================================
// CareerSync - Dashboard View
// ============================================================================

import { useState, useRef } from 'react';
import { 
  Upload, 
  Download, 
  RefreshCw, 
  ExternalLink,
  GitBranch,
  Link2,
  Code,
  FolderOpen,
  Mail,
  CheckCircle,
  AlertCircle,
  Loader2,
  BarChart2,
  Target,
  TrendingUp,
  FileText,
  Plus,
  Plug,
  Clock,
} from 'lucide-react';
import type { CareerVault, ConnectorConfig, ConnectorType } from '../types';
import { CONNECTOR_LABELS } from '../utils/constants';

interface DashboardViewProps {
  vault: CareerVault | null;
  onImport: (file: File) => Promise<void>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ vault, onImport }) => {
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const connectors = vault?.connectors || [];

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) await handleFileSelect(file);
  };

  const handleFileSelect = async (file: File) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/json'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|json)$/i)) {
      alert('Please select a PDF, DOCX, or JSON file');
      return;
    }
    setImporting(true);
    try {
      await onImport(file);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  const connectorTypeIcons: Record<ConnectorType, React.ComponentType<{ className?: string }>> = {
    github: GitBranch,
    linkedin: Link2,
    leetcode: Code,
    codeforces: Code,
    codechef: Code,
    geeksforgeeks: Code,
    hackerrank: Code,
    gmail: Mail,
    local_folder: FolderOpen,
    file_upload: FileText,
  };

  const getStatusColor = (status: ConnectorConfig['syncStatus']) => {
    switch (status) {
      case 'success': return 'text-careersync-green bg-careersync-greenLight border-careersync-green';
      case 'error': return 'text-careersync-red bg-careersync-redLight border-careersync-red';
      case 'syncing': return 'text-careersync-accent bg-careersync-accentLight border-careersync-accent animate-pulse';
      case 'rate_limited': return 'text-yellow-400 bg-yellow-900/20 border-yellow-500';
      default: return 'text-careersync-textDim bg-careersync-bg border-careersync-border';
    }
  };

  const getStatusLabel = (status: ConnectorConfig['syncStatus']) => {
    switch (status) {
      case 'success': return 'Synced';
      case 'error': return 'Error';
      case 'syncing': return 'Syncing...';
      case 'rate_limited': return 'Rate Limited';
      default: return 'Idle';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-careersync-text">Welcome back</h1>
          <p className="text-careersync-textMuted mt-1">
            Your career intelligence dashboard. Sync sources, review your vault, and generate tailored resumes.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Vault
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Resume
          </button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<Target className="w-6 h-6" />} 
          label="Projects" 
          value={vault?.projects.length || 0} 
          trend="+2 this month"
          iconColor="text-careersync-accent"
        />
        <StatCard 
          icon={<GitBranch className="w-6 h-6" />} 
          label="GitHub Repos" 
          value={vault?.connectors.find(c => c.type === 'github')?.itemsSynced || 0}
          trend="3 synced"
          iconColor="text-purple-400"
        />
        <StatCard 
          icon={<Code className="w-6 h-6" />} 
          label="Problems Solved" 
          value={vault?.codingStats.reduce((sum, c) => sum + (c.totalSolved.value || 0), 0) || 0}
          trend="LeetCode + Codeforces"
          iconColor="text-green-400"
        />
        <StatCard 
          icon={<TrendingUp className="w-6 h-6" />} 
          label="Match Score" 
          value="—" 
          trend="Analyze a JD to see"
          iconColor="text-blue-400"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Import & Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Resume Import Dropzone */}
          <div 
            className={`card border-2 dashed transition-colors ${
              dragging ? 'border-careersync-accent bg-careersync-accentLight' : 'border-careersync-borderLight'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleFileDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
            <div className="text-center py-8">
              <Upload className="w-12 h-12 mx-auto text-careersync-textDim mb-4" />
              <h3 className="text-lg font-semibold text-careersync-text mb-2">Import Resume</h3>
              <p className="text-careersync-textMuted text-sm mb-4">
                Drop your resume (PDF, DOCX, JSON) or click to browse
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="btn-outline w-full max-w-xs mx-auto"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Importing...
                  </>
                ) : (
                  'Browse Files'
                )}
              </button>
              <p className="text-xs text-careersync-textDim mt-3">
                Supports: PDF, DOCX, JSON Resume, LinkedIn Archive
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="section-header">Quick Actions</h3>
            <div className="space-y-2">
              <QuickActionButton 
                icon={<BarChart2 className="w-5 h-5" />}
                label="Analyze Job Description"
                description="Paste a JD to see requirement matches"
                primary
              />
              <QuickActionButton 
                icon={<FileText className="w-5 h-5" />}
                label="Generate Tailored Resume"
                description="Create A4 PDF for specific role"
              />
              <QuickActionButton 
                icon={<RefreshCw className="w-5 h-5" />}
                label="Sync All Sources"
                description="Pull latest data from connected platforms"
              />
              <QuickActionButton 
                icon={<ExternalLink className="w-5 h-5" />}
                label="Export Vault Backup"
                description="Download complete career data as JSON"
              />
            </div>
          </div>
        </div>

        {/* Right Column - Connector Status & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Connected Sources Status */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-header">Connected Sources</h3>
              <button className="btn-outline text-sm">Manage All</button>
            </div>
            <div className="space-y-3">
              {connectors.length === 0 ? (
                <div className="text-center py-8 text-careersync-textMuted">
                  <Plug className="w-12 h-12 mx-auto mb-3 text-careersync-textDim" />
                  <p>No sources connected yet</p>
                  <button className="btn-primary mt-3">Connect First Source</button>
                </div>
              ) : (
                connectors.map(connector => (
                  <ConnectorStatusCard 
                    key={connector.id}
                    connector={connector}
                    Icon={connectorTypeIcons[connector.type]}
                    getStatusColor={getStatusColor}
                    getStatusLabel={getStatusLabel}
                  />
                ))
              )}
            </div>
          </div>

          {/* Recent Activity / Sync History */}
          <div className="card">
            <h3 className="section-header">Recent Activity</h3>
            <div className="space-y-3">
              {vault?.syncHistory && vault.syncHistory.length > 0 ? (
                vault.syncHistory.slice(0, 5).map((sync, idx) => (
                  <ActivityItem key={idx} sync={sync} />
                ))
              ) : (
                <div className="text-center py-8 text-careersync-textMuted">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-careersync-textDim" />
                  <p>No sync activity yet</p>
                  <p className="text-xs">Connect sources and run sync to see history</p>
                </div>
              )}
            </div>
          </div>

          {/* Vault Health */}
          <div className="card">
            <h3 className="section-header">Vault Health</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <HealthMetric 
                label="Evidence Coverage" 
                value="94%" 
                description="Facts with source evidence"
                icon={<CheckCircle className="w-5 h-5 text-careersync-green" />}
              />
              <HealthMetric 
                label="Conflicts" 
                value="0" 
                description="Unresolved data conflicts"
                icon={<AlertCircle className="w-5 h-5 text-careersync-green" />}
              />
              <HealthMetric 
                label="Completeness" 
                value="87%" 
                description="Profile sections populated"
                icon={<Target className="w-5 h-5 text-careersync-accent" />}
              />
              <HealthMetric 
                label="Freshness" 
                value="2 days" 
                description="Since last full sync"
                icon={<RefreshCw className="w-5 h-5 text-careersync-textMuted" />}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-components
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: number | string;
  trend: string;
  iconColor: string;
}> = ({ icon, label, value, trend, iconColor }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-careersync-textMuted uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold text-careersync-text mt-1">{value}</p>
        <p className="text-xs text-careersync-textDim mt-1">{trend}</p>
      </div>
      <div className={`p-3 rounded-xl ${iconColor}`}>{icon}</div>
    </div>
  </div>
);

const QuickActionButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  description: string;
  primary?: boolean;
}> = ({ icon, label, description, primary }) => (
  <button className={`w-full text-left p-4 rounded-lg transition-all flex items-center gap-4 ${
    primary 
      ? 'bg-careersync-accentLight border border-careersync-accent hover:bg-careersync-accent/20' 
      : 'hover:bg-careersync-borderLight border border-transparent'
  }`}>
    <div className="p-2 rounded-lg bg-careersync-bg text-careersync-text">{icon}</div>
    <div className="flex-1">
      <p className="font-medium text-careersync-text">{label}</p>
      <p className="text-xs text-careersync-textDim">{description}</p>
    </div>
  </button>
);

interface ConnectorStatusCardProps {
  connector: ConnectorConfig;
  Icon: React.ComponentType<{ className?: string }>;
  getStatusColor: (status: ConnectorConfig['syncStatus']) => string;
  getStatusLabel: (status: ConnectorConfig['syncStatus']) => string;
}

const ConnectorStatusCard: React.FC<ConnectorStatusCardProps> = ({ 
  connector, Icon, getStatusColor, getStatusLabel 
}) => (
  <div className="flex items-center justify-between p-4 bg-careersync-bg rounded-lg border border-careersync-border">
    <div className="flex items-center gap-4">
      <div className="p-2 rounded-lg bg-careersync-card border border-careersync-border">
        <Icon className="w-5 h-5 text-careersync-text" />
      </div>
      <div>
        <p className="font-medium text-careersync-text">{CONNECTOR_LABELS[connector.type] || connector.name}</p>
        <p className="text-xs text-careersync-textDim">
          {connector.itemsSynced} items • Last sync: {connector.lastSuccessfulSync 
            ? new Date(connector.lastSuccessfulSync).toLocaleDateString() 
            : 'Never'}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(connector.syncStatus)}`}>
        {connector.syncStatus === 'syncing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
        {getStatusLabel(connector.syncStatus)}
      </span>
      {connector.errorMessage && (
        <span className="text-xs text-careersync-red flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Error
        </span>
      )}
    </div>
  </div>
);

interface ActivityItemProps {
  sync: any;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ sync }) => (
  <div className="flex items-center gap-4 p-3 bg-careersync-bg rounded-lg border border-careersync-border">
    <div className="w-2 h-2 rounded-full bg-careersync-accent flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-sm text-careersync-text truncate">{sync.connectorId}</p>
      <p className="text-xs text-careersync-textDim">
        {sync.itemsNew} new, {sync.itemsUpdated} updated, {sync.itemsFailed} failed
      </p>
    </div>
    <span className="text-xs text-careersync-textDim font-mono">
      {new Date(sync.timestamp).toLocaleString()}
    </span>
  </div>
);

const HealthMetric: React.FC<{
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}> = ({ label, value, description, icon }) => (
  <div className="p-4 bg-careersync-bg rounded-lg border border-careersync-border">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-xs text-careersync-textMuted uppercase tracking-wider">{label}</span>
    </div>
    <p className="text-2xl font-bold text-careersync-text">{value}</p>
    <p className="text-xs text-careersync-textDim mt-1">{description}</p>
  </div>
);
