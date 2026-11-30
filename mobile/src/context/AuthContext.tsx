import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, setAuthToken, UserProfile } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isGuest: boolean;
  selectedIntent: 'adopt' | 'rehome' | null;
  setSelectedIntent: (intent: 'adopt' | 'rehome' | null) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    preferredLanguage: 'en' | 'ta';
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedIntent, setSelectedIntent] = useState<'adopt' | 'rehome' | null>(null);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (res.success && res.data) {
        const { user: userProfile, accessToken } = res.data;
        setUser(userProfile);
        setToken(accessToken);
        setAuthToken(accessToken);
        setIsGuest(false);
        return { success: true };
      }

      return { success: false, message: res.message || 'Invalid email or password' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    preferredLanguage: 'en' | 'ta';
  }) => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (res.success && res.data) {
        const { user: userProfile, accessToken } = res.data;
        setUser(userProfile);
        setToken(accessToken);
        setAuthToken(accessToken);
        setIsGuest(false);
        return { success: true };
      }

      return { success: false, message: res.message || 'Registration failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    setIsGuest(true);
    await apiRequest('/auth/logout', { method: 'POST' });
  };

  const continueAsGuest = () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    setIsGuest(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isGuest,
        selectedIntent,
        setSelectedIntent,
        login,
        register,
        logout,
        continueAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
