import React from 'react';
import type { Page } from '../App';
import { DashboardIcon, TradesIcon, StatisticsIcon, StrategyIcon, APIsIcon, SettingsIcon, ArrowRightOnRectangleIcon } from '../constants';
import { useLocale } from '../LocaleContext';
import { useAuth } from '../AuthContext';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const NavItem: React.FC<{
  pageName: Page;
  activePage: Page;
  setActivePage: (page: Page) => void;
  setIsOpen: (isOpen: boolean) => void;
  children: React.ReactNode;
}> = ({ pageName, activePage, setActivePage, setIsOpen, children }) => {
  const isActive = activePage === pageName;
  return (
    <li>
      <button
        onClick={() => {
            setActivePage(pageName);
            setIsOpen(false);
        }}
        className={`flex items-center w-full p-3 my-1 rounded-lg transition-colors duration-200 ${
          isActive ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
        }`}
      >
        {children}
      </button>
    </li>
  );
};


const SidebarContent: React.FC<Omit<SidebarProps, 'isOpen'>> = ({ activePage, setActivePage, setIsOpen }) => {
    const { t } = useLocale();
    const { currentUser, logout } = useAuth();
    
    if (!currentUser) return null;

    return (
    <>
        <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-cyan-400/20 rounded-lg">
            <svg className="w-8 h-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
            </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{t('app.title')}</h1>
        </div>

        <nav className="flex-1">
            <ul>
            <NavItem pageName="Dashboard" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <DashboardIcon className="w-5 h-5 mr-3" /> {t('sidebar.dashboard')}
            </NavItem>
            <NavItem pageName="Trades" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <TradesIcon className="w-5 h-5 mr-3" /> {t('sidebar.trades')}
            </NavItem>
            <NavItem pageName="Statistics" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <StatisticsIcon className="w-5 h-5 mr-3" /> {t('sidebar.statistics')}
            </NavItem>
            <NavItem pageName="Strategy" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <StrategyIcon className="w-5 h-5 mr-3" /> {t('sidebar.strategy')}
            </NavItem>
            <NavItem pageName="APIs" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <APIsIcon className="w-5 h-5 mr-3" /> {t('sidebar.apis')}
            </NavItem>
            <NavItem pageName="Settings" activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen}>
                <SettingsIcon className="w-5 h-5 mr-3" /> {t('sidebar.settings')}
            </NavItem>
            </ul>
        </nav>

        <div className="mt-auto border-t border-gray-700 pt-4">
            <div className="flex items-center">
                <img
                    src={currentUser.avatar || `https://i.pravatar.cc/96?u=${currentUser.id}`}
                    alt="User avatar"
                    className="w-10 h-10 rounded-full object-cover"
                />
                <div className="ml-3 flex-1">
                    <p className="font-semibold text-sm">{currentUser.firstName} {currentUser.lastName}</p>
                    <p className="text-xs text-gray-400">{currentUser.email}</p>
                </div>
                <button onClick={logout} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg" aria-label="Log out">
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    </>
    );
};
const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, isOpen, setIsOpen }) => {
  return (
      <>
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white p-4 shrink-0">
            <SidebarContent activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen} />
        </aside>

        {/* Mobile Sidebar */}
        <div className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)}></div>
            {/* Panel */}
            <aside className={`relative flex flex-col w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white p-4 h-full transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <SidebarContent activePage={activePage} setActivePage={setActivePage} setIsOpen={setIsOpen} />
            </aside>
        </div>
      </>
  );
};

export default Sidebar;