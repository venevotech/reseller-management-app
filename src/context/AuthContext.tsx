import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  // Reseller State
  isResellerAuthenticated: boolean;
  resellerUser: User | null;
  loginReseller: (credentials: { identifier?: string; phone?: string; email?: string; name?: string; password?: string }) => Promise<User>;
  logoutReseller: () => Promise<void>;
  setDirectReseller: (user: User) => void;

  // Admin State
  isAdminAuthenticated: boolean;
  adminUser: User | null;
  loginAdmin: (credentials: { username: string; password: string }) => Promise<User>;
  logoutAdmin: () => Promise<void>;

  // Global Loading
  isLoading: boolean;
  checkAllSessions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isResellerAuthenticated, setIsResellerAuthenticated] = useState<boolean>(false);
  const [resellerUser, setResellerUser] = useState<User | null>(null);

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkAllSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Check Admin Session
      const adminRes = await api.checkAdminSession();
      if (adminRes.authenticated && adminRes.user) {
        setIsAdminAuthenticated(true);
        setAdminUser(adminRes.user);
      } else {
        setIsAdminAuthenticated(false);
        setAdminUser(null);
      }

      // 2. Check Reseller Session
      const resellerRes = await api.checkResellerSession();
      if (resellerRes.authenticated && resellerRes.user && resellerRes.user.status === 'active') {
        setIsResellerAuthenticated(true);
        setResellerUser(resellerRes.user);
      } else {
        // If not logged in, check if default active reseller exists in local store or initialize
        const cachedUser = typeof localStorage !== 'undefined' ? localStorage.getItem('reseller_user') : null;
        if (cachedUser) {
          try {
            const parsed = JSON.parse(cachedUser);
            if (parsed && parsed.role === 'reseller' && parsed.status === 'active') {
              setIsResellerAuthenticated(true);
              setResellerUser(parsed);
            } else {
              setIsResellerAuthenticated(false);
              setResellerUser(null);
            }
          } catch (e) {
            setIsResellerAuthenticated(false);
            setResellerUser(null);
          }
        } else {
          setIsResellerAuthenticated(false);
          setResellerUser(null);
        }
      }
    } catch (e) {
      console.warn('Session verification error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAllSessions();
  }, [checkAllSessions]);

  // Reseller Login
  const loginReseller = async (credentials: { identifier?: string; phone?: string; email?: string; name?: string; password?: string }): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.resellerLogin(credentials);
      if (res.success && res.user) {
        if (res.user.role !== 'reseller') {
          throw new Error('This account has Administrator privileges. Please use the Admin Login portal at /admin/login.');
        }
        if (res.user.status === 'disabled') {
          throw new Error('Account deactivated. Please contact your system Administrator.');
        }
        setIsResellerAuthenticated(true);
        setResellerUser(res.user);
        return res.user;
      }
      throw new Error('Reseller authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Reseller Logout
  const logoutReseller = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await api.resellerLogout();
    } finally {
      setIsResellerAuthenticated(false);
      setResellerUser(null);
      setIsLoading(false);
    }
  };

  const setDirectReseller = (user: User) => {
    if (user.role === 'reseller' && user.status === 'active') {
      setIsResellerAuthenticated(true);
      setResellerUser(user);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('reseller_user', JSON.stringify(user));
      }
    }
  };

  // Admin Login
  const loginAdmin = async (credentials: { username: string; password: string }): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.adminLogin(credentials);
      if (res.success && res.user) {
        setIsAdminAuthenticated(true);
        setAdminUser(res.user);
        return res.user;
      }
      throw new Error('Invalid username or password');
    } finally {
      setIsLoading(false);
    }
  };

  // Admin Logout
  const logoutAdmin = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await api.adminLogout();
    } finally {
      setIsAdminAuthenticated(false);
      setAdminUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isResellerAuthenticated,
        resellerUser,
        loginReseller,
        logoutReseller,
        setDirectReseller,
        isAdminAuthenticated,
        adminUser,
        loginAdmin,
        logoutAdmin,
        isLoading,
        checkAllSessions
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useResellerAuth = () => {
  const { isResellerAuthenticated, resellerUser, loginReseller, logoutReseller, setDirectReseller, isLoading } = useAuth();
  return { isResellerAuthenticated, resellerUser, loginReseller, logoutReseller, setDirectReseller, isLoading };
};

export const useAdminAuth = () => {
  const { isAdminAuthenticated, adminUser, loginAdmin, logoutAdmin, isLoading } = useAuth();
  return { isAdminAuthenticated, adminUser, loginAdmin, logoutAdmin, isLoading };
};
