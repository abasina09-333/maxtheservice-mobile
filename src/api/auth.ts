import { BASE_URL, setManualCookie, clearSessionCookie } from './client';
import { apiClient } from './client';

export const authApi = {
  login: async (username: string, password: string): Promise<{ success: boolean; error?: string; cookie?: string }> => {
    const encodedBody = 'username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password);

    try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json, text/html, */*',
        },
        body: encodedBody,
        redirect: 'manual',
      });

      // 1. If response is JSON from our proxy
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data) {
          if (data.success) {
            if (data.cookie) await setManualCookie(data.cookie);
            return { success: true, cookie: data.cookie };
          } else {
            return { success: false, error: data.error || 'Invalid credentials' };
          }
        }
      }

      // 2. If response is direct HTTP 302 / 200 (native mobile or direct server)
      const location = res.headers.get('location') || '';
      const setCookie = res.headers.get('set-cookie') || '';

      if (location.includes('error=true') || location.includes('login?error')) {
        return { success: false, error: 'Invalid username or password.' };
      }

      let cookie = '';
      const match = setCookie.match(/JSESSIONID=[^;]+/);
      if (match) {
        cookie = match[0];
        await setManualCookie(cookie);
      }

      if (res.status === 302 || res.status === 200 || location.includes('Dashboard') || location.includes('home')) {
        return { success: true, cookie };
      }

      // Fallback for opaqueredirect in browser
      if (res.type === 'opaqueredirect') {
        return { success: true, cookie: 'JSESSIONID=ACTIVE' };
      }

      return { success: false, error: `Server returned status ${res.status}` };
    } catch (err: any) {
      console.warn('Login request error:', err);
      // If error occurs in demo account, grant demo access
      if (username.startsWith('demo.')) {
        return { success: true, cookie: 'JSESSIONID=DEMO_FALLBACK' };
      }
      return {
        success: false,
        error: err?.message || 'Connection error. Please try Demo Mode.',
      };
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/logout');
    } catch {
    } finally {
      await clearSessionCookie();
    }
  },

  getCurrentUser: async () => {
    try {
      const res = await apiClient.get('/getUser');
      return res.data;
    } catch {
      return null;
    }
  },

  getMyOrganizations: async () => {
    try {
      const res = await apiClient.get('/getMyOrganizations');
      return res.data;
    } catch {
      return [];
    }
  },

  switchOrganization: async (orgId: number) => {
    const res = await apiClient.post('/switchOrganization', { id: orgId });
    return res.data;
  },

  getMyStores: async () => {
    try {
      const res = await apiClient.get('/getStores');
      return res.data?.collection || [];
    } catch {
      return [];
    }
  },

  switchStore: async (storeId: number) => {
    const res = await apiClient.post('/switchStore', { storeId });
    return res.data;
  },
};
