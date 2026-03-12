import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultAdmin: User = {
  id: 'admin-1',
  username: 'admin',
  password: 'admin123',
  fullName: 'Administrator',
  role: 'admin',
  permissions: { dataEntry: true, printing: true, financialReports: true, fullAdmin: true },
};

const defaultVendor: User = {
  id: 'vendor-1',
  username: 'vendor@medlab.com',
  password: 'Vendor@2026',
  fullName: 'Vendor Manager',
  role: 'vendor',
  permissions: { dataEntry: true, printing: true, financialReports: true, fullAdmin: true },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Force login on first app open each session
    const sessionActive = sessionStorage.getItem('lms_session_active');
    if (!sessionActive) {
      localStorage.removeItem('lms_current_user');
      return;
    }
    const saved = localStorage.getItem('lms_current_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (username: string, password: string): boolean => {
    const users: User[] = JSON.parse(localStorage.getItem('lms_users') || '[]');
    const allUsers = [defaultAdmin, defaultVendor, ...users];
    const found = allUsers.find(u => u.username === username && u.password === password);
    if (found) {
      setUser(found);
      localStorage.setItem('lms_current_user', JSON.stringify(found));
      sessionStorage.setItem('lms_session_active', '1');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lms_current_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
