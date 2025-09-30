import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Shield, User, ArrowRight, Sparkles, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/api/auth';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { LoginRequest } from '@/types/api';

type LoginFormData = LoginRequest;

export function Login() {
  const [userType, setUserType] = useState<'admin' | 'customer'>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const location = useLocation();

  const from = location.state?.from?.pathname || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = userType === 'admin' 
        ? await authApi.adminLogin(data)
        : await authApi.customerLogin(data);

      login(response.token, from);
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-400/20 to-primary-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-secondary-400/20 to-secondary-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-primary-300/10 to-secondary-300/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md animate-slide-down">
          <div className="flex justify-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gradient-to-r from-primary-600 to-primary-700 p-4 rounded-2xl shadow-large">
                <Shield className="h-10 w-10 text-white" />
                <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300 animate-pulse" />
              </div>
            </div>
          </div>
          <h2 className="mt-8 text-center text-4xl font-bold bg-gradient-to-r from-secondary-900 to-primary-700 bg-clip-text text-transparent">
            Welcome Back
          </h2>
          <p className="mt-3 text-center text-lg text-secondary-600">
            Sign in to access your license management portal
          </p>
          <p className="mt-2 text-center text-sm text-secondary-500">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-primary-600 hover:text-primary-500 transition-colors duration-200"
            >
              Create a customer account
            </Link>
          </p>
        </div>

        {/* Login Form */}
        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md animate-slide-up">
          <div className="card-elevated py-10 px-8">
            {/* User Type Selector */}
            <div className="mb-8">
              <label className="form-label mb-3">Select Account Type</label>
              <div className="flex rounded-2xl border-2 border-secondary-200 p-1 bg-secondary-50/50">
                <button
                  type="button"
                  onClick={() => setUserType('customer')}
                  className={`flex-1 flex items-center justify-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    userType === 'customer'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg transform scale-[1.02]'
                      : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100'
                  }`}
                >
                  <User className="h-4 w-4 mr-2" />
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setUserType('admin')}
                  className={`flex-1 flex items-center justify-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    userType === 'admin'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg transform scale-[1.02]'
                      : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100'
                  }`}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Admin
                </button>
              </div>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Invalid email address',
                      },
                    })}
                    type="email"
                    autoComplete="email"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    placeholder="Enter your email address"
                  />
                </div>
                {errors.email && (
                  <p className="form-error">{errors.email.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`input pr-12 ${errors.password ? 'input-error' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-secondary-400 hover:text-secondary-600 transition-colors duration-200"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="form-error">{errors.password.message}</p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full ${
                    userType === 'admin' 
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 focus:ring-purple-500' 
                      : 'btn-primary'
                  } btn text-base py-4 shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <LoadingSpinner size="sm" className="mr-3" />
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <Lock className="h-4 w-4 mr-3" />
                      <span>Sign in as {userType === 'admin' ? 'Admin' : 'Customer'}</span>
                      <ArrowRight className="h-4 w-4 ml-3" />
                    </div>
                  )}
                </button>
              </div>
            </form>

            {/* Sample Credentials */}
            <div className="mt-8 p-6 bg-gradient-to-r from-secondary-50 to-primary-50 rounded-2xl border border-secondary-200/50">
              <div className="flex items-center mb-3">
                <div className="p-1 bg-primary-600 rounded-lg">
                  <Sparkles className="h-3 w-3 text-white" />
                </div>
                <h4 className="text-sm font-semibold text-secondary-900 ml-2">Demo Credentials</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between p-2 bg-white/60 rounded-lg">
                  <span className="font-medium text-secondary-700">Admin:</span>
                  <span className="text-secondary-600 font-mono text-xs">admin@example.com / admin123</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-white/60 rounded-lg">
                  <span className="font-medium text-secondary-700">Customer:</span>
                  <span className="text-secondary-600 font-mono text-xs">john@example.com / customer123</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
