import { LogOut, Shield, User, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationDropdown } from './NotificationDropdown';

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  if (!user) return null;

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-soft border-b border-secondary-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-200"></div>
                <div className="relative bg-gradient-to-r from-primary-600 to-primary-700 p-2 rounded-xl">
                  <Shield className="h-8 w-8 text-white" />
                </div>
              </div>
              <div className="ml-3">
                <span className="text-xl font-bold bg-gradient-to-r from-secondary-900 to-primary-700 bg-clip-text text-transparent">
                  License Management
                </span>
                <div className="text-xs text-secondary-500 font-medium">
                  Professional Edition
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <NotificationDropdown />

            {/* User Profile Section */}
            <div className="flex items-center space-x-3 bg-secondary-50/50 rounded-2xl px-4 py-2 border border-secondary-200/50">
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-xl ${
                  isAdmin 
                    ? 'bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700' 
                    : 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-700'
                }`}>
                  {isAdmin ? (
                    <Shield className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
                <div className="text-left">
                  <div className="text-sm font-semibold text-secondary-900">
                    {user.email}
                  </div>
                  <div className={`text-xs font-medium ${
                    isAdmin ? 'text-purple-600' : 'text-primary-600'
                  }`}>
                    {isAdmin ? 'System Administrator' : 'Customer Account'}
                  </div>
                </div>
              </div>
              
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                isAdmin 
                  ? 'bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 border border-purple-300/50' 
                  : 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border border-primary-300/50'
              }`}>
                {isAdmin ? 'Admin' : 'Customer'}
              </span>
            </div>

            {/* Settings Button */}
            <button className="p-2 text-secondary-500 hover:text-secondary-700 hover:bg-secondary-100 rounded-xl transition-all duration-200">
              <Settings className="h-5 w-5" />
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-danger-50 to-danger-100 text-danger-700 hover:from-danger-100 hover:to-danger-200 border border-danger-200 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
