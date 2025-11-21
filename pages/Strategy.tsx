



import React, { useState, useMemo, useEffect } from 'react';
import type { Strategy, Trade } from '../types';
import { PlusIcon, SearchIcon, BookIcon, TargetIcon, ArrowUpRightIcon, PencilIcon, CopyIcon, TrashIcon, RiskIcon, FocusIcon, CalendarIcon, StrategyIcon as StrategyPageIcon, ExclamationTriangleIcon, ArrowPathIcon } from '../constants';
import { useLocale } from '../LocaleContext';
// FIX: Centralize useAppContext hook
import { useAppContext } from '../hooks/useAppContext';

// Reusable Confirmation Modal
const ConfirmationModal: React.FC<{ isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: React.ReactNode; }> = ({ isOpen, onClose, onConfirm, title, message }) => {
    const { t } = useLocale();
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog" aria-modal="true">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex items-start">
                        <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 sm:mx-0 sm:h-10 sm:w-10">
                            <ExclamationTriangleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                            <h3 className="text-lg leading-6 font-bold text-gray-900 dark:text-gray-100">
                                {title}
                            </h3>
                            <div className="mt-2">
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    {message}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-2xl">
                    <button type="button" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm" onClick={onConfirm}>
                        {t('strategy.deleteModal.confirm')}
                    </button>
                    <button type="button" className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:w-auto sm:text-sm" onClick={onClose}>
                        {t('common.cancel')}
                    </button>
                </div>
            </div>
        </div>
    );
};

const StrategyModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (strategy: Strategy) => void;
    strategyToEdit?: Strategy;
}> = ({ isOpen, onClose, onSave, strategyToEdit }) => {
    const { t } = useLocale();
    const isEditMode = !!strategyToEdit;
    const initialFormState = {
        name: '', description: '', tags: '', focusCoins: '',
        entryRules: '', exitRules: '', riskManagement: '',
        color: 'from-cyan-400 to-blue-500',
    };
    
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (isEditMode) {
            setFormData({
                ...strategyToEdit,
                tags: strategyToEdit.tags.join(', '),
                focusCoins: strategyToEdit.focusCoins.join(', '),
            });
        } else {
            setFormData(initialFormState);
        }
    }, [strategyToEdit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalStrategy: Strategy = {
            id: isEditMode ? strategyToEdit.id : crypto.randomUUID(),
            name: formData.name,
            description: formData.description,
            tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
            focusCoins: formData.focusCoins.split(',').map(c => c.trim().toUpperCase()).filter(Boolean),
            entryRules: formData.entryRules,
            exitRules: formData.exitRules,
            riskManagement: formData.riskManagement,
            createdDate: isEditMode ? strategyToEdit.createdDate : new Date().toISOString().split('T')[0],
            color: formData.color,
        };
        onSave(finalStrategy);
        onClose();
    };

    const colorOptions = [
        "from-cyan-400 to-blue-500", "from-green-400 to-emerald-500", "from-purple-400 to-pink-500", "from-orange-400 to-yellow-500"
    ];
    
    const isFormValid = formData.name && formData.description;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-3xl" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{isEditMode ? t('strategy.modal.editTitle') : t('strategy.modal.createTitle')}</h2>
                    </div>
                    <div className="p-6 max-h-[70vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-4">
                            <div><label className="block text-sm font-medium">{t('strategy.modal.name')}*</label><input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                            <div><label className="block text-sm font-medium">{t('strategy.modal.description')}*</label><textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="mt-1 w-full form-input" required/></div>
                            <div><label className="block text-sm font-medium">{t('strategy.modal.tags')}</label><input type="text" name="tags" value={formData.tags} onChange={handleChange} className="mt-1 w-full form-input"/></div>
                            <div><label className="block text-sm font-medium">{t('strategy.modal.focusCoins')}</label><input type="text" name="focusCoins" value={formData.focusCoins} onChange={handleChange} className="mt-1 w-full form-input"/></div>
                            <div>
                                <label className="block text-sm font-medium mb-2">{t('strategy.modal.color')}</label>
                                <div className="flex gap-2">
                                    {colorOptions.map(grad => (
                                        <button key={grad} type="button" onClick={() => setFormData(p => ({...p, color: grad}))} className={`w-10 h-10 rounded-full bg-gradient-to-r ${grad} ${formData.color === grad ? 'ring-2 ring-offset-2 dark:ring-offset-gray-800 ring-cyan-500' : ''}`}></button>
                                    ))}
                                </div>
                            </div>
                       </div>
                       <div className="space-y-4">
                             <div><label className="block text-sm font-medium">{t('strategy.modal.entryRules')}</label><textarea name="entryRules" value={formData.entryRules} onChange={handleChange} rows={4} className="mt-1 w-full form-input font-mono text-xs"/></div>
                             <div><label className="block text-sm font-medium">{t('strategy.modal.exitRules')}</label><textarea name="exitRules" value={formData.exitRules} onChange={handleChange} rows={4} className="mt-1 w-full form-input font-mono text-xs"/></div>
                             <div><label className="block text-sm font-medium">{t('strategy.modal.riskManagement')}</label><textarea name="riskManagement" value={formData.riskManagement} onChange={handleChange} rows={4} className="mt-1 w-full form-input font-mono text-xs"/></div>
                       </div>
                    </div>
                     <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 flex justify-end gap-4 rounded-b-2xl">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">{t('common.cancel')}</button>
                        <button type="submit" disabled={!isFormValid} className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50">
                            {isEditMode ? t('common.saveStrategy') : t('strategy.createStrategy')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);

const StrategyCard: React.FC<{ strategy: Strategy, trades: Trade[], onEdit: (strategy: Strategy) => void; onDelete: (strategyId: string) => void; }> = ({ strategy, trades, onEdit, onDelete }) => {
    const { t } = useLocale();
    const performance = useMemo(() => {
        const relatedTrades = trades.filter(t => t.strategy === strategy.id);
        if (relatedTrades.length === 0) return { totalTrades: 0, winRate: 0, avgProfitPercent: 0, totalPnl: 0, lastUsed: t('strategy.card.neverUsed') };

        const wins = relatedTrades.filter(t => t.pnl > 0).length;
        const totalPnl = relatedTrades.reduce((acc, t) => acc + t.pnl, 0);
        
        const totalProfitPercent = relatedTrades.reduce((acc, t) => {
            const entry = t.entryPrice * t.quantity;
            if (entry === 0) return acc;
            return acc + (t.pnl / entry) * 100;
        }, 0);
        
        const lastUsedTrade = relatedTrades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

        return {
            totalTrades: relatedTrades.length,
            winRate: (wins / relatedTrades.length) * 100,
            avgProfitPercent: totalProfitPercent / relatedTrades.length,
            totalPnl,
            lastUsed: lastUsedTrade.date,
        };
    }, [strategy.id, trades, t]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className={`p-6 text-white bg-gradient-to-r ${strategy.color}`}>
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-bold">{strategy.name}</h3>
                        <p className="text-sm text-white/80 mt-1 max-w-lg">{strategy.description}</p>
                        <div className="flex gap-2 mt-3">
                            {strategy.tags.map(tag => (
                                <span key={tag} className="px-2 py-0.5 text-xs bg-white/20 rounded-full">{tag}</span>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => onEdit(strategy)} className="p-2 rounded-lg bg-white/20 hover:bg-white/30"><PencilIcon className="w-5 h-5" /></button>
                        <button onClick={() => onDelete(strategy.id)} className="p-2 rounded-lg bg-white/20 hover:bg-white/30"><TrashIcon className="w-5 h-5" /></button>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200 dark:bg-gray-700">
                <div className="bg-white dark:bg-gray-800 p-4"><p className="text-sm text-gray-500 dark:text-gray-400">{t('strategy.card.totalTrades')}</p><p className="font-bold text-lg dark:text-gray-100">{performance.totalTrades}</p></div>
                <div className="bg-white dark:bg-gray-800 p-4"><p className="text-sm text-gray-500 dark:text-gray-400">{t('strategy.card.winRate')}</p><p className="font-bold text-lg text-green-500">{performance.winRate.toFixed(1)}%</p></div>
                <div className="bg-white dark:bg-gray-800 p-4"><p className="text-sm text-gray-500 dark:text-gray-400">{t('strategy.card.avgProfit')}</p><p className="font-bold text-lg dark:text-gray-100">{performance.avgProfitPercent.toFixed(2)}%</p></div>
                <div className="bg-white dark:bg-gray-800 p-4"><p className="text-sm text-gray-500 dark:text-gray-400">{t('strategy.card.totalPnl')}</p><p className={`font-bold text-lg ${performance.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>{performance.totalPnl >= 0 ? `+$${performance.totalPnl.toFixed(2)}` : `-$${Math.abs(performance.totalPnl).toFixed(2)}`}</p></div>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">📈 {t('strategy.card.entryRules')}</h4>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">{strategy.entryRules}</pre>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2">📉 {t('strategy.card.exitRules')}</h4>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">{strategy.exitRules}</pre>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-2"><RiskIcon className="w-5 h-5 text-purple-500" /> {t('strategy.card.riskManagement')}</h4>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">{strategy.riskManagement}</pre>
                    
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 flex items-center gap-2"><FocusIcon className="w-5 h-5 text-blue-500" /> {t('strategy.card.focusCoins')}</h4>
                    <div className="flex gap-2 flex-wrap">
                        {strategy.focusCoins.map(coin => (
                             <div key={coin} className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                    {coin.substring(0,2)}
                                </div>
                                <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{coin}</span>
                            </div>
                        ))}
                    </div>

                    <div className="text-xs text-gray-400 mt-6 flex justify-between">
                         <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4"/> {t('strategy.card.created')}: {strategy.createdDate}</span>
                         <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4"/> {t('strategy.card.lastUsed')}: {performance.lastUsed}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StrategyPage: React.FC = () => {
  const { t } = useLocale();
  const { strategies, trades, handleSaveStrategy, handleDeleteStrategy, strategiesLoading } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [strategyToEdit, setStrategyToEdit] = useState<Strategy | undefined>(undefined);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [strategyToDelete, setStrategyToDelete] = useState<string | null>(null);
  
  const filteredStrategies = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    if (!searchLower) return strategies;
    return strategies.filter(s => 
        s.name.toLowerCase().includes(searchLower) || 
        s.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }, [searchTerm, strategies]);

  const stats = useMemo(() => {
      const totalPnl = trades.filter(t => t.strategy).reduce((acc, trade) => acc + trade.pnl, 0);
      const winRates = strategies.map(strategy => {
          const relatedTrades = trades.filter(t => t.strategy === strategy.id);
          if (relatedTrades.length === 0) return 0;
          const wins = relatedTrades.filter(t => t.pnl > 0).length;
          return (wins / relatedTrades.length) * 100;
      }).filter(rate => rate > 0);
      const avgWinRate = winRates.reduce((acc, rate) => acc + rate, 0) / (winRates.length || 1);

      return { totalStrategies: strategies.length, avgWinRate, totalPnl };
  }, [strategies, trades]);

  const handleOpenAddModal = () => {
      setStrategyToEdit(undefined);
      setIsModalOpen(true);
  }

  const handleOpenEditModal = (strategy: Strategy) => {
      setStrategyToEdit(strategy);
      setIsModalOpen(true);
  }

  const handleOpenDeleteConfirm = (strategyId: string) => {
      setStrategyToDelete(strategyId);
      setIsConfirmOpen(true);
  };
  
  const handleDelete = () => {
    if (strategyToDelete) {
        handleDeleteStrategy(strategyToDelete);
    }
    setIsConfirmOpen(false);
    setStrategyToDelete(null);
  };

  const getConfirmationMessage = () => {
      if (!strategyToDelete) return "";
      const tradesUsingStrategy = trades.filter(t => t.strategy === strategyToDelete).length;
      if (tradesUsingStrategy > 0) {
          return <span dangerouslySetInnerHTML={{ __html: t('strategy.deleteModal.inUseMessage', {count: tradesUsingStrategy}) }} />;
      }
      return t('strategy.deleteModal.message');
  }

  if (strategiesLoading) {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <ArrowPathIcon className="w-12 h-12 mx-auto text-cyan-500 animate-spin" />
                <h4 className="mt-4 text-lg font-semibold">{t('strategy.loading')}</h4>
                <p className="text-sm">{t('strategy.loadingMessage')}</p>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('strategy.title')}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{t('strategy.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard title={t('strategy.statTotal')} value={stats.totalStrategies.toString()} icon={<BookIcon className="w-6 h-6 text-blue-500"/>} />
            <StatCard title={t('strategy.statAvgWinRate')} value={`${stats.avgWinRate.toFixed(1)}%`} icon={<TargetIcon className="w-6 h-6 text-green-500"/>} />
            <StatCard title={t('strategy.statTotalPnl')} value={`${stats.totalPnl >= 0 ? '+' : '-'}$${Math.abs(stats.totalPnl).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} icon={<ArrowUpRightIcon className="w-6 h-6 text-purple-500"/>} />
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative w-full md:w-1/3">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder={t('strategy.searchPlaceholder')}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-white dark:bg-gray-800"
                />
            </div>
            <button 
                onClick={handleOpenAddModal}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity">
                <PlusIcon className="w-5 h-5" />
                {t('strategy.newStrategy')}
            </button>
        </div>
        
        <div className="space-y-6">
            {filteredStrategies.map(strategy => (
                <StrategyCard key={strategy.id} strategy={strategy} trades={trades} onEdit={handleOpenEditModal} onDelete={handleOpenDeleteConfirm} />
            ))}
            {filteredStrategies.length === 0 && (
              <div className="text-center py-16 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <StrategyPageIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500"/>
                <h4 className="mt-4 text-lg font-semibold">{t('strategy.noStrategiesFound')}</h4>
                <p className="text-sm">{t('strategy.noStrategiesMessage')}</p>
              </div>
            )}
        </div>
        
        <ConfirmationModal 
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            onConfirm={handleDelete}
            title={t('strategy.deleteModal.title')}
            message={getConfirmationMessage()}
        />

        <StrategyModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveStrategy}
            strategyToEdit={strategyToEdit}
        />
    </div>
  );
};

export default StrategyPage;