import api from '@/lib/axios';
import { LoginRequest, LoginResponse, SignupRequest, SignupResponse } from '@/types/api';

export const authApi = {
  // Admin login
  adminLogin: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/api/admin/login', data);
    return response.data;
  },

  // Customer login
  customerLogin: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/api/customer/login', data);
    return response.data;
  },

  // Customer signup
  customerSignup: async (data: SignupRequest): Promise<SignupResponse> => {
    const response = await api.post('/api/customer/signup', data);
    return response.data;
  },
};



