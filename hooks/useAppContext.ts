
import { useContext } from 'react';
// FIX: Import AppContext and AppContextType from AppContext.tsx
import { AppContext, AppContextType } from '../AppContext';

// FIX: Centralize the hook implementation here with proper typing and checks.
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
