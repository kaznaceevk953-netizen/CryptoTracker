import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './AppContext';
import { AuthProvider } from './AuthContext';
import { LocaleProvider } from './LocaleContext';

// Route Components
import ProtectedRoute from './components/routes/ProtectedRoute';
import PublicRoute from './components/routes/PublicRoute';
import Layout from './components/layout/Layout';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import DashboardPage from './pages/Dashboard';
import TradesPage from './pages/Trades';
import TradeDetail from './pages/TradeDetail';
import StatisticsPage from './pages/Statistics';
import StrategyPage from './pages/Strategy';
import StrategyDetail from './pages/StrategyDetail';
import APIsPage from './pages/APIs';
import SettingsPage from './pages/Settings';

export type Theme = 'light' | 'dark';

const App: React.FC = () => (
    <BrowserRouter>
        <LocaleProvider>
            <AuthProvider>
                <AppProvider>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Landing />} />
                        <Route 
                            path="/login" 
                            element={
                                <PublicRoute>
                                    <Login />
                                </PublicRoute>
                            } 
                        />
                        <Route 
                            path="/signup" 
                            element={
                                <PublicRoute>
                                    <Signup />
                                </PublicRoute>
                            } 
                        />
                        <Route 
                            path="/forgot-password" 
                            element={
                                <PublicRoute>
                                    <ForgotPassword />
                                </PublicRoute>
                            } 
                        />
                        <Route 
                            path="/reset-password/:token" 
                            element={
                                <PublicRoute>
                                    <ResetPassword />
                                </PublicRoute>
                            } 
                        />
                        <Route 
                            path="/verify-email/:token" 
                            element={
                                <PublicRoute>
                                    <VerifyEmail />
                                </PublicRoute>
                            } 
                        />

                        {/* Protected Routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<DashboardPage />} />
                        </Route>

                        <Route
                            path="/trades"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<TradesPage />} />
                            <Route path=":tradeId" element={<TradeDetail />} />
                        </Route>

                        <Route
                            path="/statistics"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<StatisticsPage />} />
                        </Route>

                        <Route
                            path="/strategies"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<StrategyPage />} />
                            <Route path=":strategyId" element={<StrategyDetail />} />
                        </Route>

                        <Route
                            path="/api-connections"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<APIsPage />} />
                        </Route>

                        {/* Alias for /api-connections */}
                        <Route
                            path="/apis"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<APIsPage />} />
                        </Route>

                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <Layout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<SettingsPage />} />
                        </Route>

                        {/* Default redirect */}
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </AppProvider>
            </AuthProvider>
        </LocaleProvider>
    </BrowserRouter>
);

export default App;
