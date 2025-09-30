import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Check, 
  X, 
  Clock, 
  Activity,
  ChevronLeft,
  ChevronRight,
  Filter,
  Users,
  CreditCard
} from 'lucide-react';
import { adminApi } from '@/api/admin';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'requested', label: 'Requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'expired', label: 'Expired' }
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'requested':
      return 'bg-yellow-100 text-yellow-800';
    case 'approved':
      return 'bg-blue-100 text-blue-800';
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'inactive':
      return 'bg-gray-100 text-gray-800';
    case 'expired':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'requested':
      return <Clock className="h-3 w-3" />;
    case 'approved':
      return <Check className="h-3 w-3" />;
    case 'active':
      return <Activity className="h-3 w-3" />;
    case 'inactive':
      return <X className="h-3 w-3" />;
    case 'expired':
      return <X className="h-3 w-3" />;
    default:
      return <Clock className="h-3 w-3" />;
  }
};

export function SubscriptionManagement() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [selectedPackId, setSelectedPackId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const limit = 10;

  // Fetch subscriptions
  const { data: subscriptionsData, isLoading } = useQuery({
    queryKey: ['admin', 'subscriptions', page, statusFilter],
    queryFn: () => adminApi.getSubscriptions({ page, limit, status: statusFilter }),
    placeholderData: (prev) => prev
  });

  // Fetch customers for assignment modal
  const { data: customersData } = useQuery({
    queryKey: ['admin', 'customers-all'],
    queryFn: () => adminApi.getCustomers({ page: 1, limit: 100 }),
    enabled: showAssignModal
  });

  // Fetch subscription packs for assignment modal
  const { data: packsData } = useQuery({
    queryKey: ['admin', 'subscription-packs-all'],
    queryFn: () => adminApi.getSubscriptionPacks({ page: 1, limit: 100 }),
    enabled: showAssignModal
  });

  // Approve subscription mutation
  const approveMutation = useMutation({
    mutationFn: adminApi.approveSubscription,
    onSuccess: () => {
      toast.success('Subscription approved successfully');
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve subscription');
    }
  });

  // Activate subscription mutation
  const activateMutation = useMutation({
    mutationFn: adminApi.activateSubscription,
    onSuccess: () => {
      toast.success('Subscription activated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to activate subscription');
    }
  });

  // Reactivate subscription mutation
  const reactivateMutation = useMutation({
    mutationFn: adminApi.reactivateSubscription,
    onSuccess: () => {
      toast.success('Subscription reactivated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reactivate subscription');
    }
  });

  // Assign subscription mutation
  const assignMutation = useMutation({
    mutationFn: ({ customerId, packId }: { customerId: number; packId: number }) =>
      adminApi.assignSubscription(customerId, { pack_id: packId }),
    onSuccess: () => {
      toast.success('Subscription assigned successfully');
      setShowAssignModal(false);
      setSelectedCustomerId(null);
      setSelectedPackId(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to assign subscription');
    }
  });

  // Unassign subscription mutation
  const unassignMutation = useMutation({
    mutationFn: ({ customerId, subscriptionId }: { customerId: number; subscriptionId: number }) =>
      adminApi.unassignSubscription(customerId, subscriptionId),
    onSuccess: () => {
      toast.success('Subscription unassigned successfully');
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to unassign subscription');
    }
  });

  const handleApprove = (subscriptionId: number) => {
    if (window.confirm('Are you sure you want to approve this subscription?')) {
      approveMutation.mutate(subscriptionId);
    }
  };

  const handleActivate = (subscriptionId: number) => {
    if (window.confirm('Are you sure you want to activate this subscription?')) {
      activateMutation.mutate(subscriptionId);
    }
  };

  const handleReactivate = (subscriptionId: number) => {
    if (window.confirm('Are you sure you want to reactivate this subscription?')) {
      reactivateMutation.mutate(subscriptionId);
    }
  };

  const handleUnassign = (customerId: number, subscriptionId: number) => {
    if (window.confirm('Are you sure you want to unassign this subscription?')) {
      unassignMutation.mutate({ customerId, subscriptionId });
    }
  };

  const handleAssign = () => {
    if (selectedCustomerId && selectedPackId) {
      assignMutation.mutate({ customerId: selectedCustomerId, packId: selectedPackId });
    }
  };

  const totalPages = Math.ceil((subscriptionsData?.pagination?.total || 0) / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscription Management</h1>
          <p className="text-gray-600">Manage customer subscriptions and assignments</p>
        </div>
        <button
          onClick={() => setShowAssignModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Users className="h-4 w-4" />
          <span>Assign Subscription</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {statusFilter && (
            <button
              onClick={() => {
                setStatusFilter('');
                setPage(1);
              }}
              className="btn-secondary"
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white rounded-lg border">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Subscriptions ({subscriptionsData?.pagination?.total || 0})
          </h2>
          
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : !subscriptionsData?.subscriptions?.length ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {statusFilter ? 'No subscriptions found with this status.' : 'No subscriptions yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Subscription Pack</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Price</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Validity</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Requested</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Expires</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptionsData?.subscriptions?.map((subscription: any) => (
                    <tr key={subscription.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {subscription.customer_name}
                          </div>
                          <div className="text-sm text-gray-600">
                            {subscription.customer_email}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {subscription.pack_name}
                          </div>
                          <div className="text-sm text-gray-600">
                            SKU: {subscription.pack_sku}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(subscription.status)}`}>
                          {getStatusIcon(subscription.status)}
                          <span className="capitalize">{subscription.status}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-green-600">
                        {formatCurrency(Number(subscription.price) || 0)}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {subscription.validity_months} {subscription.validity_months === 1 ? 'month' : 'months'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {formatDate(subscription.requested_at)}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {subscription.expires_at 
                          ? formatDate(subscription.expires_at)
                          : '-'
                        }
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          {subscription.status === 'requested' && (
                            <button
                              onClick={() => handleApprove(subscription.id)}
                              className="p-1 text-blue-600 hover:text-blue-800"
                              title="Approve subscription"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          )}
                          {subscription.status === 'approved' && (
                            <button
                              onClick={() => handleActivate(subscription.id)}
                              className="p-1 text-green-600 hover:text-green-800"
                              title="Activate subscription"
                            >
                              <Activity className="h-4 w-4" />
                            </button>
                          )}
                          {subscription.status === 'inactive' && (
                            <button
                              onClick={() => handleReactivate(subscription.id)}
                              className="p-1 text-green-600 hover:text-green-800"
                              title="Reactivate subscription"
                            >
                              <Activity className="h-4 w-4" />
                            </button>
                          )}
                          {(subscription.status === 'active' || subscription.status === 'approved') && (
                            <button
                              onClick={() => handleUnassign(subscription.customer_id, subscription.id)}
                              className="p-1 text-red-600 hover:text-red-800"
                              title="Unassign subscription"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {subscriptionsData && totalPages > 1 && (
          <div className="border-t px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, subscriptionsData?.pagination?.total || 0)} of {subscriptionsData?.pagination?.total || 0} subscriptions
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="flex items-center px-3 py-1 text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Assign Subscription Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Assign Subscription</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Customer
                </label>
                <select
                  value={selectedCustomerId || ''}
                  onChange={(e) => setSelectedCustomerId(parseInt(e.target.value) || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Choose a customer...</option>
                  {customersData?.customers?.map((customer: any) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Subscription Pack
                </label>
                <select
                  value={selectedPackId || ''}
                  onChange={(e) => setSelectedPackId(parseInt(e.target.value) || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Choose a subscription pack...</option>
                  {packsData?.packs?.map((pack: any) => (
                    <option key={pack.id} value={pack.id}>
                      {pack.name} - {formatCurrency(Number(pack.price) || 0)} ({pack.validity_months} months)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={handleAssign}
                  disabled={!selectedCustomerId || !selectedPackId || assignMutation.isPending}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {assignMutation.isPending ? 'Assigning...' : 'Assign Subscription'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedCustomerId(null);
                    setSelectedPackId(null);
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
