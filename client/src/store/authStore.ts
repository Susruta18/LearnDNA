import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  badges: string[];
  preferences: { theme: string; notifications: boolean };
  onboardingCompleted: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  setToken: (token: string) => void;
  clearError: () => void;
}

// ─── Local Demo "Database" ─────────────────────────────────────────────────
// Stored in localStorage so it persists between refreshes without any backend.
const LOCAL_USERS_KEY = 'learndna_local_users';

function getLocalUsers(): Array<{ email: string; password: string; user: User }> {
  try { return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]'); } catch { return []; }
}
function saveLocalUsers(users: Array<{ email: string; password: string; user: User }>) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}
function makeDemoUser(name: string, email: string, isDemo = false): User {
  return {
    _id: `local_${Date.now()}`,
    name,
    email,
    avatar: '',
    role: 'student',
    plan: isDemo ? 'premium' : 'free',
    xp: isDemo ? 9800 : 0,
    level: isDemo ? 22 : 1,
    streak: isDemo ? 14 : 0,
    longestStreak: isDemo ? 34 : 0,
    badges: isDemo ? ['🔥', '🧠', '⚡', '🌙', '🎯'] : [],
    preferences: { theme: 'dark', notifications: true },
    onboardingCompleted: isDemo,
  };
}

// Seed the demo account once
(function seedDemo() {
  const users = getLocalUsers();
  if (!users.find(u => u.email === 'demo@learndna.ai')) {
    users.push({ email: 'demo@learndna.ai', password: 'Demo1234!', user: makeDemoUser('Demo User', 'demo@learndna.ai', true) });
    saveLocalUsers(users);
  }
})();

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          // Try real backend first
          const { data } = await axios.post(`${API_URL}/api/auth/login`, { email, password }, { timeout: 4000 });
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          // If backend is unreachable, fall back to local demo mode
          const isNetworkError = !err.response || err.code === 'ECONNABORTED' || err.code === 'ERR_NETWORK';
          if (isNetworkError) {
            const users = getLocalUsers();
            const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
            if (found) {
              const localToken = `local_${btoa(email)}_${Date.now()}`;
              set({ user: found.user, token: localToken, isAuthenticated: true, isLoading: false });
              return;
            }
            set({ error: 'Invalid email or password', isLoading: false });
            throw new Error('Invalid credentials');
          }
          set({ error: err.response?.data?.error || 'Login failed', isLoading: false });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          // Try real backend first
          const { data } = await axios.post(`${API_URL}/api/auth/register`, { name, email, password }, { timeout: 4000 });
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          // If backend is unreachable, register locally
          const isNetworkError = !err.response || err.code === 'ECONNABORTED' || err.code === 'ERR_NETWORK';
          if (isNetworkError) {
            const users = getLocalUsers();
            if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
              set({ error: 'An account with this email already exists', isLoading: false });
              throw new Error('Email taken');
            }
            const newUser = makeDemoUser(name, email, false);
            users.push({ email, password, user: newUser });
            saveLocalUsers(users);
            const localToken = `local_${btoa(email)}_${Date.now()}`;
            set({ user: newUser, token: localToken, isAuthenticated: true, isLoading: false });
            return;
          }
          set({ error: err.response?.data?.error || 'Registration failed', isLoading: false });
          throw err;
        }
      },

      logout: () => {
        delete axios.defaults.headers.common['Authorization'];
        set({ user: null, token: null, isAuthenticated: false });
      },

      updateUser: (data) => {
        set(state => ({ user: state.user ? { ...state.user, ...data } : null }));
      },

      setToken: (token) => {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        set({ token });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'learndna-auth',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// Restore axios header on page reload
const token = useAuthStore.getState().token;
if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
