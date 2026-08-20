import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AdminAuthContextType {
  isAdminAuthenticated: boolean;
  adminUser: User | null;
  isLoading: boolean;
  loginAdmin: (credentials: { username: string; password: string }) => Promise<User>;
  logoutAdmin: () => Promise<void>;
  checkSession: () => Promise<boolean>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await api.checkAdminSession();
      if (res.authenticated && res.user) {
        setIsAdminAuthenticated(true);
        setAdminUser(res.user);
        return true;
      } else {
        setIsAdminAuthenticated(false);
        setAdminUser(null);
        return false;
      }
    } catch (e) {
      setIsAdminAuthenticated(false);
      setAdminUser(null);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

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
    <AdminAuthContext.Provider
      value={{
        isAdminAuthenticated,
        adminUser,
        isLoading,
        loginAdmin,
        logoutAdmin,
        checkSession
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
