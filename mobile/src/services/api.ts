const RAW_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = () => authToken;

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roles: ('user' | 'admin')[];
  city: string;
  preferredLanguage: 'en' | 'ta';
  avatarUrl?: string | null;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    user: UserProfile;
    accessToken: string;
    refreshToken: string;
  };
}

export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string }> => {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const path =
    API_BASE_URL.endsWith('/api') && normalizedEndpoint.startsWith('/api/')
      ? normalizedEndpoint.slice(4)
      : normalizedEndpoint;
  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: data.message || `Request failed with status ${res.status}`,
      };
    }

    return {
      success: true,
      data: data.data || data,
      message: data.message,
    };
  } catch (error: any) {
    // If backend is unreachable or physical device network error
    return {
      success: false,
      message: error.message || 'Unable to connect to ReHome Care server. Please check your network.',
    };
  }
};
