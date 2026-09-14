import { apiClient } from './client';
import { DashboardStats, DashboardChartData } from '../types';

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats | null> => {
    const res = await apiClient.get('/getBusinessDashboardStats');
    if (res.data && res.data.status === 'SUCCESS' && res.data.object) {
      return res.data.object as DashboardStats;
    }
    return null;
  },

  getChartData: async (): Promise<DashboardChartData | null> => {
    const res = await apiClient.get('/getDashboardChartData');
    if (res.data && res.data.status === 'SUCCESS' && res.data.object) {
      return res.data.object as DashboardChartData;
    }
    return null;
  },

  getCategoryCounts: async () => {
    const res = await apiClient.get('/getCategoryCounts');
    return res.data;
  },
};
