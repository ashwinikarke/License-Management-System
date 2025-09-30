import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, CreditCard, Clock, DollarSign, TrendingUp, Package } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';
import { SystemStatusManager } from '@/components/SystemStatusManager';

export function AdminDashboard() {
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminApi.getDashboard,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    staleTime: 0, // Always refetch
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load dashboard data</p>
      </div>
    );
  }

  const stats = dashboardData?.data;

  const statCards = [
    {
      name: 'Total Customers',
      stat: stats?.total_customers || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Active Subscriptions',
      stat: stats?.active_subscriptions || 0,
      icon: CreditCard,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Pending Requests',
      stat: stats?.pending_requests || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Total Revenue',
      stat: formatCurrency(stats?.total_revenue || 0),
      icon: DollarSign,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your license management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => (
          <div key={item.name} className="card">
            <div className="card-content">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`${item.bgColor} p-3 rounded-lg`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{item.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{item.stat}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Recent Activities</h3>
        </div>
        <div className="card-content">
          {stats?.recent_activities && stats.recent_activities.length > 0 ? (
            <div className="flow-root">
              <ul className="-mb-8">
                {stats.recent_activities.map((activity, activityIdx) => (
                  <li key={activityIdx}>
                    <div className="relative pb-8">
                      {activityIdx !== stats.recent_activities.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="bg-primary-500 h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white">
                            <TrendingUp className="h-4 w-4 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">{activity.customer}</span>{' '}
                              {activity.type.replace('subscription_', '').replace('_', ' ')}{' '}
                              <span className="font-medium text-gray-900">{activity.pack}</span>
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {formatDate(activity.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activities</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              to="/admin/customers"
              className="btn-outline text-center block"
            >
              <Users className="h-5 w-5 mx-auto mb-2" />
              Manage Customers
            </Link>
            <Link
              to="/admin/subscription-packs"
              className="btn-outline text-center block"
            >
              <Package className="h-5 w-5 mx-auto mb-2" />
              Manage Packs
            </Link>
            <Link
              to="/admin/subscriptions"
              className="btn-outline text-center block"
            >
              <CreditCard className="h-5 w-5 mx-auto mb-2" />
              View Subscriptions
            </Link>
          </div>
        </div>
      </div>

      {/* System Status Management */}
      <SystemStatusManager />
    </div>
  );
}
