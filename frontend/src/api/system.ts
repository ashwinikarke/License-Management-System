import api from '@/lib/axios';

export interface SystemStatus {
  success: boolean;
  status: 'operational' | 'degraded' | 'maintenance' | 'offline';
  message: string;
  timestamp: string;
  services: {
    database: 'operational' | 'degraded' | 'error';
    api: 'operational' | 'degraded' | 'error';
  };
  error?: string;
}

export const systemApi = {
  // Get system health status
  getHealthStatus: async (): Promise<SystemStatus> => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error: any) {
      // If the request fails, return offline status
      return {
        success: false,
        status: 'offline',
        message: 'Unable to connect to server',
        timestamp: new Date().toISOString(),
        services: {
          database: 'error',
          api: 'error'
        },
        error: error.message || 'Network error'
      };
    }
  },

  // Toggle maintenance mode (for testing)
  toggleMaintenanceMode: async (enabled: boolean): Promise<{ success: boolean; message: string; maintenanceMode: boolean }> => {
    const response = await api.post('/health/maintenance', { enabled });
    return response.data;
  }
};
