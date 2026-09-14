import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const COOKIE_STORAGE_KEY = '@maxtheservice_session_cookie';

// In web browser (localhost), route through the Metro proxy to bypass browser CORS.
// On native iOS and Android (Expo Go / standalone), call the backend directly.
export const BASE_URL = Platform.OS === 'web'
  ? (typeof window !== 'undefined' ? `${window.location.origin}/api-proxy` : '/api-proxy')
  : 'https://www.maxtheservice.com';

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'User-Agent': 'MaxTheService-Mobile/1.0',
  },
  validateStatus: (status) => status >= 200 && status < 400,
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  try {
    const savedCookie = await AsyncStorage.getItem(COOKIE_STORAGE_KEY);
    if (savedCookie) {
      config.headers = config.headers || {};
      config.headers['Cookie'] = savedCookie;
    }
  } catch (error) {
    console.warn('Failed to read session cookie', error);
  }
  return config;
});

apiClient.interceptors.response.use(async (response) => {
  const setCookieHeader = response.headers['set-cookie'];
  if (setCookieHeader) {
    const cookieStr = Array.isArray(setCookieHeader) ? setCookieHeader.join('; ') : setCookieHeader;
    const jsessionMatch = cookieStr.match(/JSESSIONID=[^;]+/);
    if (jsessionMatch) {
      await AsyncStorage.setItem(COOKIE_STORAGE_KEY, jsessionMatch[0]);
    }
  }
  return response;
}, (error) => {
  return Promise.reject(error);
});

export const clearSessionCookie = async () => {
  await AsyncStorage.removeItem(COOKIE_STORAGE_KEY);
};

export const setManualCookie = async (cookie: string) => {
  await AsyncStorage.setItem(COOKIE_STORAGE_KEY, cookie);
};
