// ============================================================================
// CareerSync - Main Application Component
// ============================================================================

import { useState, useEffect, useCallback } from 'react';
import { Layout, Sidebar, MainContent } from './components/Layout';
import type { CareerVault, AppView, AIProviderConfig, UUID, Notification } from './types';
import { VaultStorage } from './db/storage';
import { AIProviderManager, AIOperations } from './services/aiProviders';

function App() {
  const [vault, setVault] = useState<CareerVault | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // AI Provider Manager (persisted in localStorage)
  const [aiManager] = useState(() => new AIProviderManager());
  const [aiOperations] = useState(() => new AIOperations(aiManager));

  // Initialize vault from storage
  useEffect(() => {
    const storedVault = VaultStorage.getVault();
    setVault(storedVault);
    
    // Load AI provider configs from localStorage
    const storedAI = localStorage.getItem('careersync_ai_configs_v1');
    if (storedAI) {
      try {
        const configs: AIProviderConfig[] = JSON.parse(storedAI);
        configs.forEach(c => aiManager.addConfig(c));
      } catch (err) {
        console.error('Failed to load AI configs:', err);
      }
    }
  }, [aiManager]);

  // Persist vault changes
  const handleVaultChange = useCallback((newVault: CareerVault) => {
    setVault(newVault);
    VaultStorage.saveVault(newVault);
  }, []);

  // Persist AI configs
  const originalAddConfig = aiManager.addConfig.bind(aiManager);
  aiManager.addConfig = (config: AIProviderConfig) => {
    originalAddConfig(config);
    localStorage.setItem('careersync_ai_configs_v1', JSON.stringify(aiManager.listConfigs()));
  };

  const originalRemoveConfig = aiManager.removeConfig.bind(aiManager);
  aiManager.removeConfig = (id: UUID) => {
    const result = originalRemoveConfig(id);
    localStorage.setItem('careersync_ai_configs_v1', JSON.stringify(aiManager.listConfigs()));
    return result;
  };

  const originalSetDefault = aiManager.setDefault.bind(aiManager);
  aiManager.setDefault = (id: UUID) => {
    originalSetDefault(id);
    localStorage.setItem('careersync_ai_configs_v1', JSON.stringify(aiManager.listConfigs()));
  };

  // Notification helpers
  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <Layout>
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        vault={vault}
      />
      <MainContent
        view={currentView}
        vault={vault}
        onVaultChange={handleVaultChange}
        aiManager={aiManager}
        aiOperations={aiOperations}
        notifications={notifications}
        onNotificationAction={removeNotification}
      />
    </Layout>
  );
}

export default App;
