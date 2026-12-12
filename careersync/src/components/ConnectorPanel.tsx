// ============================================================================
// CareerSync - Connected Sources Panel
// Manage all platform connectors: GitHub, LinkedIn, Coding Platforms, etc.
// ============================================================================

import { useState, useEffect } from 'react';
import { 
  GitBranch, 
  Link2, 
  Code, 
  Mail, 
  FolderOpen, 
  FileText,
  Loader2,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  Trash2,
  Eye,
  ExternalLink,
  WifiOff,
  X,
  Settings,
  Edit,
} from 'lucide-react';
import type { CareerVault, ConnectorConfig, ConnectorType, UUID } from '../types';
import { CONNECTOR_LABELS, CONNECTOR_DESCRIPTIONS, CONNECTOR_COLORS } from '../utils/constants';
import { generateId } from '../types';

interface ConnectorPanelProps {
  vault: CareerVault | null;
  onVaultChange: (vault: CareerVault) => void;
}

const CONNECTOR_TYPES: { type: ConnectorType; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'github', icon: GitBranch },
  { type: 'linkedin', icon: Link2 },
  { type: 'leetcode', icon: Code },
  { type: 'codeforces', icon: Code },
  { type: 'codechef', icon: Code },
  { type: 'geeksforgeeks', icon: Code },
  { type: 'hackerrank', icon: Code },
  { type: 'gmail', icon: Mail },
  { type: 'local_folder', icon: FolderOpen },
  { type: 'file_upload', icon: FileText },
];

export const ConnectorPanel: React.FC<ConnectorPanelProps> = ({ vault, onVaultChange }) => {
  const [connectors, setConnectors] = useState<ConnectorConfig[]>(vault?.connectors || []);
  const [expandedId, setExpandedId] = useState<UUID | null>(null);
  const [addingType, setAddingType] = useState<ConnectorType | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [testing, setTesting] = useState<UUID | null>(null);

  // Sync with vault changes
  useEffect(() => {
    if (vault?.connectors) {
      setConnectors(vault.connectors);
    }
  }, [vault]);

  const updateVault = (newConnectors: ConnectorConfig[]) => {
    setConnectors(newConnectors);
    if (vault) {
      onVaultChange({ ...vault, connectors: newConnectors });
    }
  };

  const handleAddConnector = (type: ConnectorType) => {
    setAddingType(type);
    setFormData(getDefaultFormData(type));
  };

  const getDefaultFormData = (type: ConnectorType): Record<string, string> => {
    switch (type) {
      case 'github':
        return { token: '', includePrivate: 'true' };
      case 'linkedin':
        return { archivePath: '' };
      case 'leetcode':
        return { username: '', csrfToken: '', sessionCookie: '' };
      case 'codeforces':
        return { username: '', apiKey: '', apiSecret: '' };
      case 'codechef':
        return { username: '', apiKey: '', apiSecret: '' };
      case 'geeksforgeeks':
        return { username: '', sessionCookie: '' };
      case 'hackerrank':
        return { username: '', apiKey: '' };
      case 'gmail':
        return { email: '', accessToken: '' };
      case 'local_folder':
        return { path: '', recursive: 'true' };
      case 'file_upload':
        return {};
      default:
        return {};
    }
  };

  const handleSaveConnector = (type: ConnectorType, editingId?: UUID) => {
    const newConnector: ConnectorConfig = {
      id: editingId || generateId(),
      type,
      name: CONNECTOR_LABELS[type],
      enabled: true,
      credentials: { ...formData },
      syncStatus: 'idle',
      itemsSynced: 0,
      itemsNew: 0,
      itemsUpdated: 0,
      itemsFailed: 0,
    };

    if (editingId) {
      updateVault(connectors.map(c => c.id === editingId ? { ...c, ...newConnector, id: editingId } : c));
    } else {
      updateVault([...connectors, newConnector]);
    }
    setAddingType(null);
    setFormData({});
  };

  const handleDeleteConnector = (id: UUID) => {
    if (confirm('Delete this connector and all its sync history?')) {
      updateVault(connectors.filter(c => c.id !== id));
    }
  };

  const handleTestConnection = async (id: UUID) => {
    setTesting(id);
    // Simulate test - in production would call actual API
    await new Promise(r => setTimeout(r, 1500));
    setTesting(null);
    updateVault(connectors.map(c => 
      c.id === id ? { ...c, syncStatus: 'success', lastSuccessfulSync: new Date().toISOString() } : c
    ));
  };

  const handleSync = async (id: UUID) => {
    updateVault(connectors.map(c => c.id === id ? { ...c, syncStatus: 'syncing' } : c));
    // Simulate sync
    await new Promise(r => setTimeout(r, 2000));
    const newItems = Math.floor(Math.random() * 10) + 1;
    updateVault(connectors.map(c => 
      c.id === id 
        ? { 
            ...c, 
            syncStatus: 'success', 
            lastSuccessfulSync: new Date().toISOString(),
            itemsSynced: c.itemsSynced + newItems,
            itemsNew: newItems,
          } 
        : c
    ));
  };

  const handleToggleEnabled = (id: UUID) => {
    updateVault(connectors.map(c => c.id === id ? { ...c, enabled: !c.enabled } : c));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-careersync-text">Connected Sources</h1>
          <p className="text-careersync-textMuted">Manage data synchronization from all your professional platforms</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setAddingType('github')}>
          <Plus className="w-4 h-4" />
          Add Source
        </button>
      </div>

      {/* Add Connector Modal */}
      {addingType && (
        <ConnectorFormModal
          type={addingType}
          formData={formData}
          onFormChange={setFormData}
          onSave={() => handleSaveConnector(addingType!)}
          onCancel={() => { setAddingType(null); setFormData({}); }}
        />
      )}

      {/* Connector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CONNECTOR_TYPES.map(({ type, icon: Icon }) => {
          const connector = connectors.find(c => c.type === type);
          const isConfigured = !!connector;
          const status = connector?.syncStatus || 'idle';
          
          return (
            <ConnectorCard
              key={type}
              type={type}
              Icon={Icon}
              connector={connector}
              isConfigured={isConfigured}
              onConfigure={() => handleAddConnector(type)}
              onEdit={() => connector && (setAddingType(type), setFormData(connector.credentials || {}))}
              onDelete={() => connector && handleDeleteConnector(connector.id)}
              onTest={() => connector && handleTestConnection(connector.id)}
              onSync={() => connector && handleSync(connector.id)}
              onToggle={() => connector && handleToggleEnabled(connector.id)}
              testing={testing === connector?.id}
              syncing={status === 'syncing'}
              expanded={expandedId === connector?.id}
              onToggleExpand={() => connector && setExpandedId(expandedId === connector.id ? null : connector.id)}
            />
          );
        })}
      </div>

      {/* Global Actions */}
      <div className="card p-4">
        <h3 className="section-header mb-4">Bulk Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button 
            className="btn-secondary"
            onClick={() => connectors.filter(c => c.enabled).forEach(c => handleSync(c.id))}
            disabled={connectors.every(c => !c.enabled || c.syncStatus === 'syncing')}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Sync All Enabled
          </button>
          <button className="btn-outline">
            <ExternalLink className="w-4 h-4 mr-2" />
            Export Connector Configs
          </button>
          <button className="btn-outline">
            <Settings className="w-4 h-4 mr-2" />
            Advanced Settings
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Connector Card Component
// ============================================================================

interface ConnectorCardProps {
  type: ConnectorType;
  Icon: React.ComponentType<{ className?: string }>;
  connector: ConnectorConfig | undefined;
  isConfigured: boolean;
  onConfigure: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onTest: () => void;
  onSync: () => void;
  onToggle: () => void;
  testing: boolean;
  syncing: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
}

function ConnectorCard({ 
  type, Icon, connector, isConfigured,
  onConfigure, onEdit, onDelete, onTest, onSync, onToggle,
  testing, syncing, expanded, onToggleExpand
}: ConnectorCardProps) {
  const color = CONNECTOR_COLORS[type] || 'text-careersync-text';
  const bgColor = CONNECTOR_COLORS[type] ? `${CONNECTOR_COLORS[type].replace('text-', 'bg-').replace('400', '900/20')}` : 'bg-careersync-bg';

  const getStatusConfig = (status: ConnectorConfig['syncStatus']) => {
    switch (status) {
      case 'success': return { color: 'text-careersync-green', bg: 'bg-careersync-greenLight', border: 'border-careersync-green', label: 'Connected', icon: CheckCircle };
      case 'error': return { color: 'text-careersync-red', bg: 'bg-careersync-redLight', border: 'border-careersync-red', label: 'Error', icon: AlertCircle };
      case 'syncing': return { color: 'text-careersync-accent', bg: 'bg-careersync-accentLight', border: 'border-careersync-accent', label: 'Syncing...', icon: Loader2 };
      case 'rate_limited': return { color: 'text-yellow-400', bg: 'bg-yellow-900/20', border: 'border-yellow-500', label: 'Rate Limited', icon: WifiOff };
      default: return { color: 'text-careersync-textDim', bg: 'bg-careersync-bg', border: 'border-careersync-border', label: 'Not Connected', icon: WifiOff };
    }
  };

  const statusConfig = isConfigured ? getStatusConfig(connector!.syncStatus) : getStatusConfig('idle');
  const StatusIcon = statusConfig.icon;

  return (
    <div className={`card relative overflow-hidden transition-all ${expanded ? 'ring-2 ring-careersync-accent/50' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl ${bgColor} ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-careersync-text">{CONNECTOR_LABELS[type]}</h3>
            <p className="text-xs text-careersync-textMuted">{CONNECTOR_DESCRIPTIONS[type]}</p>
          </div>
        </div>
        {!isConfigured && (
          <button onClick={onConfigure} className="btn-primary text-sm px-3 py-1">
            <Plus className="w-3 h-3 mr-1" />
            Connect
          </button>
        )}
      </div>

      {/* Status */}
      {isConfigured && (
        <div className="mb-4 p-3 rounded-lg border transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className={`w-4 h-4 ${statusConfig.color}`} />
              <span className={`font-medium ${statusConfig.color}`}>{statusConfig.label}</span>
              {connector!.errorMessage && (
                <span className="text-xs text-careersync-red">({connector!.errorMessage})</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {connector!.enabled && (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={connector!.enabled} 
                    onChange={onToggle}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-6 bg-careersync-borderLight peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-careersync-accent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-careersync-accent"></div>
                </label>
              )}
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-careersync-textDim">
            <span>Synced: {connector!.itemsSynced}</span>
            <span className="text-careersync-green">New: {connector!.itemsNew}</span>
            <span className="text-careersync-accent">Updated: {connector!.itemsUpdated}</span>
            <span className="text-careersync-red">Failed: {connector!.itemsFailed}</span>
            {connector!.lastSuccessfulSync && (
              <span>Last: {new Date(connector!.lastSuccessfulSync).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      {isConfigured && (
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={onTest}
            disabled={testing || syncing}
            className="btn-outline text-xs flex-1 min-w-[80px]"
          >
            {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
            Test
          </button>
          <button 
            onClick={onSync}
            disabled={syncing || !connector!.enabled}
            className={`btn-secondary text-xs flex-1 min-w-[80px] ${syncing ? 'opacity-50' : ''}`}
          >
            {syncing ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <RefreshCw className="w-3 h-3 mr-1" />}
            Sync
          </button>
          <button onClick={onEdit} className="btn-outline text-xs p-2" title="Edit">
            <Edit className="w-3 h-3" />
          </button>
          <button onClick={onToggleExpand} className="btn-outline text-xs p-2" title={expanded ? 'Collapse' : 'Expand'}>
            <Eye className="w-3 h-3" />
          </button>
          <button onClick={onDelete} className="btn-outline text-xs p-2 text-careersync-red hover:bg-careersync-redLight" title="Delete">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Expanded Details */}
      {expanded && isConfigured && (
        <div className="mt-4 pt-4 border-t border-careersync-border space-y-3">
          <div className="text-xs text-careersync-textDim">
            <span className="font-medium">Connector ID:</span> {connector!.id}
          </div>
          <div className="text-xs text-careersync-textDim">
            <span className="font-medium">Settings:</span>
            <pre className="mt-1 p-2 bg-careersync-bg rounded text-[10px] overflow-auto max-h-32">
              {JSON.stringify({ ...connector!.credentials }, (k, v) => 
                k.includes('token') || k.includes('key') || k.includes('secret') || k.includes('password') 
                  ? '***REDACTED***' 
                  : v, 2)}
            </pre>
          </div>
          {connector!.errorMessage && (
            <div className="p-2 bg-careersync-redLight border border-careersync-red rounded text-xs text-careersync-red">
              <strong>Error:</strong> {connector!.errorMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Connector Form Modal
// ============================================================================

interface ConnectorFormModalProps {
  type: ConnectorType;
  formData: Record<string, string>;
  onFormChange: (data: Record<string, string>) => void;
  onSave: () => void;
  onCancel: () => void;
}

const CONNECTOR_FIELDS: Record<ConnectorType, { key: string; label: string; type: 'text' | 'password' | 'checkbox'; placeholder?: string; required?: boolean }[]> = {
  github: [
    { key: 'token', label: 'Personal Access Token', type: 'password', placeholder: 'ghp_...', required: true },
    { key: 'includePrivate', label: 'Include Private Repos', type: 'checkbox' },
  ],
  linkedin: [
    { key: 'archivePath', label: 'LinkedIn Data Archive Path', type: 'text', placeholder: '/path/to/archive.json', required: true },
  ],
  leetcode: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'csrfToken', label: 'CSRF Token', type: 'password', placeholder: 'From browser cookies' },
    { key: 'sessionCookie', label: 'Session Cookie', type: 'password', placeholder: 'LEETCODE_SESSION=...' },
  ],
  codeforces: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'apiKey', label: 'API Key', type: 'password', required: true },
    { key: 'apiSecret', label: 'API Secret', type: 'password', required: true },
  ],
  codechef: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'apiKey', label: 'API Key', type: 'password', required: true },
    { key: 'apiSecret', label: 'API Secret', type: 'password', required: true },
  ],
  geeksforgeeks: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'sessionCookie', label: 'Session Cookie', type: 'password', placeholder: 'From browser cookies' },
  ],
  hackerrank: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'apiKey', label: 'API Key', type: 'password', required: true },
  ],
  gmail: [
    { key: 'email', label: 'Gmail Address', type: 'text', placeholder: 'you@gmail.com', required: true },
    { key: 'accessToken', label: 'OAuth Access Token', type: 'password', placeholder: 'From OAuth flow', required: true },
  ],
  local_folder: [
    { key: 'path', label: 'Folder Path', type: 'text', placeholder: 'C:\\Users\\Name\\Certificates', required: true },
    { key: 'recursive', label: 'Recursive Scan', type: 'checkbox' },
  ],
  file_upload: [],
};

function ConnectorFormModal({ type, formData, onFormChange, onSave, onCancel }: ConnectorFormModalProps) {
  const fields = CONNECTOR_FIELDS[type] || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-careersync-card border border-careersync-border rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-careersync-border flex items-center justify-between">
          <h3 className="font-semibold text-careersync-text">Configure {CONNECTOR_LABELS[type]}</h3>
          <button onClick={onCancel} className="p-1 text-careersync-textDim hover:text-careersync-text">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-4">
          {fields.length === 0 ? (
            <p className="text-careersync-textMuted text-center py-8">
              No configuration needed. Click Save to add.
            </p>
          ) : (
            fields.map(field => (
              <div key={field.key} className="space-y-1">
                <label className="text-sm font-medium text-careersync-textMuted flex items-center gap-1">
                  {field.label}
                  {field.required && <span className="text-careersync-red">*</span>}
                </label>
                {field.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData[field.key] === 'true'}
                      onChange={e => onFormChange({ ...formData, [field.key]: e.target.checked.toString() })}
                      className="w-4 h-4 rounded border-careersync-borderLight text-careersync-accent focus:ring-careersync-accent"
                    />
                    <span className="text-sm text-careersync-text">Enable</span>
                  </label>
                ) : (
                  <input
                    type={field.type}
                    value={formData[field.key] || ''}
                    onChange={e => onFormChange({ ...formData, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="input-field"
                    required={field.required}
                  />
                )}
              </div>
            ))
          )}
        </div>
        <div className="p-4 border-t border-careersync-border flex justify-end gap-3">
          <button onClick={onCancel} className="btn-outline">Cancel</button>
          <button onClick={onSave} className="btn-primary" disabled={fields.some(f => f.required && !formData[f.key])}>
            Save Connector
          </button>
        </div>
      </div>
    </div>
  );
}
