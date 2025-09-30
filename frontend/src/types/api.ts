// User and Authentication types
export interface User {
  id: number;
  email: string;
  role: 'admin' | 'customer';
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPack {
  id: number;
  name: string;
  description?: string;
  sku: string;
  price: number;
  validity_months: number;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: number;
  customer_id: number;
  pack_id: number;
  status: 'requested' | 'approved' | 'active' | 'inactive' | 'expired';
  customer_name?: string;
  customer_email?: string;
  pack_name?: string;
  pack_sku?: string;
  price?: number;
  validity_months?: number;
  requested_at?: string;
  approved_at?: string;
  assigned_at?: string;
  expires_at?: string;
  deactivated_at?: string;
  created_at: string;
  updated_at: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  customers?: Customer[];
  packs?: SubscriptionPack[];
  subscriptions?: Subscription[];
  history?: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Authentication responses
export interface LoginResponse {
  success: boolean;
  token: string;
  email?: string;
  name?: string;
  phone?: string;
  expires_in: number;
}

export interface SignupResponse extends LoginResponse {
  message: string;
}

// Dashboard data
export interface DashboardData {
  total_customers: number;
  active_subscriptions: number;
  pending_requests: number;
  total_revenue: number;
  recent_activities: Array<{
    type: string;
    customer: string;
    pack: string;
    timestamp: string;
  }>;
}

// Customer subscription response
export interface CustomerSubscriptionResponse {
  success: boolean;
  subscription: {
    id: number;
    pack: {
      name: string;
      sku: string;
      price: number;
      validity_months: number;
    };
    status: string;
    assigned_at: string;
    expires_at: string;
    is_valid: boolean;
  };
}

// Request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface CustomerCreateRequest {
  name: string;
  email: string;
  phone?: string;
}

export interface CustomerUpdateRequest {
  name?: string;
  phone?: string;
}

export interface SubscriptionPackCreateRequest {
  name: string;
  description?: string;
  sku: string;
  price: number;
  validity_months: number;
}

export interface SubscriptionPackUpdateRequest {
  name?: string;
  description?: string;
  sku?: string;
  price?: number;
  validity_months?: number;
}

export interface SubscriptionRequest {
  sku: string;
}

export interface AssignSubscriptionRequest {
  pack_id: number;
}
