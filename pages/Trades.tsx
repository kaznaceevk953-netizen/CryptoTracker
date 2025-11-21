


import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Trade, Strategy } from '../types';
import { SearchIcon, FilterIcon, DownloadIcon, ChevronDownIcon, ArrowUpRightIcon, ArrowDownRightIcon, TradesIcon, PencilIcon, CopyIcon, CheckIcon, PlusIcon, TrashIcon, XMarkIcon, ExclamationTriangleIcon, FileSpreadsheetIcon, FilePdfIcon, ArrowPathIcon } from '../constants';
import { useLocale } from '../LocaleContext';
// FIX: Centralize useAppContext hook
import { useAppContext } from '../hooks/useAppContext';

declare const XLSX: any;

// Reusable Confirmation Modal
const ConfirmationModal: React.FC<{ isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; }> = ({ isOpen, onClose, onConfirm, title, message }) => {
    const { t } = useLocale();
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex items-start">
                        <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 sm:mx-0 sm:h-10 sm:w-10">
                            <ExclamationTriangleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                            <h3 className="text-lg leading-6 font-bold text-gray-900 dark:text-gray-100" id="modal-title">
                                {title}
                            </h3>
                            <div className="mt-2">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {message}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-2xl">
                    <button type="button" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm" onClick={onConfirm}>
                        {t('common.delete')}
                    </button>
                    <button type="button" className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:w-auto sm:text-sm" onClick={onClose}>
                        {t('common.cancel')}
                    </button>
                </div>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: string; change: string; changeType: 'increase' | 'decrease' }> = ({ title, value, change, changeType }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">{value}</p>
            </div>
            {changeType === 'increase' ? <ArrowUpRightIcon className="w-6 h-6 text-green-500" /> : <ArrowDownRightIcon className="w-6 h-6 text-red-500" />}
        </div>
        <p className={`text-sm mt-2 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>{change}</p>
    </div>
);

const TradeRow: React.FC<{ trade: Trade, strategies: Strategy[], isExpanded: boolean, onToggle: (id: string) => void, onStrategyChange: (tradeId: string, strategyId: string) => void, onUpdateTrade: (trade: Trade) => void, onDeleteTrade: (tradeId: string) => void, onEditTrade: (trade: Trade) => void }> = ({ trade, strategies, isExpanded, onToggle, onStrategyChange, onUpdateTrade, onDeleteTrade, onEditTrade }) => {
    const { t } = useLocale();
    const pnlColor = trade.pnl >= 0 ? 'text-green-500' : 'text-red-500';
    const typeColor = trade.type === 'Buy' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' : 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300';
    const [isCopied, setIsCopied] = useState(false);
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [editedNotes, setEditedNotes] = useState(trade.notes);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const strategy = strategies.find(s => s.id === trade.strategy);

    const handleCopy = () => {
        navigator.clipboard.writeText(trade.hash);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSaveNotes = () => {
        onUpdateTrade({ ...trade, notes: editedNotes });
        setIsEditingNotes(false);
    };
    
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                onUpdateTrade({ ...trade, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const getStrategyBadgeClasses = (color: string) => {
        if (!color) return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        if (color.includes('cyan')) {
            return 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-200';
        }
        if (color.includes('green')) {
            return 'bg-green-50 text-green-700 dark:bg-green-900/50 dark:text-green-200';
        }
        if (color.includes('purple')) {
            return 'bg-purple-50 text-purple-700 dark:bg-purple-900/50 dark:text-purple-200';
        }
        if (color.includes('orange')) {
            return 'bg-orange-50 text-orange-700 dark:bg-orange-900/50 dark:text-orange-200';
        }
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    };

    return (
        <>
            <tr className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                <td className="py-4 px-4 font-medium">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {trade.coinShort.substring(0, 2)}
                        </div>
                        <span className="dark:text-gray-200">{trade.coin}</span>
                    </div>
                </td>
                <td className="py-4 px-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeColor}`}>{trade.type}</span>
                </td>
                <td className="py-4 px-4">
                     {strategy ? (
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStrategyBadgeClasses(strategy.color)}`}>
                            {strategy.name}
                        </span>
                    ) : (
                        <span className="text-gray-400 text-xs italic">{t('trades.noStrategy')}</span>
                    )}
                </td>
                <td className="py-4 px-4 text-gray-600 dark:text-gray-400">
                    <div>{trade.date}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">{trade.time}</div>
                </td>
                <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{trade.exchange}</td>
                <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{trade.quantity}</td>
                <td className={`py-4 px-4 font-semibold ${pnlColor}`}>
                    <div>{trade.pnl >= 0 ? `+$${trade.pnl.toFixed(2)}` : `-$${Math.abs(trade.pnl).toFixed(2)}`}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 font-normal">{t('trades.table.fee')}: ${trade.fee.toFixed(2)}</div>
                </td>
                <td className="py-4 px-4">
                    <button onClick={() => onToggle(trade.id)} className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600">
                        <ChevronDownIcon className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isExpanded ? 'transform rotate-180' : ''}`} />
                    </button>
                </td>
            </tr>
            {isExpanded && (
                <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <td colSpan={8} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-semibold text-sm mb-2 dark:text-gray-200">{t('trades.details.title')}</h4>
                                <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                                    <div className="flex justify-between"><span>{t('trades.details.entryPrice')}:</span> <span>${trade.entryPrice.toFixed(2)}</span></div>
                                    <div className="flex justify-between"><span>{t('trades.details.exitPrice')}:</span> <span>${trade.exitPrice.toFixed(2)}</span></div>
                                    <div className="flex justify-between items-center">
                                        <span>{t('trades.details.hash')}:</span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded text-xs">{trade.hash.substring(0,10)}...</span>
                                            <button onClick={handleCopy} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                                                {isCopied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <label className="font-semibold text-sm mb-2 dark:text-gray-200">{t('trades.details.strategy')}</label>
                                         <select 
                                            value={trade.strategy || ''} 
                                            onChange={(e) => onStrategyChange(trade.id, e.target.value)}
                                            className="w-full text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-1.5 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-gray-800 dark:text-gray-200"
                                        >
                                            <option value="">{t('common.none')}</option>
                                            {strategies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                     <div className="flex justify-end gap-2 pt-4">
                                        <button onClick={() => onDeleteTrade(trade.id)} className="flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                                            <TrashIcon className="w-4 h-4" /> {t('trades.details.delete')}
                                        </button>
                                        <button onClick={() => onEditTrade(trade)} className="flex items-center gap-1.5 text-xs font-semibold text-cyan-600 hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-300">
                                            <PencilIcon className="w-4 h-4" /> {t('trades.details.edit')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-semibold text-sm dark:text-gray-200">{t('trades.details.notes')}</h4>
                                        {!isEditingNotes && (
                                            <button onClick={() => { setIsEditingNotes(true); setEditedNotes(trade.notes); }} className="text-xs font-semibold text-cyan-500 hover:text-cyan-600 flex items-center gap-1">
                                                <PencilIcon className="w-3 h-3" />
                                                {trade.notes ? t('common.edit') : t('common.add')}
                                            </button>
                                        )}
                                    </div>
                                    {isEditingNotes ? (
                                        <div>
                                            <textarea
                                                value={editedNotes}
                                                onChange={(e) => setEditedNotes(e.target.value)}
                                                rows={3}
                                                className="w-full bg-white dark:bg-gray-700 p-2 border dark:border-gray-600 rounded-md text-sm text-gray-700 dark:text-gray-300 focus:ring-cyan-500 focus:border-cyan-500"
                                            />
                                            <div className="flex justify-end gap-2 mt-2">
                                                <button onClick={() => setIsEditingNotes(false)} className="text-xs font-semibold bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 px-3 py-1 rounded-md">
                                                    {t('common.cancel')}
                                                </button>
                                                <button onClick={handleSaveNotes} className="text-xs font-semibold bg-cyan-500 text-white hover:bg-cyan-600 px-3 py-1 rounded-md">
                                                    {t('trades.details.saveNotes')}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white dark:bg-gray-700 p-2 border dark:border-gray-600 rounded-md text-sm text-gray-700 dark:text-gray-300 min-h-[60px] whitespace-pre-wrap">
                                            {trade.notes || <span className="text-gray-400">{t('trades.details.noNotes')}</span>}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <div className="bg-white dark:bg-gray-700 p-2 border dark:border-gray-600 rounded-md min-h-[60px] flex items-center justify-center">
                                        {trade.image ? (
                                            <img src={trade.image} alt={t('trades.details.imageAlt')} className="max-h-40 w-full object-contain rounded-md" />
                                        ) : (
                                            <span className="text-gray-400 text-sm">{t('trades.details.noImage')}</span>
                                        )}
                                    </div>
                                    <div className="flex justify-end mt-2 gap-2">
                                        {trade.image && (
                                            <button onClick={() => onUpdateTrade({ ...trade, image: undefined })} className="text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 hover:bg-red-200 px-3 py-1 rounded-md">
                                                {t('common.remove')}
                                            </button>
                                        )}
                                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                                        <button onClick={() => fileInputRef.current?.click()} className="text-xs font-semibold bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 px-3 py-1 rounded-md">
                                            {trade.image ? t('trades.details.changeImage') : t('trades.details.addImage')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
};

const TradesPage: React.FC = () => {
    const { t } = useLocale();
    const { 
      trades, 
      handlePartialTradeUpdate, 
      handleDeleteTrade, 
      strategies, 
      addToast, 
      handleOpenAddModal, 
      handleOpenEditModal,
      tradesLoading 
    } = useAppContext();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [expandedTradeId, setExpandedTradeId] = useState<string | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [tradeToDelete, setTradeToDelete] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const tradesPerPage = 50;
    const [isExportOpen, setIsExportOpen] = useState(false);
    const exportRef = useRef<HTMLDivElement>(null);
    const [jumpToPage, setJumpToPage] = useState('');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
                setIsExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleToggleRow = (id: string) => {
        setExpandedTradeId(expandedTradeId === id ? null : id);
    };

    const handleStrategyChange = (tradeId: string, strategyId: string) => {
        const tradeToUpdate = trades.find(t => t.id === tradeId);
        if(tradeToUpdate) {
            handlePartialTradeUpdate({ ...tradeToUpdate, strategy: strategyId || undefined });
        }
    };

    const handleOpenDeleteConfirm = (tradeId: string) => {
        setTradeToDelete(tradeId);
        setIsConfirmOpen(true);
    };

    const handleDelete = () => {
        if (tradeToDelete !== null) {
            handleDeleteTrade(tradeToDelete);
        }
        setIsConfirmOpen(false);
        setTradeToDelete(null);
    };

    const filteredTrades = useMemo(() => {
        return trades
            .filter(trade => {
                if (filterType === 'profitable') return trade.pnl > 0;
                if (filterType === 'loss') return trade.pnl < 0;
                return true;
            })
            .filter(trade => {
                const search = searchTerm.toLowerCase();
                return trade.coin.toLowerCase().includes(search) ||
                    trade.type.toLowerCase().includes(search) ||
                    trade.exchange.toLowerCase().includes(search);
            })
            .sort((a, b) => {
                switch (sortBy) {
                    case 'oldest': return new Date(a.date).getTime() - new Date(b.date).getTime();
                    case 'pnl_high': return b.pnl - a.pnl;
                    case 'pnl_low': return a.pnl - b.pnl;
                    case 'coin_az': return a.coin.localeCompare(b.coin);
                    default: return new Date(b.date).getTime() - new Date(a.date).getTime();
                }
            });
    }, [trades, searchTerm, filterType, sortBy]);
    
    // Pagination logic
    const indexOfLastTrade = currentPage * tradesPerPage;
    const indexOfFirstTrade = indexOfLastTrade - tradesPerPage;
    const currentTrades = filteredTrades.slice(indexOfFirstTrade, indexOfLastTrade);
    const totalPages = Math.ceil(filteredTrades.length / tradesPerPage);

    const stats = useMemo(() => {
        const totalPnl = filteredTrades.reduce((acc, trade) => acc + trade.pnl, 0);
        const wins = filteredTrades.filter(t => t.pnl > 0).length;
        const losses = filteredTrades.length - wins;
        const winRate = filteredTrades.length > 0 ? (wins / filteredTrades.length) * 100 : 0;
        const totalFees = filteredTrades.reduce((acc, trade) => acc + trade.fee, 0);
        return { totalPnl, winRate, wins, losses, totalFees };
    }, [filteredTrades]);

    const getFilename = (extension: string) => `trades_${new Date().toISOString().split('T')[0]}.${extension}`;

    const handleExportXLSX = () => {
        if (typeof XLSX === 'undefined') {
            addToast("Export library is not available.", "error");
            return;
        }

        const tradesData = filteredTrades.map(trade => ({
            Date: trade.date,
            Time: trade.time,
            Coin: trade.coin,
            Type: trade.type,
            Quantity: trade.quantity,
            Entry: trade.entryPrice,
            Exit: trade.exitPrice,
            'P/L': trade.pnl,
            Fee: trade.fee,
            Exchange: trade.exchange,
            Strategy: strategies.find(s => s.id === trade.strategy)?.name || 'N/A',
            Notes: trade.notes
        }));

        const ws = XLSX.utils.json_to_sheet(tradesData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Trades");
        XLSX.writeFile(wb, getFilename('xlsx'));
        addToast(t('toasts.exportSuccess'), 'success');
        setIsExportOpen(false);
    };

    const handleExportCSV = () => {
        const headers = ['Date', 'Time', 'Coin', 'Type', 'Quantity', 'Entry', 'Exit', 'P/L', 'Fee', 'Exchange', 'Strategy', 'Notes'];
        
        const escapeCsvCell = (cell: any) => {
            const cellStr = String(cell ?? '');
            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
                return `"${cellStr.replace(/"/g, '""')}"`;
            }
            return cellStr;
        };

        const csvContent = [
            headers.join(','),
            ...filteredTrades.map(trade => [
                trade.date,
                trade.time,
                trade.coin,
                trade.type,
                trade.quantity,
                trade.entryPrice,
                trade.exitPrice,
                trade.pnl,
                trade.fee,
                trade.exchange,
                strategies.find(s => s.id === trade.strategy)?.name || 'N/A',
                escapeCsvCell(trade.notes)
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", getFilename('csv'));
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addToast(t('toasts.exportSuccess'), 'success');
        setIsExportOpen(false);
    };

    const handleJumpToPage = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const page = parseInt(jumpToPage, 10);
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
        setJumpToPage('');
    };
    
    const generatePagination = () => {
        const pageNumbers = [];
        const maxVisiblePages = 7; 
    
        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            pageNumbers.push(1);
            if (currentPage > 4) {
                pageNumbers.push('...');
            }
            let start = Math.max(2, currentPage - 2);
            let end = Math.min(totalPages - 1, currentPage + 2);
            if(currentPage <= 3) {
                end = 5;
            }
            if(currentPage >= totalPages - 2) {
                start = totalPages - 4;
            }
    
            for (let i = start; i <= end; i++) {
                pageNumbers.push(i);
            }
    
            if (currentPage < totalPages - 3) {
                pageNumbers.push('...');
            }
            pageNumbers.push(totalPages);
        }
        return pageNumbers;
    };
    

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('trades.title')}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t('trades.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title={t('trades.statTotalPnl')}
                    value={stats.totalPnl >= 0 ? `+$${stats.totalPnl.toFixed(2)}` : `-$${Math.abs(stats.totalPnl).toFixed(2)}`}
                    change={t('trades.statPnlChange', { count: filteredTrades.length })}
                    changeType={stats.totalPnl >= 0 ? 'increase' : 'decrease'} 
                />
                <StatCard 
                    title={t('trades.statWinRate')}
                    value={`${stats.winRate.toFixed(1)}%`}
                    change={`${stats.wins}W / ${stats.losses}L`}
                    changeType={stats.winRate >= 50 ? 'increase' : 'decrease'} 
                />
                 <StatCard 
                    title={t('trades.statTotalFees')}
                    value={`$${stats.totalFees.toFixed(2)}`}
                    change={t('trades.statFeesChange', { avg: (stats.totalFees / (filteredTrades.length || 1)).toFixed(2) })}
                    changeType='decrease'
                />
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between">
                <div className="flex flex-col md:flex-row md:items-center gap-4 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder={t('trades.searchPlaceholder')}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-400"
                        />
                    </div>
                     <div className="relative w-full md:w-auto">
                        <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <select
                            value={filterType}
                            onChange={e => setFilterType(e.target.value)}
                            className="w-full pl-10 pr-10 py-2 border rounded-lg appearance-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                        >
                            <option value="all">{t('trades.filter.all')}</option>
                            <option value="profitable">{t('trades.filter.profitable')}</option>
                            <option value="loss">{t('trades.filter.loss')}</option>
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                     <div className="relative w-full md:w-auto">
                        <select
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                            className="w-full pl-4 pr-10 py-2 border rounded-lg appearance-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                        >
                            <option value="newest">{t('trades.sort.newest')}</option>
                            <option value="oldest">{t('trades.sort.oldest')}</option>
                            <option value="pnl_high">{t('trades.sort.pnlHigh')}</option>
                            <option value="pnl_low">{t('trades.sort.pnlLow')}</option>
                            <option value="coin_az">{t('trades.sort.coinAz')}</option>
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                </div>
                <div className="flex gap-2">
                    <div ref={exportRef} className="relative">
                        <button onClick={() => setIsExportOpen(prev => !prev)} className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                            <DownloadIcon className="w-5 h-5" />
                            {t('common.export')}
                        </button>
                        {isExportOpen && (
                            <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black dark:ring-gray-700 ring-opacity-5 focus:outline-none z-10">
                                <div className="py-1">
                                    <button onClick={handleExportCSV} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <FileSpreadsheetIcon className="w-5 h-5" /> {t('trades.exportAsCSV')}
                                    </button>
                                    <button onClick={handleExportXLSX} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <FileSpreadsheetIcon className="w-5 h-5" /> {t('trades.exportAsXLSX')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    <button onClick={handleOpenAddModal} className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity">
                        <PlusIcon className="w-5 h-5" />
                        {t('trades.addTrade')}
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-x-auto">
                {tradesLoading ? (
                     <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                        <ArrowPathIcon className="w-12 h-12 mx-auto text-cyan-500 animate-spin" />
                        <h4 className="mt-4 text-lg font-semibold">Loading Trades...</h4>
                        <p className="text-sm">Fetching your latest trade data from the server.</p>
                    </div>
                ) : (
                    <table className="w-full text-sm text-left text-gray-800 dark:text-gray-200">
                        <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="py-3 px-4">{t('trades.table.coin')}</th>
                                <th className="py-3 px-4">{t('trades.table.type')}</th>
                                <th className="py-3 px-4">{t('trades.table.strategy')}</th>
                                <th className="py-3 px-4">{t('trades.table.date')}</th>
                                <th className="py-3 px-4">{t('trades.table.exchange')}</th>
                                <th className="py-3 px-4">{t('trades.table.quantity')}</th>
                                <th className="py-3 px-4">{t('trades.table.pnl')}</th>
                                <th className="py-3 px-4">{t('trades.table.details')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTrades.length > 0 ? (
                                currentTrades.map(trade => (
                                    <TradeRow 
                                        key={trade.id} 
                                        trade={trade} 
                                        strategies={strategies}
                                        isExpanded={expandedTradeId === trade.id}
                                        onToggle={handleToggleRow}
                                        onStrategyChange={handleStrategyChange}
                                        onUpdateTrade={handlePartialTradeUpdate}
                                        onDeleteTrade={handleOpenDeleteConfirm}
                                        onEditTrade={handleOpenEditModal}
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8}>
                                        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                                            <TradesIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500" />
                                            <h4 className="mt-4 text-lg font-semibold">{t('trades.noTradesFound')}</h4>
                                            <p className="text-sm">{t('trades.noTradesMessage')}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
            {totalPages > 1 && !tradesLoading && (
                <div className="flex flex-col md:flex-row justify-between items-center mt-4 gap-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                        {t('trades.pagination', {
                            start: Math.min(indexOfFirstTrade + 1, filteredTrades.length),
                            end: Math.min(indexOfLastTrade, filteredTrades.length),
                            total: filteredTrades.length
                        })}
                    </span>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1.5 text-sm font-medium rounded-md bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-600">{t('common.previous')}</button>
                        
                        <div className="flex items-center gap-1">
                            {generatePagination().map((page, index) => 
                                page === '...' ? (
                                    <span key={`ellipsis-${index}`} className="px-2 py-1 text-sm">...</span>
                                ) : (
                                    <button 
                                        key={page}
                                        onClick={() => setCurrentPage(page as number)}
                                        className={`px-3 py-1.5 text-sm font-medium rounded-md ${currentPage === page ? 'bg-cyan-400 text-white' : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
                                    >
                                        {page}
                                    </button>
                                )
                            )}
                        </div>

                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1.5 text-sm font-medium rounded-md bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-600">{t('common.next')}</button>
                        
                        <form onSubmit={handleJumpToPage} className="flex items-center gap-2">
                            <input 
                                type="number" 
                                min="1"
                                max={totalPages}
                                value={jumpToPage}
                                onChange={(e) => setJumpToPage(e.target.value)}
                                className="w-16 px-2 py-1.5 text-sm border rounded-md bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                                placeholder={t('trades.jumpToPage')}
                            />
                        </form>
                    </div>
                </div>
            )}
             <ConfirmationModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleDelete}
                title={t('trades.deleteModal.title')}
                message={t('trades.deleteModal.message')}
            />
        </div>
    );
};

export default TradesPage;