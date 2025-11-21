

import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import type { Trade, WeeklyPerformanceData, OpenPositionData } from '../types';
import { TradesIcon, ArrowPathIcon } from '../constants';
import type { Page } from '../App';
import { useLocale } from '../LocaleContext';
// FIX: Centralize useAppContext hook
import { useAppContext } from '../hooks/useAppContext';
import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';

const CustomTooltip = ({ active, payload, label }: any) => {
  const { t } = useLocale();
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-sm">
        <p className="label font-semibold">{`${label}`}</p>
        <p className="text-green-500">{`${t('dashboard.profit')} : $${(payload[0].value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
        <p className="text-purple-500">{`${t('dashboard.loss')} : $${(payload[1].value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
      </div>
    );
  }
  return null;
};

const TotalProfitLossCard: React.FC<{ totalPnl: number }> = ({ totalPnl }) => {
    const { t } = useLocale();
    const pnlColorClass = totalPnl >= 0 
        ? "from-green-400 via-cyan-400 to-blue-500" 
        : "from-red-400 via-pink-500 to-orange-500";
    const formattedPnl = `${totalPnl >= 0 ? '+' : '-'}$${Math.abs(totalPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
    <div className={`relative col-span-1 lg:col-span-2 p-6 rounded-2xl bg-gradient-to-br ${pnlColorClass} text-white shadow-lg overflow-hidden`}>
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-white/10 rounded-full"></div>
        <h3 className="text-sm font-medium text-white/90">{t('dashboard.totalPnl')}</h3>
        <p className="text-4xl md:text-5xl font-bold mt-2">{formattedPnl}</p>
        <div className="absolute bottom-4 left-4 hidden lg:block">
            <svg width="120" height="40" viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 38C15.9429 22.8857 39.7333 3.6 52.6 19.5C65.4667 35.4 81.2857 26.5714 96.1 14.5C110.914 2.42857 118 2 118 2" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="118" cy="2" r="2" fill="white"/>
            </svg>
        </div>
    </div>
    );
};

const WeeklyPerformanceChart: React.FC<{ data: WeeklyPerformanceData[] }> = ({ data }) => {
    const { t } = useLocale();
    const { theme } = useAppContext();

    return (
    <>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('dashboard.weeklyPerformance')}</h3>
        <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                    <YAxis hide={true} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: theme === 'dark' ? 'rgba(75, 85, 99, 0.3)' : 'rgba(243, 244, 246, 0.5)' }} />
                    <Bar dataKey="profit" stackId="a" fill="#34D399" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="loss" stackId="a" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </>
    );
};

const RecentTradesTable: React.FC<{trades: Trade[], tradesLoading: boolean}> = ({ trades, tradesLoading }) => {
    const { t } = useLocale();
    const recentTrades = trades.slice(0, 3);
    return (
        <>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('dashboard.recentTrades')}</h3>
            <div className="overflow-x-auto">
                {tradesLoading ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <ArrowPathIcon className="w-8 h-8 mx-auto text-cyan-500 animate-spin" />
                        <p className="mt-2 text-sm">Loading trades...</p>
                    </div>
                ) : recentTrades.length > 0 ? (
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                            <tr>
                                <th scope="col" className="py-3 px-4">{t('trades.table.coin')}</th>
                                <th scope="col" className="py-3 px-4">{t('trades.table.type')}</th>
                                <th scope="col" className="py-3 px-4">{t('trades.table.date')}</th>
                                <th scope="col" className="py-3 px-4">{t('trades.table.pnl')}</th>
                                <th scope="col" className="py-3 px-4">{t('trades.table.quantity')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTrades.map((trade) => (
                                <tr key={trade.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                                    <td className="py-4 px-4 font-medium flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                            {trade.coinShort.substring(0,2)}
                                        </div>
                                        <span className="text-gray-900 dark:text-gray-200">{trade.coin}</span>
                                    </td>
                                    <td className="py-4 px-4 text-gray-900 dark:text-gray-300">{trade.type}</td>
                                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{trade.date}</td>
                                    <td className={`py-4 px-4 font-semibold ${trade.pnl > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                        {trade.pnl >= 0 ? '+' : '-'}${Math.abs(trade.pnl).toLocaleString()}
                                    </td>
                                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{trade.quantity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <TradesIcon className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500" />
                        <h4 className="mt-4 text-lg font-semibold">{t('dashboard.noRecentTrades')}</h4>
                        <p className="text-sm">{t('dashboard.noRecentTradesMessage')}</p>
                    </div>
                )}
            </div>
        </>
    );
}

const AISummary: React.FC = () => {
    const { t } = useLocale();
    return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('dashboard.aiSummary')}</h3>
        <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/30 dark:via-blue-900/30 dark:to-cyan-900/30 border border-purple-100 dark:border-purple-800/50">
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {t('dashboard.aiSummaryMessage')}
            </p>
        </div>
    </div>
    );
};

const OpenPositionsChart: React.FC<{ data: OpenPositionData[], totalOpen: number }> = ({ data, totalOpen }) => {
    const { t } = useLocale();
    return (
    <>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('dashboard.openPositions')}</h3>
        <div className="h-40 relative">
            {totalOpen > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={60} paddingAngle={2}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke={entry.color} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-gray-500 dark:text-gray-400">{t('common.total')}</span>
                <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">{totalOpen}</span>
            </div>
        </div>
        {totalOpen > 0 && (
            <div className="mt-4">
                <ul className="text-sm space-y-2">
                    {data.map((pos) => (
                        <li key={pos.name} className="flex items-center justify-between">
                            <div className="flex items-center">
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: pos.color }}></span>
                                <span className="dark:text-gray-300">{pos.name}</span>
                            </div>
                            <span className="font-medium text-gray-600 dark:text-gray-400">{pos.value.toFixed(1)}%</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}
    </>
    );
};
interface DashboardPageProps {
    setActivePage: (page: Page) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ setActivePage }) => {
    const { t } = useLocale();
    const { trades, tradesLoading } = useAppContext();

    const totalPnl = useMemo(() => trades.reduce((sum, trade) => sum + trade.pnl, 0), [trades]);

    const weeklyPerformanceData = useMemo(() => {
        const now = new Date();
        const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Monday
        const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

        const tradesThisWeek = trades.filter(trade => {
            try {
                const tradeDate = new Date(trade.date);
                return isWithinInterval(tradeDate, { start: weekStart, end: weekEnd });
            } catch (e) {
                return false;
            }
        });

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const performanceByDay = days.map(day => ({ name: day, profit: 0, loss: 0 }));

        tradesThisWeek.forEach(trade => {
            const dayIndex = (new Date(trade.date).getDay() + 6) % 7; // Monday = 0, ..., Sunday = 6
            if (trade.pnl >= 0) {
                performanceByDay[dayIndex].profit += trade.pnl;
            } else {
                performanceByDay[dayIndex].loss += Math.abs(trade.pnl);
            }
        });
        return performanceByDay;
    }, [trades]);
    
    const openPositionsAnalysis = useMemo(() => {
        const openTrades = trades.filter(trade => !trade.exitPrice || trade.exitPrice <= 0);
        const totalOpen = openTrades.length;

        if (totalOpen === 0) {
            return { totalOpen: 0, pieData: [] };
        }

        const positionCounts = openTrades.reduce((acc, trade) => {
            const key = trade.coin; // Use the full coin name
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const sortedPositions = Object.entries(positionCounts).sort(([, a], [, b]) => Number(b) - Number(a));

        const topPositions = sortedPositions.slice(0, 4);
        const otherCount = sortedPositions.slice(4).reduce((sum, [, count]) => sum + Number(count), 0);

        const chartData = topPositions.map(([name, value]) => ({ name, value }));
        if (otherCount > 0) {
            chartData.push({ name: 'Others', value: otherCount });
        }

        const PALETTE = ['#22D3EE', '#34D399', '#A78BFA', '#F97316', '#EC4899'];
        
        const pieData: OpenPositionData[] = chartData.map((item, index) => ({
            name: item.name,
            value: (Number(item.value) / totalOpen) * 100,
            color: item.name === 'Others' ? '#6B7280' : PALETTE[index % PALETTE.length]
        }));

        return { totalOpen, pieData };
    }, [trades]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('dashboard.title')}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t('dashboard.subtitle')}</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <TotalProfitLossCard totalPnl={totalPnl} />
                <div onClick={() => setActivePage('Statistics')} className="col-span-1 lg:col-span-3 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                    <WeeklyPerformanceChart data={weeklyPerformanceData} />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div onClick={() => setActivePage('Trades')} className="lg:col-span-2 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                    <RecentTradesTable trades={trades} tradesLoading={tradesLoading} />
                </div>
                <div className="lg:col-span-1 space-y-6">
                    <AISummary />
                    <div onClick={() => setActivePage('Trades')} className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                        <OpenPositionsChart data={openPositionsAnalysis.pieData} totalOpen={openPositionsAnalysis.totalOpen} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;