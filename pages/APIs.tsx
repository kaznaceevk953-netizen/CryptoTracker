import React, { useState, useMemo, useEffect } from 'react';
import type { ApiConnection } from '../types';
import { PlusIcon, KeyIcon, CheckCircleIcon, InfoIcon, TrashIcon, EyeIcon, EyeOffIcon, CopyIcon, CheckIcon, LinkIcon, ArrowUpRightIcon, ExclamationTriangleIcon, PencilIcon, ArrowPathIcon } from '../constants';
import { useLocale } from '../LocaleContext';
import { useAppContext } from '../hooks/useAppContext';
import ApiConnectionModal from '../components/ApiConnectionModal';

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
                            <h3 className="text-lg leading-6 font-bold text-gray-900 dark:text-gray-100">{title}</h3>
                            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">{message}</div>
                        </div>
                    </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-2xl">
                    <button onClick={onConfirm} type="button" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">{t('common.delete')}</button>
                    <button onClick={onClose} type="button" className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm">{t('common.cancel')}</button>
                </div>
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

const ApiKeyInput: React.FC<{ label: string; value: string }> = ({ label, value }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (isVisible) {
            timer = setTimeout(() => setIsVisible(false), 10000);
        }
        return () => clearTimeout(timer);
    }, [isVisible]);

    const maskedValue = value.substring(0, 8) + '•'.repeat(20) + value.substring(value.length - 4);

    const handleCopy = () => {
        navigator.clipboard.writeText(value);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <div className="flex items-center gap-2 mt-1 relative">
                <input
                    type="text"
                    readOnly
                    value={isVisible ? value : maskedValue}
                    className="w-full px-3 py-2 font-mono text-sm bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-800 dark:text-gray-200"
                />
                <button onClick={() => setIsVisible(!isVisible)} className="p-2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                    {isVisible ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                </button>
                <button onClick={handleCopy} className="p-2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                    {isCopied ? <CheckIcon className="w-5 h-5 text-green-500"/> : <CopyIcon className="w-5 h-5"/>}
                </button>
            </div>
        </div>
    );
};

const ApiCard: React.FC<{ api: ApiConnection; onDelete: (id: string) => void; onEdit: (api: ApiConnection) => void; }> = ({ api, onDelete, onEdit }) => {
    const { t } = useLocale();
    const isConnected = api.status === 'Connected';
    const exchangeColors = {
        Binance: 'from-yellow-400 to-orange-500',
        Coinbase: 'from-blue-400 to-indigo-500',
        Kraken: 'from-purple-400 to-violet-500',
    };
    
    const permissionColors = {
      Read: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
      Trade: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
      Withdraw: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className={`p-4 text-white bg-gradient-to-r ${exchangeColors[api.exchange]}`}>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center font-bold">{api.exchange.substring(0,1)}</div>
                        <div>
                            <h3 className="text-xl font-bold">{api.exchange}</h3>
                            <div className="flex items-center gap-1.5 text-xs mt-0.5">
                                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-300' : 'bg-red-300'}`}></div>
                                {api.status} • {t('apis.lastSync')}: {api.lastSync}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                         <button onClick={() => onEdit(api)} className="p-2 rounded-lg bg-white/20 hover:bg-white/30"><PencilIcon className="w-5 h-5" /></button>
                         <button onClick={() => onDelete(api.id)} className="p-2 rounded-lg bg-white/20 hover:bg-white/30"><TrashIcon className="w-5 h-5" /></button>
                    </div>
                </div>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <ApiKeyInput label={t('apis.apiKey')} value={api.apiKey} />
                    <ApiKeyInput label={t('apis.apiSecret')} value={api.apiSecret} />
                </div>
                <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('apis.permissions')}</h4>
                    <div className="flex gap-2 mt-1">
                        {api.permissions.map(p => (
                            <span key={p} className={`px-2.5 py-1 text-xs font-medium rounded-full ${permissionColors[p]}`}>{p}</span>
                        ))}
                    </div>

                    <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('sidebar.statistics')}</h4>
                        <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                          <p className="flex justify-between"><span>{t('apis.tradesImported')}:</span><span className="font-medium text-gray-800 dark:text-gray-200">{api.stats.tradesImported}</span></p>
                          <p className="flex justify-between"><span>{t('apis.created')}:</span><span className="font-medium text-gray-800 dark:text-gray-200">{api.stats.created}</span></p>
                        </div>
                    </div>

                    {api.error && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-200 rounded-lg text-sm flex items-start gap-2">
                          <InfoIcon className="w-5 h-5 flex-shrink-0 mt-0.5"/>
                          <div>
                            <span className="font-bold">{t('apis.connectionError')}:</span> {api.error}
                          </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const APIsPage: React.FC = () => {
    const { t } = useLocale();
    const { apiConnections, handleDeleteApiConnection, handleSaveApiConnection, apiConnectionsLoading } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [apiToEdit, setApiToEdit] = useState<ApiConnection | undefined>(undefined);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [apiToDelete, setApiToDelete] = useState<string | null>(null);

    const stats = useMemo(() => {
        const connectedCount = apiConnections.filter(api => api.status === 'Connected').length;
        const totalCount = apiConnections.length;
        const tradesSynced = apiConnections.reduce((sum, api) => sum + api.stats.tradesImported, 0);
        const hasIssues = connectedCount < totalCount;
        return {
            connected: `${connectedCount} / ${totalCount}`,
            tradesSynced: tradesSynced.toLocaleString(),
            status: hasIssues ? t('apis.statusIssues') : t('apis.statusActive')
        };
    }, [apiConnections, t]);

    const handleOpenAddModal = () => {
        setApiToEdit(undefined);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (api: ApiConnection) => {
        setApiToEdit(api);
        setIsModalOpen(true);
    };

    const handleOpenDeleteConfirm = (id: string) => {
        setApiToDelete(id);
        setIsConfirmOpen(true);
    };

    const handleDelete = async () => {
        if (apiToDelete) {
            await handleDeleteApiConnection(apiToDelete);
        }
        setIsConfirmOpen(false);
        setApiToDelete(null);
    };

    const supportedExchanges = ['Binance', 'Coinbase', 'Kraken', 'Bitfinex', 'KuCoin', 'Bybit'];
    
    if (apiConnectionsLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center text-gray-500 dark:text-gray-400">
                    <ArrowPathIcon className="w-12 h-12 mx-auto text-cyan-500 animate-spin" />
                    <h4 className="mt-4 text-lg font-semibold">Loading API Connections...</h4>
                    <p className="text-sm">Fetching your connections from the server.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('apis.title')}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t('apis.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title={t('apis.statConnected')} value={stats.connected} icon={<KeyIcon className="w-6 h-6 text-blue-500" />} />
                <StatCard title={t('apis.statSynced')} value={stats.tradesSynced} icon={<ArrowUpRightIcon className="w-6 h-6 text-purple-500" />} />
                <StatCard title={t('apis.statStatus')} value={stats.status} icon={<CheckCircleIcon className={`w-6 h-6 ${stats.status === t('apis.statusActive') ? 'text-green-500' : 'text-red-500'}`} />} />
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 text-blue-800 dark:text-blue-200 rounded-r-lg">
                <div className="flex">
                    <div className="py-1"><InfoIcon className="w-6 h-6 mr-3" /></div>
                    <div>
                        <p className="font-bold">{t('apis.security.title')}</p>
                        <ul className="list-disc list-inside text-sm mt-1 space-y-0.5">
                            <li dangerouslySetInnerHTML={{ __html: t('apis.security.rule1') }}/>
                            <li>{t('apis.security.rule2')}</li>
                            <li>{t('apis.security.rule3')}</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button 
                    onClick={handleOpenAddModal}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity">
                    <PlusIcon className="w-5 h-5" />
                    {t('apis.addApiKey')}
                </button>
            </div>

            {apiConnections.length > 0 ? (
                <div className="space-y-6">
                    {apiConnections.map(api => <ApiCard key={api.id} api={api} onEdit={handleOpenEditModal} onDelete={handleOpenDeleteConfirm} />)}
                </div>
            ) : (
                 <div className="text-center py-16 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <KeyIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500"/>
                    <h4 className="mt-4 text-lg font-semibold">{t('apis.noConnectionsFound')}</h4>
                    <p className="text-sm">{t('apis.noConnectionsMessage')}</p>
                </div>
            )}

            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">{t('apis.supportedExchanges')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {supportedExchanges.map(name => (
                  <div key={name} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-cyan-400 hover:shadow-md transition-all flex flex-col items-center justify-center gap-2 cursor-pointer">
                    <LinkIcon className="w-6 h-6 text-gray-400"/>
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{name}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <ApiConnectionModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSave={handleSaveApiConnection} 
                apiToEdit={apiToEdit} 
            />
            <ConfirmationModal 
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleDelete}
                title={t('apis.deleteModal.title')}
                message={t('apis.deleteModal.message')}
            />
        </div>
    );
};

export default APIsPage;