import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import type { User } from './types';

// This is a mock hashing function. In a real app, use a library like bcrypt.
const simpleHash = (s: string) => {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    const char = s.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash.toString();
};

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  signup: (userData: Omit<User, 'id'> & { password: string }) => Promise<void>;
  logout: () => void;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set admin credentials on initial load.
    try {
      const adminId = 'b338d1d8-e87b-4225-afc9-eb8de8be9377';

      let allUsers = JSON.parse(localStorage.getItem('users') || '{}');
      if (typeof allUsers !== 'object' || allUsers === null || Array.isArray(allUsers)) {
          allUsers = {}; // Reset if not a valid key-value object
      }

      // Preserve existing non-critical admin data, but enforce core credentials
      const existingAdmin = allUsers[adminId] || {};
      allUsers[adminId] = {
        ...existingAdmin,
        id: adminId,
        firstName: 'Admin',
        lastName: 'User',
        username: 'admin',
        email: 'admin@crypto.com',
        avatar: existingAdmin.avatar || `https://i.pravatar.cc/96?u=${adminId}`,
        is2FAEnabled: false,
      };
      
      let allPasswords = JSON.parse(localStorage.getItem('passwords') || '{}');
      if (typeof allPasswords !== 'object' || allPasswords === null || Array.isArray(allPasswords)) {
        allPasswords = {}; // Reset if not a valid key-value object
      }

      allPasswords[adminId] = simpleHash('1234');

      localStorage.setItem('users', JSON.stringify(allUsers));
      localStorage.setItem('passwords', JSON.stringify(allPasswords));
    } catch (e) {
      console.error("Failed to setup admin user due to localStorage error:", e);
    }
    
    // --- CHECK SESSION and LOAD USER ---
    const loadUserFromSession = () => {
      try {
        const loggedInUserId = localStorage.getItem('loggedInUser');
        if (loggedInUserId) {
          const users = JSON.parse(localStorage.getItem('users') || '{}');
          const cachedUser = users[loggedInUserId];
          if(cachedUser) {
            setCurrentUser(cachedUser);
          } else {
             localStorage.removeItem('loggedInUser');
          }
        }
      } catch (e) {
        console.error("Error loading user from session:", e);
        localStorage.removeItem('loggedInUser');
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    loadUserFromSession();
  }, []);


  const login = async (identifier: string, password: string): Promise<void> => {
    // Aggressive fix: Ensure admin credentials are correct in localStorage before attempting to log in.
    // This prevents failures from data being overwritten by API calls in a previous session.
    const adminId = 'b338d1d8-e87b-4225-afc9-eb8de8be9377';
    try {
        let allUsers = JSON.parse(localStorage.getItem('users') || '{}');
        let allPasswords = JSON.parse(localStorage.getItem('passwords') || '{}');

        // Get existing user data to preserve non-critical fields, or create a new object.
        const adminUser = allUsers[adminId] || {
            id: adminId,
            firstName: 'Admin',
            lastName: 'User',
            avatar: `https://i.pravatar.cc/96?u=${adminId}`
        };

        // Enforce the correct, immutable credentials.
        adminUser.username = 'admin';
        adminUser.email = 'admin@crypto.com';
        allPasswords[adminId] = simpleHash('1234');

        allUsers[adminId] = adminUser;

        localStorage.setItem('users', JSON.stringify(allUsers));
        localStorage.setItem('passwords', JSON.stringify(allPasswords));
    } catch (e) {
        console.error("Failed to reset admin credentials during login", e);
    }
    
    const allUsers = JSON.parse(localStorage.getItem('users') || '{}');
    const allPasswords = JSON.parse(localStorage.getItem('passwords') || '{}');
    
    const user = Object.values(allUsers).find(
      (u: any) => u.username === identifier || u.email === identifier
    ) as User | undefined;

    if (user && allPasswords[user.id] === simpleHash(password)) {
        setCurrentUser(user);
        localStorage.setItem('loggedInUser', user.id);
        return Promise.resolve();
    } else {
      return Promise.reject(new Error('Invalid username/email or password'));
    }
  };

  const signup = async (userData: Omit<User, 'id'> & { password: string }): Promise<void> => {
    const allUsers = JSON.parse(localStorage.getItem('users') || '{}');
    const allPasswords = JSON.parse(localStorage.getItem('passwords') || '{}');

    const usernameExists = Object.values(allUsers).some((u: any) => u.username === userData.username);
    const emailExists = Object.values(allUsers).some((u: any) => u.email === userData.email);

    if (usernameExists) return Promise.reject(new Error('Username already taken'));
    if (emailExists) return Promise.reject(new Error('Email already registered'));

    const newId = crypto.randomUUID();
    const newUser: User = {
      id: newId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      username: userData.username,
      email: userData.email,
      avatar: userData.avatar || `https://i.pravatar.cc/96?u=${newId}`,
      is2FAEnabled: false,
    };

    allUsers[newId] = newUser;
    allPasswords[newId] = simpleHash(userData.password);

    localStorage.setItem('users', JSON.stringify(allUsers));
    localStorage.setItem('passwords', JSON.stringify(allPasswords));
    
    setCurrentUser(newUser);
    localStorage.setItem('loggedInUser', newId);

    return Promise.resolve();
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('loggedInUser');
  };
  
  const updateUser = (userData: User) => {
    const allUsers = JSON.parse(localStorage.getItem('users') || '{}');
    allUsers[userData.id] = userData;
    localStorage.setItem('users', JSON.stringify(allUsers));
    setCurrentUser(userData);
  }

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
