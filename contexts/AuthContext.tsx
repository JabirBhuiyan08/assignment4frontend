'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthSession, UserRole } from '@/types';
import { authClient } from '@/lib/auth';

interface AuthContextType {
  user: AuthSession | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user session
  const refreshUser = async () => {
    try {
      const session = await authClient.getSession();
      if (session?.data?.session && session?.data?.user) {
      const userData = session.data.user as Record<string, unknown>;
      setUser({
        user: {
          id: userData.id as string,
          name: (userData.name as string) || '',
          email: userData.email as string,
          role: (userData.role as UserRole) || 'STUDENT',
          phone: (userData.phone as string) || '',
          emailVerified: userData.emailVerified ? new Date(userData.emailVerified as string) : undefined,
          createdAt: userData.createdAt ? new Date(userData.createdAt as string) : new Date(),
          image: (userData.image as string) || undefined,
        },
        session: {
          id: session.data.session.id,
          expiresAt: new Date(session.data.session.expiresAt),
          token: session.data.session.token,
        }
      });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Session fetch error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser();
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authClient.signIn.email({ email, password });
    if (response?.error) {
      throw new Error(response.error.message || 'Login failed');
    }
    await refreshUser();
  };

   const register = async (name: string, email: string, password: string, role: UserRole) => {
     const response = await authClient.signUp.email({
       email,
       password,
       name,
     });
     if (response?.error) {
       throw new Error(response.error.message || 'Registration failed');
     }
     // Update user with role after registration
     await refreshUser();
   };

  const logout = async () => {
    await authClient.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper hooks
export function useRequireAuth(requiredRole?: UserRole) {
  const { user, loading } = useAuth();

  const isAuthorized = React.useMemo(() => {
    if (loading) return false;
    if (!user) return false;
    if (requiredRole && user.user.role !== requiredRole && user.user.role !== 'ADMIN') {
      return false;
    }
    return true;
  }, [user, loading, requiredRole]);

  return { user, isAuthorized, loading };
}
