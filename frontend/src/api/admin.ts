import api from '@/lib/axios';
import { 
  DashboardData, 
  Customer, 
  SubscriptionPack, 
  Subscription,
  PaginatedResponse,
  ApiResponse,
  CustomerCreateRequest,
  CustomerUpdateRequest,
  SubscriptionPackCreateRequest,
  SubscriptionPackUpdateRequest,
  AssignSubscriptionRequest
} from '@/types/api';

export const adminApi = {
  // Dashboard
  getDashboard: async (): Promise<{ data: DashboardData }> => {
    const response = await api.get('/api/v1/admin/dashboard', {
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });
    return response.data;
  },

  // Customer Management
  getCustomers: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<Customer[]>> => {
    const response = await api.get('/api/v1/admin/customers', { params });
    return response.data;
  },

  createCustomer: async (data: CustomerCreateRequest): Promise<{ customer: Customer }> => {
    const response = await api.post('/api/v1/admin/customers', data);
    return response.data;
  },

  getCustomer: async (id: number): Promise<{ customer: Customer }> => {
    const response = await api.get(`/api/v1/admin/customers/${id}`);
    return response.data;
  },

  updateCustomer: async (id: number, data: CustomerUpdateRequest): Promise<{ customer: Customer }> => {
    const response = await api.put(`/api/v1/admin/customers/${id}`, data);
    return response.data;
  },

  deleteCustomer: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/api/v1/admin/customers/${id}`);
    return response.data;
  },

  // Subscription Pack Management
  getSubscriptionPacks: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<SubscriptionPack[]>> => {
    const response = await api.get('/api/v1/admin/subscription-packs', { params });
    return response.data;
  },

  createSubscriptionPack: async (data: SubscriptionPackCreateRequest): Promise<{ pack: SubscriptionPack }> => {
    const response = await api.post('/api/v1/admin/subscription-packs', data);
    return response.data;
  },

  updateSubscriptionPack: async (id: number, data: SubscriptionPackUpdateRequest): Promise<{ pack: SubscriptionPack }> => {
    const response = await api.put(`/api/v1/admin/subscription-packs/${id}`, data);
    return response.data;
  },

  deleteSubscriptionPack: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/api/v1/admin/subscription-packs/${id}`);
    return response.data;
  },

  // Subscription Management
  getSubscriptions: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<Subscription[]>> => {
    const response = await api.get('/api/v1/admin/subscriptions', { params });
    return response.data;
  },

  approveSubscription: async (id: number): Promise<ApiResponse> => {
    const response = await api.post(`/api/v1/admin/subscriptions/${id}/approve`);
    return response.data;
  },

  activateSubscription: async (id: number): Promise<ApiResponse> => {
    const response = await api.post(`/api/v1/admin/subscriptions/${id}/activate`);
    return response.data;
  },

  reactivateSubscription: async (id: number): Promise<ApiResponse> => {
    const response = await api.post(`/api/v1/admin/subscriptions/${id}/reactivate`);
    return response.data;
  },

  assignSubscription: async (customerId: number, data: AssignSubscriptionRequest): Promise<ApiResponse> => {
    const response = await api.post(`/api/v1/admin/customers/${customerId}/assign-subscription`, data);
    return response.data;
  },

  unassignSubscription: async (customerId: number, subscriptionId: number): Promise<ApiResponse> => {
    const response = await api.delete(`/api/v1/admin/customers/${customerId}/subscription/${subscriptionId}`);
    return response.data;
  },
};
