const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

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

export interface ApiResult<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  timedOut?: boolean;
}

const DEFAULT_TIMEOUT_MS = 20000;
const AUTH_TIMEOUT_MS = 45000;

const getTimeoutMs = (endpoint: string, options: RequestInit & { timeoutMs?: number }) => {
  if (typeof options.timeoutMs === 'number' && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0) {
    return options.timeoutMs;
  }
  return endpoint.startsWith('/auth/') ? AUTH_TIMEOUT_MS : DEFAULT_TIMEOUT_MS;
};

export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<ApiResult<T>> => {
  if (!API_BASE_URL) {
    return {
      success: false,
      message: 'API base URL is not configured. Set EXPO_PUBLIC_API_URL for this build.',
    };
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const path =
    API_BASE_URL.endsWith('/api') && normalizedEndpoint.startsWith('/api/')
      ? normalizedEndpoint.slice(4)
      : normalizedEndpoint;
  const url = `${API_BASE_URL}${path}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };

  if (isFormData) {
    for (const key of Object.keys(headers)) {
      if (key.toLowerCase() === 'content-type') {
        delete headers[key];
      }
    }
  } else if (options.body) {
    const hasContentType = Object.keys(headers).some((key) => key.toLowerCase() === 'content-type');
    if (!hasContentType) {
      headers['Content-Type'] = 'application/json';
    }
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const controller = new AbortController();
  const timeoutMs = getTimeoutMs(normalizedEndpoint, options);
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();

  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const { timeoutMs: _timeoutMs, ...fetchOptions } = options;
    const res = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });

    const rawText = await res.text();
    let payload: any;

    try {
      payload = rawText ? JSON.parse(rawText) : {};
    } catch {
      return {
        success: false,
        status: res.status,
        message: 'Invalid response from server.',
      };
    }

    const message = typeof payload?.message === 'string' ? payload.message : undefined;

    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: message || `Request failed with status ${res.status}`,
      };
    }

    return {
      success: true,
      status: res.status,
      data: payload?.data ?? payload,
      message,
    };
  } catch {
    if (controller.signal.aborted && !options.signal?.aborted) {
      return {
        success: false,
        timedOut: true,
        message:
          normalizedEndpoint.startsWith('/auth/')
            ? 'The server is taking too long to respond. This can happen during startup; please wait a moment and try again.'
            : 'Request timed out. Please check your connection and try again.',
      };
    }

    return {
      success: false,
      message: 'Unable to connect to ReHome Care server. Please check your network.',
    };
  } finally {
    clearTimeout(timeoutId);
    if (options.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
};
