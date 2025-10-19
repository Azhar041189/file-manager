'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import { insforge, User, Profile } from '@/lib/insforge';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data, error } = await insforge.auth.getCurrentUser();
      if (error) {
        console.error('Auth error:', error);
        setUser(null);
        setProfile(null);
      } else if (data) {
        setUser(data.user);
        setProfile(data.profile);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await insforge.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      if (data) {
        setUser(data.user);
        // Profile will be fetched automatically on next checkUser call
        await checkUser();
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await insforge.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      if (data) {
        setUser(data.user);
        await checkUser();
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    try {
      const { data, error } = await insforge.auth.signInWithOAuth({
        provider,
        redirectTo: window.location.origin,
        skipBrowserRedirect: true,
      });

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      if (data?.url) {
        window.location.href = data.url;
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signOut = async () => {
    try {
      await insforge.auth.signOut();
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const updateProfile = async (data: Partial<Profile>) => {
    try {
      const { data: profileData, error } = await insforge.auth.setProfile(data);

      if (error) {
        return { error: (error as any).message || 'An error occurred' };
      }

      if (profileData) {
        setProfile(profileData);
      }

      return {};
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        user,
        profile,
        loading,
        signIn,
        signUp,
        signInWithOAuth,
        signOut,
        updateProfile,
      }
    },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
