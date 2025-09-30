import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  isAuthenticated, 
  getUserFromToken, 
  setToken as saveToken, 
  removeToken,
  JWTPayload 
} from '@/lib/auth';

interface AuthContextType {
  user: JWTPayload | null;
  isLoading: boolean;
  login: (token: string, redirectTo?: string) => void;
  logout: () => void;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<JWTPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      if (isAuthenticated()) {
        const userData = getUserFromToken();
        setUser(userData);
      } else {
        setUser(null);
        removeToken();
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = (token: string, redirectTo?: string) => {
    try {
      saveToken(token);
      const userData = getUserFromToken();
      setUser(userData);
      
      toast.success('Login successful!');
      
      // Redirect based on user role or provided path
      if (redirectTo) {
        navigate(redirectTo);
      } else if (userData?.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
      removeToken();
      setUser(null);
    }
  };

  const logout = () => {
    removeToken();
    setUser(null);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
    isAdmin: user?.role === 'admin',
    isCustomer: user?.role === 'customer',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}



