

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import type { Trade, StatCardData, Strategy } from '../types';
import { DollarIcon, ActivityIcon, BarChartIcon, CalendarIcon, DownloadIcon, StatisticsIcon, ChevronDownIcon, FilePdfIcon, FileSpreadsheetIcon } from '../constants';
import { subDays, subWeeks, subMonths, format, startOfDay, startOfWeek, startOfMonth, isSameDay, endOfDay } from 'date-fns';
import { useLocale } from '../LocaleContext';
// FIX: Centralize useAppContext hook
import { useAppContext } from '../hooks/useAppContext';

declare const html2canvas: any;
declare const jspdf: any;
declare const XLSX: any;

type TimeRange = 'daily' | 'weekly' | 'monthly' | 'custom';
type ChartMetric = 'pnl' | 'trades' | 'winRate';

const DateRangeModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onApply: (start: Date, end: Date) => void;
}> = ({ isOpen, onClose, onApply }) => {
    const { t } = useLocale();
    const [start, setStart] = useState<string>(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
    const [end, setEnd] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
    const [error, setError] = useState('');

    const handleApply = () => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        if (startDate > endDate) {
            setError(t('statistics.dateModal.error'));
            return;
        }
        setError('');
        onApply(startDate, endDate);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">{t('statistics.dateModal.title')}</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('statistics.dateModal.startDate')}</label>
                            <input type="date" value={start} onChange={e => setStart(e.target.value)} className="mt-1 w-full form-input"/>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('statistics.dateModal.endDate')}</label>
                            <input type="date" value={end} onChange={e => setEnd(e.target.value)} className="mt-1 w-full form-input"/>
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 flex justify-end gap-4 rounded-b-2xl">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">{t('common.cancel')}</button>
                    <button onClick={handleApply} className="px-4 py-2 bg-cyan-500 text-white rounded-lg">{t('common.apply')}</button>
                </div>
            </div>
        </div>
    );
};

const StatCard: React.FC<StatCardData> = ({ title, value, icon, iconBgColor }) => (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${iconBgColor}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);

const EmptyChartState: React.FC<{title: string}> = ({title}) => {
    const { t } = useLocale();
    return (
    <div className="h-full flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
        <StatisticsIcon className="w-10 h-10 text-gray-400 dark:text-gray-500" />
        <p className="mt-2 font-semibold">{title}</p>
        <p className="text-xs">{t('statistics.noData')}</p>
    </div>
    );
};

const StatisticsPage: React.FC = () => {
    const { t } = useLocale();
    const { theme, trades, strategies, addToast } = useAppContext();
    const [timeRange, setTimeRange] = useState<TimeRange>('monthly');
    const [customRange, setCustomRange] = useState<{ start: Date, end: Date } | null>(null);
    const [isDateModalOpen, setIsDateModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [chartMetric, setChartMetric] = useState<ChartMetric>('pnl');

    const statsRef = useRef<HTMLDivElement>(null);
    const performanceChartRef = useRef<HTMLDivElement>(null);
    const assetDistRef = useRef<HTMLDivElement>(null);
    const volumeChartRef = useRef<HTMLDivElement>(null);
    const exchangeRef = useRef<HTMLDivElement>(null);

    const handleApplyCustomRange = (start: Date, end: Date) => {
        setTimeRange('custom');
        setCustomRange({ start, end: endOfDay(end) });
    };
    
    const timeRangeLabel = useMemo(() => {
        if (timeRange === 'daily') {
            return t('statistics.dailySubtitle', { date: format(new Date(), 'MMM d, yyyy') });
        }
        if (timeRange === 'custom' && customRange) {
             return t('statistics.customDateSubtitle', {
                start: format(customRange.start, 'MMM d, yyyy'),
                end: format(customRange.end, 'MMM d, yyyy'),
            });
        }
        return t('statistics.subtitle');
    }, [timeRange, customRange, t]);

    const { filteredTrades, stats, chartData } = useMemo(() => {
        const now = new Date();
        let startDate: Date;
        let endDate: Date = endOfDay(now);

        if (timeRange === 'custom' && customRange) {
            startDate = customRange.start;
            endDate = customRange.end;
        } else if (timeRange === 'daily') {
            startDate = startOfDay(now);
        } else if (timeRange === 'weekly') {
            startDate = subDays(now, 7);
        } else { // monthly
            startDate = subMonths(now, 12);
        }

        const tradesInRange = trades.filter(trade => {
            try {
                const tradeDateTime = new Date(`${trade.date}T${trade.time || '00:00:00'}`);
                if (isNaN(tradeDateTime.getTime())) return false;
                return tradeDateTime >= startDate && tradeDateTime <= endDate;
            } catch (e) {
                return false;
            }
        });

        // Calculate Stats
        const totalPnl = tradesInRange.reduce((acc, trade) => acc + trade.pnl, 0);
        const wins = tradesInRange.filter(t => t.pnl > 0).length;
        const totalTrades = tradesInRange.length;
        const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
        const avgPnl = totalTrades > 0 ? totalPnl / totalTrades : 0;
        
        const calculatedStats = { totalPnl, winRate, totalTrades, avgPnl };

        // Prepare Chart Data
        let performance: { name: string, pnl: number, trades: number, wins: number }[] = [];
        
        if (timeRange === 'daily') {
            performance = Array.from({ length: 24 }, (_, i) => ({
                name: `${String(i).padStart(2, '0')}:00`,
                pnl: 0,
                trades: 0,
                wins: 0
            }));
    
            tradesInRange.forEach(trade => {
                const tradeHour = parseInt(trade.time.split(':')[0], 10);
                if (!isNaN(tradeHour) && tradeHour >= 0 && tradeHour < 24) {
                    performance[tradeHour].trades += 1;
                    performance[tradeHour].pnl += trade.pnl;
                    if (trade.pnl > 0) {
                        performance[tradeHour].wins += 1;
                    }
                }
            });
        } else if (timeRange === 'weekly') {
             const last7Days = Array.from({ length: 7 }).map((_, i) => subDays(new Date(), i)).reverse();
             performance = last7Days.map(day => {
                const tradesOnDay = tradesInRange.filter(t => isSameDay(new Date(t.date), day));
                const pnl = tradesOnDay.reduce((acc, t) => acc + t.pnl, 0);
                const winsOnDay = tradesOnDay.filter(t => t.pnl > 0).length;
                return { name: format(day, 'E'), pnl: pnl, trades: tradesOnDay.length, wins: winsOnDay };
            });
        } else { // monthly or custom
             const performanceMap = new Map<string, { pnl: number, count: number, wins: number }>();
             tradesInRange.forEach(trade => {
                const date = new Date(trade.date);
                let key = '';
                if (timeRange === 'custom') {
                    key = format(startOfDay(date), 'yyyy-MM-dd');
                } else { // monthly
                    key = format(startOfMonth(date), 'yyyy-MM-dd');
                }
                const existing = performanceMap.get(key) || { pnl: 0, count: 0, wins: 0 };
                existing.pnl += trade.pnl;
                existing.count += 1;
                if (trade.pnl > 0) existing.wins += 1;
                performanceMap.set(key, existing);
            });
            const sortedKeys = Array.from(performanceMap.keys()).sort((a,b) => new Date(a).getTime() - new Date(b).getTime());
            performance = sortedKeys.map((key) => {
                let name = '';
                if (timeRange === 'custom') name = format(new Date(key), 'MMM d');
                else name = format(new Date(key), 'MMM'); // monthly
                
                return { name, pnl: performanceMap.get(key)!.pnl, trades: performanceMap.get(key)!.count, wins: performanceMap.get(key)!.wins };
            });
        }
        
        const performanceWithWinRate = performance.map(p => ({ ...p, winRate: p.trades > 0 ? (p.wins / p.trades) * 100 : 0 }));
        
        const assetDistribution = tradesInRange.reduce((acc, trade) => {
            acc[trade.coinShort] = (acc[trade.coinShort] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const exchangeUsage = tradesInRange.reduce((acc, trade) => {
            acc[trade.exchange] = (acc[trade.exchange] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const calculatedChartData = { performance: performanceWithWinRate, assetDistribution, exchangeUsage };
        
        return { filteredTrades: tradesInRange, stats: calculatedStats, chartData: calculatedChartData };

    }, [timeRange, trades, customRange]);

    const getFilename = (extension: string) => {
        let period = timeRange;
        if (timeRange === 'custom' && customRange) {
            period = `${format(customRange.start, 'yyyy-MM-dd')}_to_${format(customRange.end, 'yyyy-MM-dd')}`;
        } else if (timeRange === 'monthly') {
            period = format(new Date(), 'yyyy-MM');
        } else if (timeRange === 'weekly' || timeRange === 'daily') {
            period = format(new Date(), 'yyyy-MM-dd');
        }
        return `crypto-report-${period}.${extension}`;
    }

    const handleExportPDF = async () => {
        if (!statsRef.current || !performanceChartRef.current || !assetDistRef.current || !volumeChartRef.current || !exchangeRef.current) {
            addToast(t('toasts.reportFailed'), 'error');
            return;
        }
        
        if (typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
            console.error("jsPDF or html2canvas not loaded");
            addToast(t('toasts.reportFailed'), 'error');
            return;
        }

        setIsGenerating(true);

        try {
            const { jsPDF } = jspdf;
            const doc = new jsPDF('p', 'pt', 'a4');
            const margin = 40;
            const docWidth = doc.internal.pageSize.getWidth();
            const docHeight = doc.internal.pageSize.getHeight();
            let yPos = margin;

            // Title
            doc.setFontSize(22).text('Crypto Trading Report', docWidth / 2, yPos, { align: 'center' });
            yPos += 30;
            doc.setFontSize(12).text(`Period: ${timeRangeLabel}`, docWidth / 2, yPos, { align: 'center' });
            yPos += 40;

            // Stats section
            const statsCanvas = await html2canvas(statsRef.current, { scale: 2, backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff' });
            const statsImgData = statsCanvas.toDataURL('image/png');
            const statsImgProps = doc.getImageProperties(statsImgData);
            const statsHeight = (statsImgProps.height * (docWidth - margin * 2)) / statsImgProps.width;
            doc.addImage(statsImgData, 'PNG', margin, yPos, docWidth - margin * 2, statsHeight);
            yPos += statsHeight + 30;

            // Helper function for adding charts
            const addChartToPdf = async (element: HTMLElement, title: string) => {
                if (yPos + 300 > docHeight - margin) { // Check if new page is needed
                    doc.addPage();
                    yPos = margin;
                }
                doc.setFontSize(16).text(title, margin, yPos);
                yPos += 20;

                const canvas = await html2canvas(element, { scale: 2, backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff' });
                const imgData = canvas.toDataURL('image/png');
                const imgProps = doc.getImageProperties(imgData);
                const imgHeight = (imgProps.height * (docWidth - margin * 2)) / imgProps.width;
                if (yPos + imgHeight > docHeight - margin) {
                    doc.addPage();
                    yPos = margin;
                }
                doc.addImage(imgData, 'PNG', margin, yPos, docWidth - margin * 2, imgHeight);
                yPos += imgHeight + 30;
            };

            await addChartToPdf(performanceChartRef.current!, t('statistics.performanceChart'));
            await addChartToPdf(volumeChartRef.current!, t('statistics.volumeAnalysis'));

            // Add side-by-side charts on a new page
            doc.addPage();
            yPos = margin;
            doc.setFontSize(16).text(t('statistics.assetDistribution'), margin, yPos);
            const assetCanvas = await html2canvas(assetDistRef.current!, { scale: 2, backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff' });
            const assetImgData = assetCanvas.toDataURL('image/png');
            const assetImgProps = doc.getImageProperties(assetImgData);
            const assetHeight = (assetImgProps.height * (docWidth / 2 - margin * 1.5)) / assetImgProps.width;
            doc.addImage(assetImgData, 'PNG', margin, yPos + 20, docWidth / 2 - margin * 1.5, assetHeight);

            doc.setFontSize(16).text(t('statistics.exchangeUsage'), docWidth / 2 + margin / 2, yPos);
            const exchangeCanvas = await html2canvas(exchangeRef.current!, { scale: 2, backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff' });
            const exchangeImgData = exchangeCanvas.toDataURL('image/png');
            const exchangeImgProps = doc.getImageProperties(exchangeImgData);
            const exchangeHeight = (exchangeImgProps.height * (docWidth / 2 - margin * 1.5)) / exchangeImgProps.width;
            doc.addImage(exchangeImgData, 'PNG', docWidth / 2 + margin / 2, yPos + 20, docWidth / 2 - margin * 1.5, exchangeHeight);
            
            doc.save(getFilename('pdf'));
            addToast(t('toasts.reportGenerated'), 'success');

        } catch (error) {
            console.error("Error generating PDF:", error);
            addToast(t('toasts.reportFailed'), 'error');
        } finally {
            setIsGenerating(false);
            setIsExportModalOpen(false);
        }
    };

    const handleExportXLSX = () => {
        if (typeof XLSX === 'undefined') {
            console.error("XLSX library not loaded");
            addToast(t('toasts.reportFailed'), 'error');
            return;
        }
        setIsGenerating(true);
        try {
            const summaryData = [
                { Metric: t('statistics.statTotalPnl'), Value: stats.totalPnl },
                { Metric: t('statistics.statWinRate'), Value: `${stats.winRate.toFixed(1)}%` },
                { Metric: t('statistics.statTotalTrades'), Value: stats.totalTrades },
                { Metric: t('statistics.statAvgPnl'), Value: stats.avgPnl },
            ];
            
            const tradesData = filteredTrades.map(trade => ({
                Date: trade.date,
                Time: trade.time,
                Coin: trade.coin,
                Type: trade.type,
                Quantity: trade.quantity,
                'Entry Price': trade.entryPrice,
                'Exit Price': trade.exitPrice,
                'P/L': trade.pnl,
                Fee: trade.fee,
                Exchange: trade.exchange,
                Strategy: strategies.find(s => s.id === trade.strategy)?.name || 'N/A',
                Notes: trade.notes
            }));

            const wb = XLSX.utils.book_new();
            const summarySheet = XLSX.utils.json_to_sheet(summaryData);
            const tradesSheet = XLSX.utils.json_to_sheet(tradesData);
            const performanceSheet = XLSX.utils.json_to_sheet(chartData.performance);

            XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
            XLSX.utils.book_append_sheet(wb, tradesSheet, 'Trades');
            XLSX.utils.book_append_sheet(wb, performanceSheet, 'Performance Data');
            
            XLSX.writeFile(wb, getFilename('xlsx'));
            addToast(t('toasts.reportGenerated'), 'success');

        } catch (error) {
            console.error("Error generating XLSX:", error);
            addToast(t('toasts.reportFailed'), 'error');
        } finally {
            setIsGenerating(false);
            setIsExportModalOpen(false);
        }
    };

    const assetData = Object.entries(chartData.assetDistribution).map(([name, value]) => ({ name, value }));
    const exchangeData = Object.entries(chartData.exchangeUsage).map(([name, value]) => ({ name, value }));
    const COLORS = { BTC: '#22D3EE', ETH: '#34D399', SOL: '#A78BFA', ADA: '#F97316', MATIC: '#EC4899', Others: '#6B7280' };
    const EXCHANGE_COLORS = { Binance: '#FCD34D', Coinbase: '#60A5FA', Kraken: '#A78BFA', Others: '#9CA3AF'};

    const chartMetricConfig = {
      pnl: { label: "P/L", color: "#22D3EE", format: (val: number) => `$${val.toFixed(2)}` },
      trades: { label: t('statistics.metricTrades'), color: "#34D399", format: (val: number) => `${val}` },
      winRate: { label: t('statistics.metricWinRate'), color: "#A78BFA", format: (val: number) => `${val.toFixed(0)}%` },
    };
    
    const yAxisFormatters = {
        pnl: (value: any) => `$${value}`,
        trades: (value: any) => `${value}`,
        winRate: (value: any) => `${value}%`,
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('statistics.title')}</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{timeRangeLabel}</p>
                </div>
                 <div className="flex items-center gap-2">
                    <button onClick={() => setIsDateModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <CalendarIcon className="w-5 h-5"/>
                        {t('statistics.customRange')}
                    </button>
                    <button onClick={() => setIsExportModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity">
                        <DownloadIcon className="w-5 h-5"/>
                        {t('statistics.exportReport')}
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 self-start inline-flex">
                <button 
                    onClick={() => { setTimeRange('daily'); setCustomRange(null); }}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${timeRange === 'daily' ? 'bg-cyan-400 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    {t('statistics.daily')}
                </button>
                <button 
                    onClick={() => { setTimeRange('weekly'); setCustomRange(null); }}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${timeRange === 'weekly' ? 'bg-cyan-400 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    {t('statistics.weekly')}
                </button>
                <button 
                    onClick={() => { setTimeRange('monthly'); setCustomRange(null); }}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${timeRange === 'monthly' ? 'bg-cyan-400 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    {t('statistics.monthly')}
                </button>
            </div>

            <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 <StatCard title={t('statistics.statTotalPnl')} value={stats.totalPnl >= 0 ? `+$${stats.totalPnl.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : `-$${Math.abs(stats.totalPnl).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} icon={<DollarIcon className="w-6 h-6 text-cyan-800" />} iconBgColor="bg-cyan-100" />
                <StatCard title={t('statistics.statWinRate')} value={`${stats.winRate.toFixed(1)}%`} icon={<ActivityIcon className="w-6 h-6 text-green-800" />} iconBgColor="bg-green-100" />
                <StatCard title={t('statistics.statTotalTrades')} value={stats.totalTrades.toString()} icon={<BarChartIcon className="w-6 h-6 text-purple-800" />} iconBgColor="bg-purple-100" />
                <StatCard title={t('statistics.statAvgPnl')} value={`$${stats.avgPnl.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} icon={<DollarIcon className="w-6 h-6 text-orange-800" />} iconBgColor="bg-orange-100" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div ref={performanceChartRef} className="lg:col-span-2 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{t('statistics.performanceChart')}</h3>
                        <div className="relative">
                           <select value={chartMetric} onChange={e => setChartMetric(e.target.value as ChartMetric)}
                                   className="w-full pl-3 pr-8 py-1.5 border rounded-lg appearance-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm">
                               <option value="pnl">{t('statistics.metricPnl')}</option>
                               <option value="trades">{t('statistics.metricTrades')}</option>
                               <option value="winRate">{t('statistics.metricWinRate')}</option>
                           </select>
                           <ChevronDownIcon className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                    <div className="h-72">
                         {chartData.performance.length > 0 ? (
                             <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData.performance} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={chartMetricConfig[chartMetric].color} stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor={chartMetricConfig[chartMetric].color} stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} tickFormatter={yAxisFormatters[chartMetric]} />
                                    <Tooltip
                                        formatter={(value: number) => chartMetricConfig[chartMetric].format(value)}
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
                                            borderColor: theme === 'dark' ? '#4B5563' : '#E5E7EB',
                                            borderRadius: '0.5rem',
                                        }} />
                                    <Area type="monotone" dataKey={chartMetric} stroke={chartMetricConfig[chartMetric].color} fillOpacity={1} fill="url(#chartGradient)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                         ) : <EmptyChartState title={t('statistics.performanceChart')} /> }
                    </div>
                </div>
                 <div ref={assetDistRef} className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('statistics.assetDistribution')}</h3>
                    <div className="h-72">
                         {assetData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={assetData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2}>
                                        {assetData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || COLORS.Others} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number, name, props) => [`${((value / filteredTrades.length) * 100).toFixed(1)}%`, name]}/>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState title={t('statistics.assetDistribution')} /> }
                    </div>
                </div>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div ref={volumeChartRef} className="lg:col-span-2 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('statistics.volumeAnalysis')}</h3>
                    <div className="h-72">
                         {chartData.performance.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData.performance} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} allowDecimals={false} />
                                    <Tooltip cursor={{ fill: theme === 'dark' ? 'rgba(75, 85, 99, 0.3)' : 'rgba(243, 244, 246, 0.5)' }} contentStyle={{
                                        backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
                                        borderColor: theme === 'dark' ? '#4B5563' : '#E5E7EB',
                                        borderRadius: '0.5rem',
                                    }}/>
                                    <Bar dataKey="trades" fill="#34D399" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                         ) : <EmptyChartState title={t('statistics.volumeAnalysis')} /> }
                    </div>
                </div>
                 <div ref={exchangeRef} className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('statistics.exchangeUsage')}</h3>
                    <div className="h-72">
                        {exchangeData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={exchangeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                                        {exchangeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={EXCHANGE_COLORS[entry.name as keyof typeof EXCHANGE_COLORS] || EXCHANGE_COLORS.Others} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number, name, props) => [`${((value / filteredTrades.length) * 100).toFixed(1)}%`, name]}/>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <EmptyChartState title={t('statistics.exchangeUsage')} />}
                    </div>
                </div>
            </div>
            <DateRangeModal isOpen={isDateModalOpen} onClose={() => setIsDateModalOpen(false)} onApply={handleApplyCustomRange} />
             <ExportModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} onExportPDF={handleExportPDF} onExportXLSX={handleExportXLSX} isGenerating={isGenerating} />
        </div>
    );
};

const ExportModal: React.FC<{ isOpen: boolean; onClose: () => void; onExportPDF: () => void; onExportXLSX: () => void; isGenerating: boolean; }> = ({ isOpen, onClose, onExportPDF, onExportXLSX, isGenerating }) => {
    const { t } = useLocale();
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{t('statistics.exportModal.title')}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('statistics.exportModal.message')}</p>
                    {isGenerating ? (
                         <div className="mt-6 flex flex-col items-center justify-center text-center">
                            <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="mt-3 text-sm font-semibold text-gray-700 dark:text-gray-300">{t('statistics.exportModal.generating')}</p>
                        </div>
                    ) : (
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button onClick={onExportPDF} disabled={isGenerating} className="flex flex-col items-center justify-center gap-2 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <FilePdfIcon className="w-8 h-8 text-red-500"/>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{t('statistics.exportModal.exportPDF')}</span>
                            </button>
                             <button onClick={onExportXLSX} disabled={isGenerating} className="flex flex-col items-center justify-center gap-2 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <FileSpreadsheetIcon className="w-8 h-8 text-green-500"/>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{t('statistics.exportModal.exportXLSX')}</span>
                            </button>
                        </div>
                    )}
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 flex justify-end rounded-b-2xl">
                    <button onClick={onClose} disabled={isGenerating} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg text-sm">{t('common.cancel')}</button>
                </div>
            </div>
        </div>
    );
};

export default StatisticsPage;