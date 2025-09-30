import api from '@/lib/axios';
import { 
  CustomerSubscriptionResponse,
  SubscriptionRequest,
  ApiResponse,
  PaginatedResponse,
  SubscriptionPack
} from '@/types/api';

export const customerApi = {
  // Get current subscription
  getCurrentSubscription: async (): Promise<CustomerSubscriptionResponse> => {
    const response = await api.get('/api/v1/customer/subscription');
    return response.data;
  },

  // Request new subscription
  requestSubscription: async (data: SubscriptionRequest): Promise<ApiResponse> => {
    const response = await api.post('/api/v1/customer/subscription', data);
    return response.data;
  },

  // Deactivate current subscription
  deactivateSubscription: async (): Promise<ApiResponse> => {
    const response = await api.delete('/api/v1/customer/subscription');
    return response.data;
  },

  // Get subscription history
  getSubscriptionHistory: async (params?: {
    page?: number;
    limit?: number;
    sort?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<any[]>> => {
    const response = await api.get('/api/v1/customer/subscription-history', { params });
    return response.data;
  },

  // Get available subscription packs (customer view)
  getAvailableSubscriptionPacks: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<SubscriptionPack[]>> => {
    const response = await api.get('/api/v1/customer/available-packs', { params });
    return response.data;
  },

  // Get customer profile
  getProfile: async (): Promise<{ customer: any }> => {
    const response = await api.get('/api/v1/customer/profile');
    return response.data;
  },

  // Update customer profile
  updateProfile: async (data: { name?: string; phone?: string }): Promise<ApiResponse> => {
    const response = await api.put('/api/v1/customer/profile', data);
    return response.data;
  },
};
