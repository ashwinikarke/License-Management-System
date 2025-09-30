import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Settings, 
  History,
  User,
  CreditCard,
  BarChart3,
  Shield
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { SystemStatus } from './SystemStatus';

const adminNavItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, description: 'Overview & Analytics' },
  { name: 'Customers', href: '/admin/customers', icon: Users, description: 'Manage Users' },
  { name: 'Subscription Packs', href: '/admin/subscription-packs', icon: Package, description: 'Plans & Pricing' },
  { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard, description: 'Active Licenses' },
];

const customerNavItems = [
  { name: 'Dashboard', href: '/customer/dashboard', icon: LayoutDashboard, description: 'Your Overview' },
  { name: 'My Subscription', href: '/customer/subscription', icon: CreditCard, description: 'Current Plan' },
  { name: 'History', href: '/customer/history', icon: History, description: 'Past Activity' },
  { name: 'Profile', href: '/customer/profile', icon: User, description: 'Account Settings' },
];

export function Sidebar() {
  const { isAdmin } = useAuth();
  const navItems = isAdmin ? adminNavItems : customerNavItems;

  return (
    <div className="w-72 bg-white/80 backdrop-blur-sm shadow-soft border-r border-secondary-200/50 min-h-screen">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-secondary-200/50">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-xl ${
            isAdmin 
              ? 'bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700' 
              : 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-700'
          }`}>
            {isAdmin ? <Shield className="h-5 w-5" /> : <User className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-secondary-900">
              {isAdmin ? 'Admin Panel' : 'Customer Portal'}
            </h3>
            <p className="text-xs text-secondary-500">
              {isAdmin ? 'System Management' : 'License Management'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4">
        <div className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 hover:scale-[1.02] relative overflow-hidden',
                  isActive
                    ? 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 shadow-soft border-l-4 border-primary-600'
                    : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-50 to-primary-100 opacity-50"></div>
                  )}
                  <div className="relative flex items-center w-full">
                    <div className={cn(
                      'p-2 rounded-lg mr-3 transition-all duration-200',
                      isActive 
                        ? 'bg-primary-600 text-white shadow-md' 
                        : 'bg-secondary-100 text-secondary-600 group-hover:bg-secondary-200'
                    )}>
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{item.name}</div>
                      <div className={cn(
                        'text-xs transition-colors',
                        isActive ? 'text-primary-600' : 'text-secondary-500'
                      )}>
                        {item.description}
                      </div>
                    </div>
                    {isActive && (
                      <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse"></div>
                    )}
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* System Status */}
      <div className="mt-8 mx-4">
        <SystemStatus />
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="text-center">
          <p className="text-xs text-secondary-500">
            © 2024 License Management
          </p>
          <p className="text-xs text-secondary-400">
            v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}
