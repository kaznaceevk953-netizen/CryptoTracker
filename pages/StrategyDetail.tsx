import React, { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeftIcon, PencilIcon, TrashIcon, StrategyIcon } from '../constants';
import { useLocale } from '../LocaleContext';
import { useAppContext } from '../hooks/useAppContext';
import { PageHeader, LoadingState, EmptyState } from '../components/shared';

const StrategyDetail: React.FC = () => {
    const { strategyId } = useParams<{ strategyId: string }>();
    const navigate = useNavigate();
    const { t } = useLocale();
    const { strategies, trades, strategiesLoading, handleOpenEditModal, handleOpenDeleteConfirm } = useAppContext();

    const strategy = useMemo(() => {
        return strategies.find(s => s.id === strategyId);
    }, [strategies, strategyId]);

    const strategyTrades = useMemo(() => {
        if (!strategy) return [];
        return trades.filter(t => t.strategy === strategy.id);
    }, [trades, strategy]);

    const performance = useMemo(() => {
        if (strategyTrades.length === 0) {
            return { totalTrades: 0, winRate: 0, totalPnl: 0, avgPnl: 0 };
        }
        const wins = strategyTrades.filter(t => t.pnl > 0).length;
        const totalPnl = strategyTrades.reduce((acc, t) => acc + t.pnl, 0);
        const winRate = (wins / strategyTrades.length) * 100;
        const avgPnl = totalPnl / strategyTrades.length;
        return { totalTrades: strategyTrades.length, winRate, totalPnl, avgPnl };
    }, [strategyTrades]);

    if (strategiesLoading) {
        return <LoadingState title="Loading strategy..." />;
    }

    if (!strategy) {
        return (
            <div className="space-y-6">
                <PageHeader title="Strategy Not Found" />
                <EmptyState
                    icon={<StrategyIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500" />}
                    title="Strategy not found"
                    message="The strategy you're looking for doesn't exist or has been deleted."
                    action={
                        <Link
                            to="/strategies"
                            className="inline-block px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Back to Strategies
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/strategies"
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                </Link>
                <PageHeader
                    title={strategy.name}
                    subtitle={strategy.description}
                    actions={
                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    handleOpenEditModal(strategy);
                                    navigate('/strategies');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <PencilIcon className="w-5 h-5" />
                                Edit
                            </button>
                            <button
                                onClick={() => {
                                    handleOpenDeleteConfirm(strategy.id);
                                    navigate('/strategies');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                            >
                                <TrashIcon className="w-5 h-5" />
                                Delete
                            </button>
                        </div>
                    }
                />
            </div>

            <div className={`p-6 rounded-2xl text-white bg-gradient-to-r ${strategy.color} mb-6`}>
                <div className="flex flex-wrap gap-2 mb-4">
                    {strategy.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 text-sm bg-white/20 rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                        <p className="text-sm text-white/80">Total Trades</p>
                        <p className="text-2xl font-bold">{performance.totalTrades}</p>
                    </div>
                    <div>
                        <p className="text-sm text-white/80">Win Rate</p>
                        <p className="text-2xl font-bold">{performance.winRate.toFixed(1)}%</p>
                    </div>
                    <div>
                        <p className="text-sm text-white/80">Total P/L</p>
                        <p className={`text-2xl font-bold ${performance.totalPnl >= 0 ? 'text-green-200' : 'text-red-200'}`}>
                            {performance.totalPnl >= 0 ? '+' : '-'}${Math.abs(performance.totalPnl).toFixed(2)}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-white/80">Avg P/L</p>
                        <p className={`text-2xl font-bold ${performance.avgPnl >= 0 ? 'text-green-200' : 'text-red-200'}`}>
                            {performance.avgPnl >= 0 ? '+' : '-'}${Math.abs(performance.avgPnl).toFixed(2)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Entry Rules</h3>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">
                        {strategy.entryRules || 'No entry rules defined'}
                    </pre>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Exit Rules</h3>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">
                        {strategy.exitRules || 'No exit rules defined'}
                    </pre>
                </div>
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Risk Management</h3>
                    <pre className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">
                        {strategy.riskManagement || 'No risk management rules defined'}
                    </pre>
                </div>
            </div>

            {strategy.focusCoins.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Focus Coins</h3>
                    <div className="flex flex-wrap gap-2">
                        {strategy.focusCoins.map(coin => (
                            <div key={coin} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium text-gray-800 dark:text-gray-200">
                                {coin}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StrategyDetail;

