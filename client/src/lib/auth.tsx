import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, clearToken, getToken, setToken } from './api.ts';
import type { Profile } from './types.ts';

interface AuthResponse {
  token: string;
  profile: Profile;
}

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: Record<string, unknown>) => Promise<void>;
  logout: () => void;
  setProfile: (profile: Profile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api<{ profile: Profile }>('/users/me')
      .then((data) => setProfileState(data.profile))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<AuthResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    setToken(data.token);
    setProfileState(data.profile);
  }, []);

  const register = useCallback(async (payload: Record<string, unknown>) => {
    const data = await api<AuthResponse>('/auth/register', {
      method: 'POST',
      auth: false,
      body: payload,
    });
    setToken(data.token);
    setProfileState(data.profile);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setProfileState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ profile, loading, login, register, logout, setProfile: setProfileState }),
    [profile, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
