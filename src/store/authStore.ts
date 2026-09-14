import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import { COOKIE_STORAGE_KEY } from '../api/client';
import { User, Store, Organization } from '../types';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  user: User | null;
  stores: Store[];
  organizations: Organization[];
  currentStore: Store | null;
  login: (u: string, p: string) => Promise<boolean>;
  enterDemoMode: (roleName: string) => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  switchStore: (s: Store) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  isLoading: false,
  errorMessage: null,
  user: null,
  stores: [],
  organizations: [],
  currentStore: null,

  login: async (username, password) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const result = await authApi.login(username, password);

      if (!result.success) {
        set({
          isLoading: false,
          isAuthenticated: false,
          errorMessage: result.error || 'Authentication failed. Please check credentials.',
        });
        return false;
      }

      let userObj: User = { username };
      try {
        const profile = await authApi.getCurrentUser();
        if (profile) userObj = { ...userObj, ...profile };
      } catch {}

      let storeList: Store[] = [];
      try {
        storeList = await authApi.getMyStores();
      } catch {}

      if (storeList.length === 0) {
        storeList = [{ id: 1, name: 'Main Branch Outlet' }];
      }

      set({
        isAuthenticated: true,
        user: userObj,
        stores: storeList,
        currentStore: storeList[0] || null,
        isLoading: false,
        errorMessage: null,
      });
      return true;
    } catch (error: any) {
      set({
        isLoading: false,
        isAuthenticated: false,
        errorMessage: error?.message || 'Network error occurred.',
      });
      return false;
    }
  },

  enterDemoMode: (roleName: string) => {
    set({
      isAuthenticated: true,
      isLoading: false,
      errorMessage: null,
      user: {
        username: `demo.${roleName.toLowerCase()}@maxtheservice.com`,
        role: `${roleName} Manager`,
      },
      stores: [
        { id: 101, name: 'Karachi Central Store' },
        { id: 102, name: 'North Nazimabad Branch' },
      ],
      currentStore: { id: 101, name: 'Karachi Central Store' },
    });
  },

  logout: async () => {
    await authApi.logout();
    set({
      isAuthenticated: false,
      user: null,
      stores: [],
      currentStore: null,
      errorMessage: null,
    });
  },

  checkSession: async () => {
    try {
      // Only verify session if a cookie has been previously saved
      const savedCookie = await AsyncStorage.getItem(COOKIE_STORAGE_KEY);
      if (!savedCookie) {
        set({ isAuthenticated: false, user: null });
        return;
      }
      const profile = await authApi.getCurrentUser();
      if (profile) {
        set({ isAuthenticated: true, user: profile });
      }
    } catch {
      set({ isAuthenticated: false, user: null });
    }
  },

  switchStore: async (store: Store) => {
    try {
      await authApi.switchStore(store.id);
      set({ currentStore: store });
    } catch (e) {
      console.warn('Failed to switch store', e);
    }
  },
}));
