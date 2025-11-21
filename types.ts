import { ReactNode } from "react";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  avatar?: string;
  phoneNumber?: string;
  is2FAEnabled?: boolean;
  theme?: 'light' | 'dark';
  language?: 'en' | 'ru';
  notifications?: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    tradeAlerts: boolean;
    weeklyReports: boolean;
  };
}

export interface Trade {
  id: string;
  coin: string;
  coinShort: string;
  type: 'Buy' | 'Sell';
  strategy?: string;
  date: string;
  time: string;
  exchange: string;
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  fee: number;
  hash: string;
  notes: string;
  image?: string;
}

export interface WeeklyPerformanceData {
  name: string;
  profit: number;
  loss: number;
}

export interface OpenPositionData {
  name: string;
  value: number;
  color: string;
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  tags: string[];
  focusCoins: string[];
  entryRules: string;
  exitRules: string;
  riskManagement: string;
  createdDate: string;
  lastUsed?: string; // This will be calculated
  color: string;
}

export interface ApiConnection {
    id: string;
    exchange: 'Binance' | 'Coinbase' | 'Kraken';
    status: 'Connected' | 'Connection Error';
    lastSync: string;
    apiKey: string;
    apiSecret: string;
    passphrase?: string;
    permissions: ('Read' | 'Trade' | 'Withdraw')[];
    stats: {
        tradesImported: number;
        created: string;
    };
    error?: string;
}

export interface StatCardData {
  title: string;
  value: string;
  change?: string;
  changeType?: 'increase' | 'decrease';
  icon: ReactNode;
  iconBgColor: string;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}