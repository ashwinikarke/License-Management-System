import { jwtDecode } from 'jwt-decode';

export interface JWTPayload {
  userId: number;
  email: string;
  role: 'admin' | 'customer';
  exp: number;
  iat: number;
}

export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const isTokenValid = (token: string): boolean => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch {
    return false;
  }
};

export const getTokenPayload = (token: string): JWTPayload | null => {
  try {
    return jwtDecode<JWTPayload>(token);
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  const token = getToken();
  return token ? isTokenValid(token) : false;
};

export const getUserFromToken = (): JWTPayload | null => {
  const token = getToken();
  return token ? getTokenPayload(token) : null;
};

export const hasRole = (requiredRole: 'admin' | 'customer'): boolean => {
  const user = getUserFromToken();
  return user?.role === requiredRole;
};

export const isAdmin = (): boolean => {
  return hasRole('admin');
};

export const isCustomer = (): boolean => {
  return hasRole('customer');
};



