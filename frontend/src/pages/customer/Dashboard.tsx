import { useQuery } from '@tanstack/react-query';
import { CreditCard, Calendar, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { customerApi } from '@/api/customer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate, getStatusBadgeColor } from '@/lib/utils';

export function CustomerDashboard() {
  const { data: subscriptionData, isLoading } = useQuery({
    queryKey: ['customer', 'subscription'],
    queryFn: customerApi.getCurrentSubscription,
    retry: false, // Don't retry if no subscription found
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const subscription = subscriptionData?.subscription;
  const hasActiveSubscription = subscription && subscription.status === 'active';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Customer Dashboard</h1>
        <p className="text-gray-600">Manage your subscription and view your account details</p>
      </div>

      {/* Subscription Status Card */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            Current Subscription
          </h3>
        </div>
        <div className="card-content">
          {hasActiveSubscription ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xl font-semibold text-gray-900">
                    {subscription.pack.name}
                  </h4>
                  <p className="text-gray-600">{subscription.pack.sku}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${getStatusBadgeColor(subscription.status)}`}>
                    {subscription.status.toUpperCase()}
                  </span>
                  {subscription.is_valid ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mt-1 ml-auto" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500 mt-1 ml-auto" />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-500">Price</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {formatCurrency(subscription.pack.price)}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-500">Validity</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {subscription.pack.validity_months} months
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {subscription.is_valid ? 'Valid' : 'Expired'}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Activated On</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(subscription.assigned_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Expires On</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(subscription.expires_at)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <a
                  href="/customer/subscription"
                  className="btn-primary"
                >
                  Manage Subscription
                </a>
                <a
                  href="/customer/history"
                  className="btn-outline"
                >
                  View History
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                No Active Subscription
              </h4>
              <p className="text-gray-600 mb-6">
                You don't have an active subscription. Browse our plans and get started.
              </p>
              <a
                href="/customer/subscription"
                className="btn-primary"
              >
                Browse Plans
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Account Status</p>
                <p className="text-xl font-semibold text-gray-900">Active</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-green-100 p-3 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Subscription</p>
                <p className="text-xl font-semibold text-gray-900">
                  {hasActiveSubscription ? 'Active' : 'None'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Next Action</p>
                <p className="text-sm font-semibold text-gray-900">
                  {hasActiveSubscription ? 'Manage Plan' : 'Get Started'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
