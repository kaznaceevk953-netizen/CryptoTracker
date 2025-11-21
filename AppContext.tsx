import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Trade, Strategy, Toast as ToastType, ApiConnection, User } from './types';
import { useAuth } from './AuthContext';
import { saveTrade, deleteTrade, updateTrade } from './services/tradeService';
import { saveStrategy, deleteStrategy } from './services/strategyService';
import { saveApiConnection, deleteApiConnection } from './services/apiService';
import { useLocale } from './LocaleContext';
import { Theme } from './App';
import { isValid, format } from 'date-fns';

const UNIFIED_FETCH_URL = 'https://nayt116.app.n8n.cloud/webhook-test/4dbf8e51-e62b-468d-879b-c18bd4ec6bee';

// FIX: Export interface for use in the hook
export interface AppContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  trades: Trade[];
  setTrades: React.Dispatch<React.SetStateAction<Trade[]>>;
  strategies: Strategy[];
  setStrategies: React.Dispatch<React.SetStateAction<Strategy[]>>;
  apiConnections: ApiConnection[];
  setApiConnections: React.Dispatch<React.SetStateAction<ApiConnection[]>>;
  toasts: ToastType[];
  addToast: (message: string, type: 'success' | 'error') => void;
  removeToast: (id: number) => void;
  isTradeModalOpen: boolean;
  setIsTradeModalOpen: (isOpen: boolean) => void;
  tradeToEdit?: Trade;
  handleSaveTrade: (trade: Trade) => Promise<void>;
  handlePartialTradeUpdate: (trade: Trade) => Promise<void>;
  handleDeleteTrade: (tradeId: string) => Promise<void>;
  handleSaveStrategy: (strategy: Strategy) => Promise<void>;
  handleDeleteStrategy: (strategyId: string) => Promise<void>;
  handleSaveApiConnection: (api: ApiConnection) => Promise<void>;
  handleDeleteApiConnection: (apiId: string) => Promise<void>;
  handleOpenAddModal: () => void;
  handleOpenEditModal: (trade: Trade) => void;
  handleSyncNow: () => void;
  handleSetUserAvatar: (avatar: string) => void;
  tradesLoading: boolean;
  strategiesLoading: boolean;
  apiConnectionsLoading: boolean;
}

// FIX: Export context to be used in hooks/useAppContext.ts
export const AppContext = createContext<AppContextType | undefined>(undefined);

// --- Data Mapping Functions ---

const mapUserFromApi = (user: any): User => {
    const [firstName, ...lastNameParts] = (user.fullName || '').split(' ');
    const lastName = lastNameParts.join(' ');
    return {
        id: user.id,
        firstName: firstName || '',
        lastName: lastName || '',
        username: user.username,
        email: user.email,
        avatar: user.profilePhotoUrl,
        phoneNumber: user.phoneNumber,
        is2FAEnabled: user.twoFaEnabled,
        theme: user.theme,
        language: user.language,
        notifications: user.notifications
    };
};

const mapTradesFromApi = (trades: any[], strategies: Strategy[]): Trade[] => {
    if (!Array.isArray(trades)) return [];
    return trades
        .filter(item => item && typeof item === 'object' && 'id' in item)
        .map(t => {
            const parsedDate = new Date(t.date);
            const formattedDate = isValid(parsedDate) ? format(parsedDate, 'yyyy-MM-dd') : t.date;
            const strategyName = t.strategy;
            const matchingStrategy = strategies.find(s => s.name === strategyName);
            const strategyId = matchingStrategy ? matchingStrategy.id : undefined;

            return {
                ...t,
                strategy: strategyId,
                date: formattedDate,
                pnl: Number(t.pnl) || 0,
                quantity: Number(t.quantity) || 0,
                entryPrice: Number(t.entryPrice) || 0,
                exitPrice: Number(t.exitPrice) || 0,
                fee: Number(t.fee) || 0,
            };
        });
};

const mapStrategiesFromApi = (strategies: any[]): Strategy[] => {
    if (!Array.isArray(strategies)) return [];
    return strategies
      .filter(item => item && typeof item === 'object' && 'id' in item)
      .map(s => ({
        ...s,
        tags: Array.isArray(s.tags) ? s.tags : (s.tags || '').split(',').map((t: string) => t.trim()).filter(Boolean),
        focusCoins: Array.isArray(s.focusCoins) ? s.focusCoins : (s.focusCoins || '').split(',').map((t: string) => t.trim()).filter(Boolean),
      }));
};

const mapApiConnectionsFromApi = (connections: any[]): ApiConnection[] => {
    if (!Array.isArray(connections)) return [];
    return connections
        .filter(item => item && typeof item.id === 'string' && item.id.length > 10)
        .map(data => {
            const stats = {
                tradesImported: Number(data.tradesSynced) || 0,
                created: data.createdAt ? new Date(data.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
            };
            let permissions: ('Read' | 'Trade' | 'Withdraw')[] = ['Read'];
            if (Array.isArray(data.permissions)) {
                permissions = data.permissions.filter((p: any) => ['Read', 'Trade', 'Withdraw'].includes(p));
            }
            const validExchanges: ('Binance' | 'Coinbase' | 'Kraken')[] = ['Binance', 'Coinbase', 'Kraken'];
            const exchange = validExchanges.includes(data.exchange) ? data.exchange : 'Binance';
            return {
                id: data.id,
                exchange: exchange,
                status: data.status === 'Connection Error' || data.status === 'connected' ? 'Connected' : 'Connection Error',
                lastSync: data.lastSync || 'N/A',
                apiKey: data.api_key || '',
                apiSecret: data.api_secret || '',
                passphrase: data.passphrase,
                permissions: permissions,
                stats: stats,
                error: data.errorMessage,
            };
        });
};


export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser, updateUser } = useAuth();
  const { t, setLocale } = useLocale();

  const initialTheme = (): Theme => (localStorage.getItem('theme') as Theme) || 'light';
  const [theme, setTheme] = useState<Theme>(initialTheme);
  
  const [trades, setTrades] = useState<Trade[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [apiConnections, setApiConnections] = useState<ApiConnection[]>([]);
  const [toasts, setToasts] = useState<ToastType[]>([]);
  
  const [tradesLoading, setTradesLoading] = useState(true);
  const [strategiesLoading, setStrategiesLoading] = useState(true);
  const [apiConnectionsLoading, setApiConnectionsLoading] = useState(true);
  
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeToEdit, setTradeToEdit] = useState<Trade | undefined>(undefined);

  const addToast = (message: string, type: 'success' | 'error') => {
    setToasts(prev => [...prev, { id: Date.now(), message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('dark:bg-gray-900', theme === 'dark');
    document.body.classList.toggle('bg-gray-50', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  useEffect(() => {
    if (currentUser) {
      if (currentUser.theme && currentUser.theme !== theme) {
        setTheme(currentUser.theme);
      }
      if (currentUser.language) {
        setLocale(currentUser.language);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const loadData = useCallback(async () => {
    if (!currentUser) {
        setTradesLoading(false);
        setStrategiesLoading(false);
        setApiConnectionsLoading(false);
        setTrades([]);
        setStrategies([]);
        setApiConnections([]);
        return;
    }
    
    setTradesLoading(true);
    setStrategiesLoading(true);
    setApiConnectionsLoading(true);

    try {
        const response = await fetch(UNIFIED_FETCH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: currentUser.id }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        
        const json = await response.json();
        const result = Array.isArray(json) ? json[0] : json;

        if (result.success && result.data) {
            const { user, trades: rawTrades, strategies: rawStrategies, api_connections: rawApis } = result.data;

            const ADMIN_ID = 'b338d1d8-e87b-4225-afc9-eb8de8be9377';
            if (user && currentUser) {
                const mappedUser = mapUserFromApi(user);
                if (currentUser.id === ADMIN_ID) {
                    // For the admin user, only update non-credential fields to prevent login issues.
                    updateUser({
                        ...currentUser, // Preserves original id, names, credentials
                        avatar: mappedUser.avatar,
                        phoneNumber: mappedUser.phoneNumber,
                        theme: mappedUser.theme,
                        language: mappedUser.language,
                        notifications: mappedUser.notifications,
                    });
                } else {
                    // For other users, update everything.
                    updateUser({ ...currentUser, ...mappedUser });
                }
            }
            
            const mappedStrategies = mapStrategiesFromApi(rawStrategies);
            setStrategies(mappedStrategies);
            
            const mappedTrades = mapTradesFromApi(rawTrades, mappedStrategies);
            setTrades(mappedTrades);

            const mappedApis = mapApiConnectionsFromApi(rawApis);
            setApiConnections(mappedApis);

        } else {
            throw new Error(result.message || 'Failed to fetch data');
        }
    } catch (error) {
        console.error("Failed to fetch app data:", error);
        addToast(t('toasts.loadTradesFailed'), 'error'); // Generic error for now
        setTrades([]);
        setStrategies([]);
        setApiConnections([]);
    } finally {
        setTradesLoading(false);
        setStrategiesLoading(false);
        setApiConnectionsLoading(false);
    }
  }, [currentUser, t, updateUser, setLocale]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshApiConnections = async () => {
    if (!currentUser) return;
    setApiConnectionsLoading(true);
    try {
        const response = await fetch(UNIFIED_FETCH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: currentUser.id }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const json = await response.json();
        const result = Array.isArray(json) ? json[0] : json;
        if (result.success && result.data) {
            setApiConnections(mapApiConnectionsFromApi(result.data.api_connections));
        } else {
            throw new Error(result.message || 'Failed to refresh API connections');
        }
    } catch (error: any) {
      console.error("Failed to refresh API connections:", error.message);
      addToast(t('toasts.loadApisFailed'), 'error');
    } finally {
      setApiConnectionsLoading(false);
    }
  };

  const handleSaveTrade = async (trade: Trade) => {
    const isEditing = trades.some(t => t.id === trade.id);
    await saveTrade(trade, isEditing, currentUser!.id, strategies, {
      onSuccess: () => {
        if (isEditing) {
          setTrades(prev => prev.map(t => (t.id === trade.id ? trade : t)));
          addToast(t('toasts.tradeUpdated'), 'success');
        } else {
          setTrades(prev => [trade, ...prev]);
          addToast(t('toasts.tradeAdded'), 'success');
        }
      },
      onError: (err) => {
        console.error(`Failed to ${isEditing ? 'edit' : 'add'} trade:`, err.message);
        const toastMessage = isEditing ? t('toasts.tradeUpdateFailed') : t('toasts.tradeAddFailed');
        addToast(toastMessage, 'error');
      },
    });
  };
  
  const handlePartialTradeUpdate = async (updatedTrade: Trade) => {
    await updateTrade(updatedTrade, currentUser!.id, strategies, {
        onSuccess: () => {
            setTrades(prev => prev.map(t => t.id === updatedTrade.id ? updatedTrade : t));
            addToast(t('toasts.tradeUpdated'), 'success');
        },
        onError: (err) => {
             console.error("Failed to update trade details:", err.message);
             addToast(t('toasts.tradeUpdateFailed'), 'error');
        }
    });
  };

  const handleDeleteTrade = async (tradeId: string) => {
    await deleteTrade(tradeId, currentUser!.id, {
      onSuccess: () => {
        setTrades(prev => prev.filter(t => t.id !== tradeId));
        addToast(t('toasts.tradeDeleted'), 'success');
      },
      onError: (err) => {
        console.error('Failed to delete trade:', err.message);
        addToast(t('toasts.tradeDeleteFailed'), 'error');
      },
    });
  };
  
  const handleSaveStrategy = async (strategy: Strategy) => {
    const isEditing = strategies.some(s => s.id === strategy.id);
    await saveStrategy(strategy, isEditing, currentUser!.id, {
      onSuccess: () => {
        if (isEditing) {
          setStrategies(prev => prev.map(s => (s.id === strategy.id ? strategy : s)));
          addToast(t('toasts.strategyUpdated'), 'success');
        } else {
          setStrategies(prev => [strategy, ...prev]);
          addToast(t('toasts.strategyCreated'), 'success');
        }
      },
      onError: (err) => {
        console.error(`Failed to ${isEditing ? 'edit' : 'add'} strategy:`, err.message);
        const toastMessage = isEditing ? t('toasts.strategyUpdateFailed') : t('toasts.strategyCreateFailed');
        addToast(toastMessage, 'error');
      },
    });
  };

  const handleDeleteStrategy = async (strategyId: string) => {
    await deleteStrategy(strategyId, currentUser!.id, {
      onSuccess: () => {
        setStrategies(prev => prev.filter(s => s.id !== strategyId));
        setTrades(prev => prev.map(t => (t.strategy === strategyId ? { ...t, strategy: undefined } : t)));
        addToast(t('toasts.strategyDeleted'), 'success');
      },
      onError: (err) => {
        console.error('Failed to delete strategy:', err.message);
        addToast(t('toasts.strategyDeleteFailed'), 'error');
      },
    });
  };

  const handleSaveApiConnection = async (api: ApiConnection) => {
    const isEditing = apiConnections.some(a => a.id === api.id);
    await saveApiConnection(api, isEditing, currentUser!.id, {
      onSuccess: () => {
        addToast(isEditing ? t('toasts.apiUpdated') : t('toasts.apiAdded'), 'success');
        refreshApiConnections();
      },
      onError: (err) => {
        console.error(`Failed to ${isEditing ? 'edit' : 'add'} API connection:`, err.message);
        addToast(isEditing ? t('toasts.apiUpdateFailed') : t('toasts.apiAddFailed'), 'error');
      },
    });
  };

  const handleDeleteApiConnection = async (apiId: string) => {
      await deleteApiConnection(apiId, currentUser!.id, {
          onSuccess: () => {
              addToast(t('toasts.apiDeleted'), 'success');
              refreshApiConnections();
          },
          onError: (err) => {
              console.error('Failed to delete API connection:', err.message);
              addToast(t('toasts.apiDeleteFailed'), 'error');
          }
      });
  };

  const handleOpenAddModal = () => {
    setTradeToEdit(undefined);
    setIsTradeModalOpen(true);
  };

  const handleOpenEditModal = (trade: Trade) => {
    setTradeToEdit(trade);
    setIsTradeModalOpen(true);
  };

  const handleSyncNow = () => {
    addToast(t('toasts.syncingTrades'), 'success');
    setTimeout(() => {
      addToast(t('toasts.syncComplete'), 'success');
    }, 3000);
  };

  const handleSetUserAvatar = (avatar: string) => {
    if (currentUser) {
      updateUser({ ...currentUser, avatar });
    }
  };

  const value: AppContextType = {
    theme, setTheme,
    trades, setTrades,
    strategies, setStrategies,
    apiConnections, setApiConnections,
    toasts, addToast, removeToast,
    isTradeModalOpen, setIsTradeModalOpen,
    tradeToEdit,
    handleSaveTrade,
    handlePartialTradeUpdate,
    handleDeleteTrade,
    handleSaveStrategy,
    handleDeleteStrategy,
    handleSaveApiConnection,
    handleDeleteApiConnection,
    handleOpenAddModal,
    handleOpenEditModal,
    handleSyncNow,
    handleSetUserAvatar,
    tradesLoading,
    strategiesLoading,
    apiConnectionsLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};