import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiRequest, setAuthToken, UserProfile } from '../services/api';

export type AuthResult = {
  success: boolean;
  message?: string;
  status?: number;
  timedOut?: boolean;
  endpoint?: string;
};

const ACCESS_TOKEN_KEY = 'rehome_access_token';
const REFRESH_TOKEN_KEY = 'rehome_refresh_token';
const USER_PROFILE_KEY = 'rehome_user_profile';

interface AuthSessionData {
  user?: unknown;
  accessToken?: string;
  refreshToken?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isGuest: boolean;
  selectedIntent: 'adopt' | 'rehome' | null;
  setSelectedIntent: (intent: 'adopt' | 'rehome' | null) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    preferredLanguage: 'en' | 'ta';
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const toUserProfile = (value: unknown): UserProfile | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<UserProfile> & { _id?: unknown };
  const id =
    typeof candidate.id === 'string'
      ? candidate.id
      : typeof candidate._id === 'string'
        ? candidate._id
        : null;

  if (!id || typeof candidate.fullName !== 'string' || typeof candidate.email !== 'string') {
    return null;
  }

  const roles = Array.isArray(candidate.roles)
    ? candidate.roles.filter((role): role is 'user' | 'admin' => role === 'user' || role === 'admin')
    : [];

  return {
    id,
    fullName: candidate.fullName,
    email: candidate.email,
    phone: typeof candidate.phone === 'string' ? candidate.phone : '',
    roles,
    city: typeof candidate.city === 'string' ? candidate.city : '',
    preferredLanguage: candidate.preferredLanguage === 'ta' ? 'ta' : 'en',
    avatarUrl: typeof candidate.avatarUrl === 'string' ? candidate.avatarUrl : null,
  };
};

const persistSession = async (
  accessToken: string,
  refreshToken: string,
  profile: UserProfile
) => {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    SecureStore.setItemAsync(USER_PROFILE_KEY, JSON.stringify(profile)),
  ]);
};

const clearSecureSession = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_PROFILE_KEY),
  ]);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedIntent, setSelectedIntent] = useState<'adopt' | 'rehome' | null>(null);

  const clearSessionState = () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    setIsGuest(true);
  };

  const applySession = (profile: UserProfile, accessToken: string) => {
    setUser(profile);
    setToken(accessToken);
    setAuthToken(accessToken);
    setIsGuest(false);
  };

  const authenticate = async (
    endpoint: string,
    body: unknown,
    fallbackMessage: string
  ): Promise<AuthResult> => {
    setIsLoading(true);

    try {
      const res = await apiRequest<AuthSessionData>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      if (!res.success || !res.data) {
        return {
          success: false,
          status: res.status,
          timedOut: res.timedOut,
          endpoint,
          message: res.message || fallbackMessage,
        };
      }

      const profile = toUserProfile(res.data.user);
      const accessToken = res.data.accessToken;
      const refreshToken = res.data.refreshToken;

      if (!profile || !accessToken || !refreshToken) {
        clearSessionState();
        return { success: false, message: 'Invalid authentication response. Please try again.' };
      }

      try {
        await persistSession(accessToken, refreshToken, profile);
      } catch {
        await clearSecureSession().catch(() => undefined);
        clearSessionState();
        return {
          success: false,
          status: res.status,
          endpoint,
          message: 'Unable to save your session securely. Please try again.',
        };
      }

      applySession(profile, accessToken);
      return { success: true, status: res.status, endpoint };
    } finally {
      setIsLoading(false);
    }
  };

  const login = (email: string, password: string) =>
    authenticate('/auth/login', { email, password }, 'Invalid email or password');

  const register = (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    preferredLanguage: 'en' | 'ta';
  }) => authenticate('/auth/register', data, 'Registration failed');

  const logout = async () => {
    clearSessionState();
    await clearSecureSession().catch(() => undefined);
    await apiRequest('/auth/logout', { method: 'POST' });
  };

  const continueAsGuest = () => {
    clearSessionState();
    void clearSecureSession().catch(() => undefined);
  };

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      setIsLoading(true);

      try {
        const accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

        if (!accessToken) {
          await clearSecureSession().catch(() => undefined);
          if (!cancelled) {
            clearSessionState();
            setIsLoading(false);
          }
          return;
        }

        setAuthToken(accessToken);
        const res = await apiRequest<unknown>('/auth/me');
        const profile = res.success ? toUserProfile(res.data) : null;

        if (!res.success || !profile) {
          await clearSecureSession().catch(() => undefined);
          if (!cancelled) {
            clearSessionState();
            setIsLoading(false);
          }
          return;
        }

        if (!cancelled) {
          setToken(accessToken);
          setUser(profile);
          setIsGuest(false);
          setIsLoading(false);
        }
      } catch {
        await clearSecureSession().catch(() => undefined);
        if (!cancelled) {
          clearSessionState();
          setIsLoading(false);
        }
      }
    };

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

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
