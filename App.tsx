

import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/Dashboard';
import TradesPage from './pages/Trades';
import StatisticsPage from './pages/Statistics';
import StrategyPage from './pages/Strategy';
import APIsPage from './pages/APIs';
import SettingsPage from './pages/Settings';
import AuthPage from './pages/AuthPage';
import { Bars3Icon, PlusIcon, ArrowPathIcon, XMarkIcon } from './constants';
import { useLocale } from './LocaleContext';
import { useAuth } from './AuthContext';
// FIX: Centralize useAppContext hook
import { AppProvider } from './AppContext';
import { useAppContext } from './hooks/useAppContext';
import Toast from './components/Toast';
import TradeModal from './components/TradeModal';

export type Page = 'Dashboard' | 'Trades' | 'Statistics' | 'Strategy' | 'APIs' | 'Settings';
export type Theme = 'light' | 'dark';

const AppContent: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [activePage, setActivePage] = useState<Page>('Dashboard');
  const { t } = useLocale();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);

  const {
    theme,
    setTheme,
    trades,
    strategies,
    apiConnections,
    toasts,
    removeToast,
    isTradeModalOpen,
    setIsTradeModalOpen,
    tradeToEdit,
    handleSaveTrade,
    handlePartialTradeUpdate,
    handleDeleteTrade,
    handleSaveStrategy,
    handleDeleteStrategy,
    handleDeleteApiConnection,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSyncNow,
    handleSetUserAvatar,
    tradesLoading,
    strategiesLoading
  } = useAppContext();
  
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-500"></div>
        </div>
    );
  }

  if (!currentUser) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <DashboardPage setActivePage={setActivePage} />;
      case 'Trades':
        return <TradesPage />;
      case 'Statistics':
        return <StatisticsPage />;
      case 'Strategy':
        return <StrategyPage />;
      case 'APIs':
        return <APIsPage />;
      case 'Settings':
        return <SettingsPage />;
      default:
        return <DashboardPage setActivePage={setActivePage} />;
    }
  };

  return (
    <>
      <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-200">
        <Sidebar 
          activePage={activePage} 
          setActivePage={setActivePage} 
          isOpen={isSidebarOpen} 
          setIsOpen={setIsSidebarOpen}
        />
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 mb-4 -ml-2 text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            aria-label={t('sidebar.open')}
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          {renderPage()}
        </main>
      </div>

      {/* FAB Quick Actions */}
      <div className="fixed bottom-6 right-6 z-40">
            {isFabOpen && (
                <div className="flex flex-col items-end gap-3 mb-3 animate-fade-in-up">
                    <button onClick={() => { handleOpenAddModal(); setIsFabOpen(false); }} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
                        <PlusIcon className="w-5 h-5" /> {t('dashboard.quickActions.addTrade')}
                    </button>
                    <button onClick={() => { handleSyncNow(); setIsFabOpen(false); }} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-md hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
                        <ArrowPathIcon className="w-5 h-5" /> {t('dashboard.quickActions.syncNow')}
                    </button>
                </div>
            )}
            <button
                onClick={() => setIsFabOpen(!isFabOpen)}
                className="w-14 h-14 bg-gradient-to-r from-cyan-400 to-green-400 text-white rounded-full flex items-center justify-center shadow-lg hover:opacity-90 transition-all transform hover:scale-105"
                aria-label={t('common.quickActions')}
            >
                {isFabOpen ? <XMarkIcon className="w-7 h-7" /> : <PlusIcon className="w-7 h-7" />}
            </button>
        </div>

      {/* Toast Container */}
      <div
        aria-live="assertive"
        className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-[60]"
      >
        <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
          {toasts.map(toast => (
            <Toast key={toast.id} toast={toast} onDismiss={removeToast} />
          ))}
        </div>
      </div>
      
      {/* Global Trade Modal */}
      <TradeModal 
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        onSave={handleSaveTrade}
        strategies={strategies}
        tradeToEdit={tradeToEdit}
      />
    </>
  );
};

const App: React.FC = () => (
    <AppProvider>
        <AppContent />
    </AppProvider>
);


export default App;