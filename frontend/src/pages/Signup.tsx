import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Shield, User, Mail, Phone, Lock, ArrowRight, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/api/auth';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SignupRequest } from '@/types/api';

type SignupFormData = SignupRequest;

export function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>();

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    try {
      const response = await authApi.customerSignup(data);
      toast.success(response.message);
      login(response.token);
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.response?.data?.message || 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-success-400/20 to-success-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-primary-400/20 to-primary-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 left-1/3 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-secondary-300/10 to-success-300/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md animate-slide-down">
          <div className="flex justify-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-success-600 to-primary-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gradient-to-r from-success-600 to-primary-600 p-4 rounded-2xl shadow-large">
                <UserPlus className="h-10 w-10 text-white" />
                <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300 animate-pulse" />
              </div>
            </div>
          </div>
          <h2 className="mt-8 text-center text-4xl font-bold bg-gradient-to-r from-secondary-900 to-success-700 bg-clip-text text-transparent">
            Join Us Today
          </h2>
          <p className="mt-3 text-center text-lg text-secondary-600">
            Create your customer account to get started
          </p>
          <p className="mt-2 text-center text-sm text-secondary-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary-600 hover:text-primary-500 transition-colors duration-200"
            >
              Sign in here
            </Link>
          </p>
        </div>

        {/* Signup Form */}
        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md animate-slide-up">
          <div className="card-elevated py-10 px-8">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  <User className="h-4 w-4 inline mr-2" />
                  Full Name
                </label>
                <div className="relative">
                  <input
                    {...register('name', {
                      required: 'Full name is required',
                      minLength: {
                        value: 2,
                        message: 'Name must be at least 2 characters',
                      },
                    })}
                    type="text"
                    autoComplete="name"
                    className={`input pl-12 ${errors.name ? 'input-error' : ''}`}
                    placeholder="Enter your full name"
                  />
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                </div>
                {errors.name && (
                  <p className="form-error">{errors.name.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  <Mail className="h-4 w-4 inline mr-2" />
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
                    className={`input pl-12 ${errors.email ? 'input-error' : ''}`}
                    placeholder="Enter your email address"
                  />
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                </div>
                {errors.email && (
                  <p className="form-error">{errors.email.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  <Phone className="h-4 w-4 inline mr-2" />
                  Phone Number <span className="text-secondary-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    {...register('phone', {
                      pattern: {
                        value: /^\+?[\d\s\-()]+$/,
                        message: 'Invalid phone number format',
                      },
                    })}
                    type="tel"
                    autoComplete="tel"
                    className={`input pl-12 ${errors.phone ? 'input-error' : ''}`}
                    placeholder="Enter your phone number"
                  />
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                </div>
                {errors.phone && (
                  <p className="form-error">{errors.phone.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  <Lock className="h-4 w-4 inline mr-2" />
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
                    autoComplete="new-password"
                    className={`input pl-12 pr-12 ${errors.password ? 'input-error' : ''}`}
                    placeholder="Create a secure password"
                  />
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600 transition-colors duration-200"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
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
                  className="w-full btn bg-gradient-to-r from-success-600 to-primary-600 hover:from-success-700 hover:to-primary-700 focus:ring-success-500 text-white text-base py-4 shadow-xl hover:shadow-2xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <LoadingSpinner size="sm" className="mr-3" />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <UserPlus className="h-4 w-4 mr-3" />
                      <span>Create Account</span>
                      <ArrowRight className="h-4 w-4 ml-3" />
                    </div>
                  )}
                </button>
              </div>
            </form>

            {/* Features */}
            <div className="mt-8 p-6 bg-gradient-to-r from-success-50 to-primary-50 rounded-2xl border border-success-200/50">
              <div className="flex items-center mb-3">
                <div className="p-1 bg-success-600 rounded-lg">
                  <Shield className="h-3 w-3 text-white" />
                </div>
                <h4 className="text-sm font-semibold text-secondary-900 ml-2">What you get</h4>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center p-2 bg-white/60 rounded-lg">
                  <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
                  <span className="text-secondary-700">Access to license management portal</span>
                </div>
                <div className="flex items-center p-2 bg-white/60 rounded-lg">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                  <span className="text-secondary-700">Request and manage subscriptions</span>
                </div>
                <div className="flex items-center p-2 bg-white/60 rounded-lg">
                  <div className="w-2 h-2 bg-secondary-500 rounded-full mr-3"></div>
                  <span className="text-secondary-700">View subscription history and analytics</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

