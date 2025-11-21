import React from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../LocaleContext';
import { ArrowRightIcon } from '../constants';

const Landing: React.FC = () => {
    const { t } = useLocale();

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
            {/* Header */}
            <header className="container mx-auto px-4 py-6 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-cyan-400/20 rounded-lg">
                        <svg className="w-8 h-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold">{t('app.title')}</h1>
                </div>
                <div className="flex gap-4">
                    <Link to="/login" className="px-4 py-2 text-gray-300 hover:text-white transition-colors">
                        Sign In
                    </Link>
                    <Link to="/signup" className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity">
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <main className="container mx-auto px-4 py-20 text-center">
                <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent">
                    Track Your Crypto Trades
                </h2>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                    Manage your cryptocurrency trading portfolio with advanced analytics, strategy tracking, and API integrations.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link 
                        to="/signup" 
                        className="px-8 py-3 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
                    >
                        Get Started Free
                        <ArrowRightIcon className="w-5 h-5" />
                    </Link>
                    <Link 
                        to="/login" 
                        className="px-8 py-3 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-colors"
                    >
                        Sign In
                    </Link>
                </div>
            </main>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-20">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="p-6 bg-white/5 rounded-xl backdrop-blur-sm">
                        <div className="w-12 h-12 bg-cyan-400/20 rounded-lg flex items-center justify-center mb-4">
                            <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">Advanced Analytics</h3>
                        <p className="text-gray-400">Track your performance with detailed statistics and visualizations.</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-xl backdrop-blur-sm">
                        <div className="w-12 h-12 bg-green-400/20 rounded-lg flex items-center justify-center mb-4">
                            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">Strategy Management</h3>
                        <p className="text-gray-400">Create and track trading strategies with detailed rules and performance metrics.</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-xl backdrop-blur-sm">
                        <div className="w-12 h-12 bg-purple-400/20 rounded-lg flex items-center justify-center mb-4">
                            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">API Integrations</h3>
                        <p className="text-gray-400">Connect with major exchanges to automatically sync your trades.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Landing;

