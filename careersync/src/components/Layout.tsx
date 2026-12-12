// ============================================================================
// CareerSync - Main Layout & Navigation
// ============================================================================

import { 
  LayoutDashboard, 
  Database, 
  Plug, 
  FileText, 
  History, 
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import type { AppView, CareerVault } from '../types';
import { AIProviderManager, AIOperations } from '../services/aiProviders';
import { importResume } from '../services/resumeImport';
import { VaultBrowser } from './VaultBrowser';
import { ConnectorPanel } from './ConnectorPanel';
import { ResumeGenerator } from './ResumeGenerator';
import { HistoryPanel } from './HistoryPanel';
import { SettingsPanel } from './SettingsPanel';
import { DashboardView } from './DashboardView';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-careersync-bg text-careersync-text flex">
      {children}
    </div>
  );
};

// Sidebar Navigation
const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'vault', label: 'Career Vault', icon: Database },
  { id: 'connectors', label: 'Connected Sources', icon: Plug },
  { id: 'resume-generator', label: 'Resume Generator', icon: FileText },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<{
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  vault: CareerVault | null;
}> = ({ currentView, onViewChange, collapsed, onToggleCollapse, vault }) => {
  const connectorStatus = vault?.connectors || [];
  const hasErrors = connectorStatus.some(c => c.syncStatus === 'error');
  const syncingCount = connectorStatus.filter(c => c.syncStatus === 'syncing').length;

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-careersync-card border-r border-careersync-border transition-all duration-300 z-40 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-careersync-border">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-careersync-accent rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-careersync-bg" />
              </div>
              <span className="font-serif font-bold text-lg text-careersync-text">CareerSync</span>
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            className="p-2 rounded hover:bg-careersync-borderLight transition-colors text-careersync-textMuted hover:text-careersync-text"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const isActive = currentView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-careersync-accentLight text-careersync-accent' 
                    : 'text-careersync-textMuted hover:bg-careersync-borderLight hover:text-careersync-text'
                } ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span className="font-medium">{item.label}</span>}
                {item.id === 'connectors' && !collapsed && syncingCount > 0 && (
                  <span className="ml-auto w-2 h-2 bg-careersync-accent rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer - Quick Stats */}
        {!collapsed && vault && (
          <div className="p-4 border-t border-careersync-border space-y-3">
            <div className="text-xs text-careersync-textDim uppercase tracking-wider">VAULT STATS</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-careersync-textMuted">Projects</div>
              <div className="text-careersync-text font-bold text-right">{vault.projects.length}</div>
              <div className="text-careersync-textMuted">Experience</div>
              <div className="text-careersync-text font-bold text-right">{vault.experience.length}</div>
              <div className="text-careersync-textMuted">Skills</div>
              <div className="text-careersync-text font-bold text-right">{vault.skills.length}</div>
              <div className="text-careersync-textMuted">Certifications</div>
              <div className="text-careersync-text font-bold text-right">{vault.certifications.length}</div>
            </div>
            <div className="pt-2 border-t border-careersync-border">
              <div className="flex items-center justify-between text-xs">
                <span className="text-careersync-textMuted">Last Updated</span>
                <span className="text-careersync-text font-mono">
                  {new Date(vault.lastUpdated).toLocaleDateString()}
                </span>
              </div>
              {hasErrors && (
                <div className="mt-2 p-2 bg-careersync-redLight border border-careersync-red rounded text-xs text-careersync-red flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Some connectors have errors
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

// Main Content Area
export const MainContent: React.FC<{
  view: AppView;
  vault: CareerVault | null;
  onVaultChange: (vault: CareerVault) => void;
  aiManager: AIProviderManager;
  aiOperations: AIOperations;
  notifications: any[];
  onNotificationAction: (id: string) => void;
}> = ({ view, vault, onVaultChange, aiManager, aiOperations, notifications, onNotificationAction }) => {
  const handleImport = async (file: File) => {
    if (!vault) return;
    try {
      const result = await importResume(file, vault, (stage, progress) => {
        console.log(`Import ${stage}: ${Math.round(progress * 100)}%`);
      });
      if (result.success && result.conflicts.length === 0) {
        onVaultChange({ ...vault, lastUpdated: new Date().toISOString() });
      }
      // Handle conflicts via UI
    } catch (err) {
      console.error('Import failed:', err);
    }
  };

  // Render view
  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <DashboardView vault={vault} onImport={handleImport} />;
      case 'vault':
        return <VaultBrowser vault={vault} />;
      case 'connectors':
        return <ConnectorPanel vault={vault} onVaultChange={onVaultChange} />;
      case 'resume-generator':
        return <ResumeGenerator 
          vault={vault} 
          aiOperations={aiOperations}
        />;
      case 'history':
        return <HistoryPanel vault={vault} />;
      case 'settings':
        return <SettingsPanel 
          vault={vault} 
          aiManager={aiManager}
        />;
      default:
        return <DashboardView vault={vault} onImport={handleImport} />;
    }
  };

  return (
    <main className={`flex-1 transition-all duration-300 ${vault ? 'ml-64' : 'ml-16'}`}>
      <div className="p-6 md:p-8 lg:p-10 max-w-6xl mx-auto">
        {renderView()}
      </div>
      
      {/* Notifications Toast */}
      <div className="fixed bottom-6 right-6 z-50 space-y-2 pointer-events-none">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className={`pointer-events-auto animate-slide-in p-4 rounded-lg shadow-lg max-w-sm ${
              n.type === 'error' ? 'bg-careersync-redLight border border-careersync-red' :
              n.type === 'warning' ? 'bg-yellow-900/50 border border-yellow-500' :
              n.type === 'success' ? 'bg-careersync-greenLight border border-careersync-green' :
              'bg-careersync-card border border-careersync-border'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="font-semibold text-careersync-text">{n.title}</div>
                <div className="text-sm text-careersync-textMuted mt-1">{n.message}</div>
                {n.action && (
                  <button 
                    onClick={() => { n.action.handler(); onNotificationAction(n.id); }}
                    className="mt-2 text-xs font-bold text-careersync-accent hover:underline"
                  >
                    {n.action.label}
                  </button>
                )}
              </div>
              <button 
                onClick={() => onNotificationAction(n.id)}
                className="text-careersync-textDim hover:text-careersync-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};