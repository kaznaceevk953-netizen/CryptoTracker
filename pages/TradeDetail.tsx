import React, { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeftIcon, PencilIcon, TrashIcon } from '../constants';
import { useLocale } from '../LocaleContext';
import { useAppContext } from '../hooks/useAppContext';
import { PageHeader, LoadingState, EmptyState } from '../components/shared';
import { TradesIcon } from '../constants';

const TradeDetail: React.FC = () => {
    const { tradeId } = useParams<{ tradeId: string }>();
    const navigate = useNavigate();
    const { t } = useLocale();
    const { trades, tradesLoading, handleOpenEditModal, handleOpenDeleteConfirm } = useAppContext();

    const trade = useMemo(() => {
        return trades.find(t => t.id === tradeId);
    }, [trades, tradeId]);

    if (tradesLoading) {
        return <LoadingState title="Loading trade..." />;
    }

    if (!trade) {
        return (
            <div className="space-y-6">
                <PageHeader title="Trade Not Found" />
                <EmptyState
                    icon={<TradesIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500" />}
                    title="Trade not found"
                    message="The trade you're looking for doesn't exist or has been deleted."
                    action={
                        <Link
                            to="/trades"
                            className="inline-block px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Back to Trades
                        </Link>
                    }
                />
            </div>
        );
    }

    const pnlColor = trade.pnl >= 0 ? 'text-green-500' : 'text-red-500';
    const typeColor = trade.type === 'Buy' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' : 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300';

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/trades"
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                </Link>
                <PageHeader
                    title={`Trade Details: ${trade.coin}`}
                    actions={
                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    handleOpenEditModal(trade);
                                    navigate('/trades');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <PencilIcon className="w-5 h-5" />
                                Edit
                            </button>
                            <button
                                onClick={() => {
                                    handleOpenDeleteConfirm(trade.id);
                                    navigate('/trades');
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Trade Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Coin</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{trade.coin}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Type</p>
                                <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${typeColor}`}>
                                    {trade.type}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{trade.date}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Time</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{trade.time}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Exchange</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{trade.exchange}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Quantity</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{trade.quantity}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Pricing</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Entry Price</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">${trade.entryPrice.toFixed(2)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Exit Price</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">${trade.exitPrice.toFixed(2)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Fee</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">${trade.fee.toFixed(2)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">P/L</p>
                                <p className={`text-lg font-semibold ${pnlColor}`}>
                                    {trade.pnl >= 0 ? '+' : '-'}${Math.abs(trade.pnl).toFixed(2)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {trade.notes && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Notes</h3>
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{trade.notes}</p>
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Transaction Hash</h3>
                        <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                            <code className="text-sm font-mono text-gray-800 dark:text-gray-200 break-all">{trade.hash || 'N/A'}</code>
                        </div>
                    </div>

                    {trade.image && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Image</h3>
                            <img src={trade.image} alt="Trade" className="w-full rounded-lg" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TradeDetail;

