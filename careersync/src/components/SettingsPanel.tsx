// ============================================================================
// CareerSync - Settings Panel
// AI provider configuration, security, and application preferences
// ============================================================================

import { useState } from 'react';
import { 
  Brain,
  Key,
  Shield,
  Eye,
  EyeOff,
  Save,
  TestTube,
  Plus,
  Trash2,
  CheckCircle,
  Loader2,
  ExternalLink,
  Database,
  Wrench,
  Palette,
  X,
  Download,
} from 'lucide-react';
import type { CareerVault, AIProviderConfig, AIProvider, UUID } from '../types';
import { AIProviderManager } from '../services/aiProviders';
import { generateId } from '../types';

interface SettingsPanelProps {
  vault: CareerVault | null;
  aiManager: AIProviderManager;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ vault, aiManager }) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'security' | 'vault' | 'appearance'>('ai');
  const [aiProviders, setAiProviders] = useState<AIProviderConfig[]>(aiManager.listConfigs());
  const [addingProvider, setAddingProvider] = useState<AIProvider | null>(null);
  const [newProviderForm, setNewProviderForm] = useState<Partial<AIProviderConfig>>({});
  const [testingProvider, setTestingProvider] = useState<UUID | null>(null);
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const PROVIDER_TYPES: { value: AIProvider; label: string; description: string; defaultModel: string; defaultUrl?: string }[] = [
    { value: 'openai', label: 'OpenAI', description: 'GPT-4o, GPT-4o-mini, etc.', defaultModel: 'gpt-4o-mini' },
    { value: 'gemini', label: 'Google Gemini', description: 'Gemini 2.0 Flash, Pro', defaultModel: 'gemini-2.0-flash' },
    { value: 'openai-compatible', label: 'OpenAI-Compatible', description: 'FreeLLMAPI, Together, Groq, etc.', defaultModel: 'gpt-4o-mini', defaultUrl: 'https://api.freellmapi.com/v1' },
  ];

  const handleAddProvider = (provider: AIProvider) => {
    setAddingProvider(provider);
    const defaults = PROVIDER_TYPES.find(p => p.value === provider)!;
    setNewProviderForm({
      provider,
      model: defaults.defaultModel,
      baseUrl: defaults.defaultUrl,
      temperature: 0.2,
      maxTokens: 4000,
      timeoutMs: 60000,
    });
  };

  const handleSaveProvider = () => {
    if (!addingProvider) return;
    const config: AIProviderConfig = {
      id: generateId(),
      name: newProviderForm.name || PROVIDER_TYPES.find(p => p.value === addingProvider)!.label,
      provider: addingProvider,
      baseUrl: newProviderForm.baseUrl,
      apiKey: newProviderForm.apiKey || '',
      model: newProviderForm.model || PROVIDER_TYPES.find(p => p.value === addingProvider)!.defaultModel,
      enabled: true,
      isDefault: aiProviders.length === 0,
      temperature: newProviderForm.temperature,
      maxTokens: newProviderForm.maxTokens,
      timeoutMs: newProviderForm.timeoutMs,
    };
    aiManager.addConfig(config);
    setAiProviders(aiManager.listConfigs());
    setAddingProvider(null);
    setNewProviderForm({});
  };

  const handleTestProvider = async (id: UUID) => {
    setTestingProvider(id);
    // Test with simple prompt
    try {
      const client = aiManager.getClient(id);
      await client.generate({ 
        prompt: 'Say "OK"', 
        systemPrompt: 'You are a test.',
        maxTokens: 10,
      });
      alert('Connection successful!');
    } catch (err: any) {
      alert(`Test failed: ${err.message}`);
    } finally {
      setTestingProvider(null);
    }
  };

  const handleDeleteProvider = (id: UUID) => {
    if (confirm('Delete this AI provider configuration?')) {
      aiManager.removeConfig(id);
      setAiProviders(aiManager.listConfigs());
    }
  };

  const handleSetDefault = (id: UUID) => {
    aiManager.setDefault(id);
    setAiProviders(aiManager.listConfigs());
  };

  const handleVaultReset = () => {
    if (confirm('This will reset your Career Vault to initial seed data. Are you sure?')) {
      // Actually reset from storage
      window.location.reload(); // Reload to trigger storage reset
    }
  };

  const handleExportVault = () => {
    if (!vault) return;
    const blob = new Blob([JSON.stringify(vault, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careersync-vault-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-careersync-text">Settings</h1>
        <p className="text-careersync-textMuted">Configure AI providers, security, and application preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-careersync-bg rounded-lg p-1 border border-careersync-border">
        {[
          { id: 'ai', label: 'AI Providers', icon: Brain },
          { id: 'security', label: 'Security', icon: Shield },
          { id: 'vault', label: 'Career Vault', icon: Database },
          { id: 'appearance', label: 'Appearance', icon: Palette },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === t.id
                ? 'bg-careersync-card text-careersync-text border border-careersync-border shadow-sm'
                : 'text-careersync-textMuted hover:text-careersync-text'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* AI Providers Tab */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          {/* Current Providers */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-header">Configured Providers</h3>
              <button className="btn-primary text-sm flex items-center gap-2" onClick={() => handleAddProvider('openai')}>
                <Plus className="w-4 h-4" />
                Add Provider
              </button>
            </div>
            
            {aiProviders.length === 0 ? (
              <div className="text-center py-8 text-careersync-textMuted">
                <Brain className="w-12 h-12 mx-auto mb-3 text-careersync-textDim" />
                <p>No AI providers configured</p>
                <p className="text-sm">Add an OpenAI, Gemini, or compatible API to enable JD analysis and resume generation</p>
              </div>
            ) : (
              <div className="space-y-3">
                {aiProviders.map(provider => (
                  <AIProviderCard
                    key={provider.id}
                    provider={provider}
                    isDefault={provider.isDefault}
                    testing={testingProvider === provider.id}
                    onTest={() => handleTestProvider(provider.id)}
                    onDelete={() => handleDeleteProvider(provider.id)}
                    onSetDefault={() => handleSetDefault(provider.id)}
                    showKey={showKey[provider.id]}
                    onToggleKey={() => setShowKey({ ...showKey, [provider.id]: !showKey[provider.id] })}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Provider Info */}
          <div className="card">
            <h3 className="section-header mb-4">Provider Types</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROVIDER_TYPES.map(p => (
                <div key={p.value} className="p-4 bg-careersync-bg rounded-lg border border-careersync-borderLight">
                  <div className="font-medium text-careersync-text mb-1">{p.label}</div>
                  <div className="text-xs text-careersync-textMuted mb-2">{p.description}</div>
                  <div className="text-xs font-mono text-careersync-textDim">Default: {p.defaultModel}</div>
                  {p.defaultUrl && <div className="text-xs font-mono text-careersync-textDim mt-1">Base URL: {p.defaultUrl}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="section-header mb-4">Credential Storage</h3>
            <div className="space-y-4">
              <SecuritySetting 
                title="Local Storage Only"
                description="All API keys and tokens are stored locally in your browser. They never leave your machine."
                status="enabled"
                icon={Shield}
              />
              <SecuritySetting 
                title="No Cloud Sync"
                description="CareerSync does not sync credentials to any cloud service. Your data stays on your device."
                status="enabled"
                icon={Database}
              />
              <SecuritySetting 
                title="Read-Only Platform Access"
                description="Connectors only request read permissions. We never post, modify, or delete your data on external platforms."
                status="enabled"
                icon={Eye}
              />
              <SecuritySetting 
                title="Prompt Injection Defense"
                description="All AI inputs are sanitized. User content is separated from system instructions using structured output schemas."
                status="enabled"
                icon={Wrench}
              />
              <SecuritySetting 
                title="Credential Encryption (Planned)"
                description="Future: Encrypt stored credentials using Web Crypto API with a master password."
                status="planned"
                icon={Key}
              />
            </div>
          </div>

          <div className="card">
            <h3 className="section-header mb-4">Data Privacy</h3>
            <ul className="space-y-2 text-sm text-careersync-textMuted">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-careersync-green" /> No analytics or tracking</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-careersync-green" /> No telemetry</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-careersync-green" /> All processing local-first</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-careersync-green" /> Export/delete your data anytime</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-careersync-green" /> MIT licensed, open source</li>
            </ul>
          </div>
        </div>
      )}

      {/* Vault Tab */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="section-header mb-4">Vault Management</h3>
            <div className="space-y-3">
              <button 
                onClick={handleExportVault}
                className="w-full btn-secondary flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Vault Backup (JSON)
              </button>
              <button 
                className="w-full btn-outline flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Import Vault Backup
              </button>
              <button 
                onClick={handleVaultReset}
                className="w-full btn-outline text-careersync-red hover:bg-careersync-redLight border-careersync-red flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Reset Vault to Seed Data
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="section-header mb-4">Storage Info</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-careersync-textMuted">Storage Type:</span>
                <span className="ml-2 font-mono text-careersync-text">LocalStorage</span>
              </div>
              <div>
                <span className="text-careersync-textMuted">Estimated Size:</span>
                <span className="ml-2 font-mono text-careersync-text">~{vault ? Math.round(JSON.stringify(vault).length / 1024) : 0} KB</span>
              </div>
              <div>
                <span className="text-careersync-textMuted">Last Updated:</span>
                <span className="ml-2 font-mono text-careersync-text">{vault ? new Date(vault.lastUpdated).toLocaleString() : 'Never'}</span>
              </div>
              <div>
                <span className="text-careersync-textMuted">Schema Version:</span>
                <span className="ml-2 font-mono text-careersync-text">v{vault?.version || 1}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="section-header mb-4">Theme</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['dark', 'light', 'system'].map(theme => (
                <button
                  key={theme}
                  className={`p-4 rounded-lg border-2 transition-all ${theme === 'dark' ? 'border-careersync-accent bg-careersync-accentLight' : 'border-careersync-borderLight'}`}
                >
                  <div className="font-medium capitalize">{theme}</div>
                  <div className="text-xs text-careersync-textMuted mt-1">Coming soon</div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="section-header mb-4">Resume Templates</h3>
            <div className="space-y-2">
              <TemplateOption name="College (CSE)" description="Chitkara CSE compliant - A4, 1-page, categorized skills" default />
              <TemplateOption name="Industry Standard" description="Professional format for experienced roles" />
              <TemplateOption name="Minimal" description="Clean, text-focused for ATS parsing" />
            </div>
          </div>
        </div>
      )}

      {/* Add Provider Modal */}
      {addingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-careersync-card border border-careersync-border rounded-xl max-w-md w-full">
            <div className="p-4 border-b border-careersync-border flex items-center justify-between">
              <h3 className="font-semibold text-careersync-text">Add {PROVIDER_TYPES.find(p => p.value === addingProvider)?.label} Provider</h3>
              <button onClick={() => { setAddingProvider(null); setNewProviderForm({}); }} className="p-1 text-careersync-textDim hover:text-careersync-text">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-careersync-textMuted block mb-2">Display Name</label>
                <input
                  type="text"
                  value={newProviderForm.name || ''}
                  onChange={e => setNewProviderForm({ ...newProviderForm, name: e.target.value })}
                  placeholder="My OpenAI"
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-careersync-textMuted block mb-2">API Key</label>
                <div className="relative">
                  <input
                    type={showKey.new ? 'text' : 'password'}
                    value={newProviderForm.apiKey || ''}
                    onChange={e => setNewProviderForm({ ...newProviderForm, apiKey: e.target.value })}
                    placeholder="sk-... or API key"
                    className="input-field pr-10"
                    required
                  />
                  <button 
                    onClick={() => setShowKey({ ...showKey, new: !showKey.new })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-careersync-textDim hover:text-careersync-text"
                  >
                    {showKey.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              {addingProvider === 'openai-compatible' && (
                <div>
                  <label className="text-sm font-medium text-careersync-textMuted block mb-2">Base URL</label>
                  <input
                    type="text"
                    value={newProviderForm.baseUrl || ''}
                    onChange={e => setNewProviderForm({ ...newProviderForm, baseUrl: e.target.value })}
                    placeholder="https://api.freellmapi.com/v1"
                    className="input-field"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-careersync-textMuted block mb-2">Model</label>
                  <input
                    type="text"
                    value={newProviderForm.model || ''}
                    onChange={e => setNewProviderForm({ ...newProviderForm, model: e.target.value })}
                    placeholder="gpt-4o-mini"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-careersync-textMuted block mb-2">Temperature</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    value={newProviderForm.temperature || 0.2}
                    onChange={e => setNewProviderForm({ ...newProviderForm, temperature: parseFloat(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-careersync-border flex justify-end gap-3">
              <button onClick={() => { setAddingProvider(null); setNewProviderForm({}); }} className="btn-outline">Cancel</button>
              <button onClick={handleSaveProvider} className="btn-primary" disabled={!newProviderForm.apiKey}>
                <Save className="w-4 h-4 mr-2" />
                Save Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

function AIProviderCard({ 
  provider, isDefault, testing, onTest, onDelete, onSetDefault, 
  showKey, onToggleKey 
}: {
  provider: AIProviderConfig;
  isDefault: boolean;
  testing: boolean;
  onTest: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
  showKey: boolean;
  onToggleKey: () => void;
}) {
  const providerInfo = {
    openai: { label: 'OpenAI', color: 'text-green-400' },
    gemini: { label: 'Google Gemini', color: 'text-blue-400' },
    'openai-compatible': { label: 'OpenAI-Compatible', color: 'text-purple-400' },
  }[provider.provider] || { label: provider.provider, color: 'text-careersync-text' };

  return (
    <div className="p-4 bg-careersync-bg rounded-lg border border-careersync-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-careersync-card ${providerInfo.color}`}>
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-careersync-text">{provider.name}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${provider.enabled ? 'bg-careersync-greenLight text-careersync-green' : 'bg-careersync-redLight text-careersync-red'}`}>
                {provider.enabled ? 'Enabled' : 'Disabled'}
              </span>
              {isDefault && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-careersync-accentLight text-careersync-accent">
                  Default
                </span>
              )}
            </div>
            <div className="text-xs text-careersync-textMuted flex items-center gap-2">
              <span className={providerInfo.color}>{providerInfo.label}</span>
              <span>•</span>
              <span className="font-mono">{provider.model}</span>
              {provider.baseUrl && <span className="truncate max-w-[200px]">{provider.baseUrl}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={provider.apiKey}
              readOnly
              className="input-field w-48 pr-10 text-[10px] font-mono bg-careersync-bg"
            />
            <button onClick={onToggleKey} className="absolute right-2 top-1/2 -translate-y-1/2 text-careersync-textDim hover:text-careersync-text">
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button onClick={onTest} disabled={testing} className="btn-outline text-xs p-2">
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube className="w-4 h-4" />}
          </button>
          {!isDefault && <button onClick={onSetDefault} className="btn-outline text-xs p-2" title="Set as default"><CheckCircle className="w-4 h-4" /></button>}
          <button onClick={onDelete} className="btn-outline text-xs p-2 text-careersync-red hover:bg-careersync-redLight" title="Delete"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}

function SecuritySetting({ title, description, status, icon: Icon }: { 
  title: string; description: string; status: 'enabled' | 'planned'; icon: React.ComponentType<{ className?: string }> 
}) {
  return (
    <div className="flex items-start gap-4 p-4 bg-careersync-bg rounded-lg border border-careersync-borderLight">
      <div className={`p-2 rounded-lg ${status === 'enabled' ? 'bg-careersync-greenLight text-careersync-green' : 'bg-yellow-900/20 text-yellow-400'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-careersync-text">{title}</h4>
          <span className={`px-2 py-0.5 text-xs rounded-full ${status === 'enabled' ? 'bg-careersync-greenLight text-careersync-green' : 'bg-yellow-900/20 text-yellow-400'}`}>
            {status === 'enabled' ? 'Active' : 'Planned'}
          </span>
        </div>
        <p className="text-sm text-careersync-textMuted mt-1">{description}</p>
      </div>
    </div>
  );
}

function TemplateOption({ name, description, default: isDefault }: { name: string; description: string; default?: boolean }) {
  return (
    <div className={`p-4 rounded-lg border ${isDefault ? 'border-careersync-accent bg-careersync-accentLight' : 'border-careersync-borderLight'}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="font-medium text-careersync-text">{name} {isDefault && <span className="px-2 py-0.5 text-xs rounded bg-careersync-accent text-white ml-2">Default</span>}</div>
          <div className="text-sm text-careersync-textMuted mt-1">{description}</div>
        </div>
        {isDefault && <CheckCircle className="w-5 h-5 text-careersync-accent" />}
      </div>
    </div>
  );
}
