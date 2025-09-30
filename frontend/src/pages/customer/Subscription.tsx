import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { CreditCard, Check, X, Calendar, DollarSign } from 'lucide-react';
import { customerApi } from '@/api/customer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, getStatusBadgeColor } from '@/lib/utils';
import { useNotifications } from '@/contexts/NotificationContext';

export function CustomerSubscription() {
  const [selectedPack, setSelectedPack] = useState<string>('');
  const queryClient = useQueryClient();
  const { addNotification } = useNotifications();

  // Get current subscription
  const { data: currentSubscription, isLoading: loadingCurrent } = useQuery({
    queryKey: ['customer', 'subscription'],
    queryFn: customerApi.getCurrentSubscription,
    retry: false,
  });

  // Get available subscription packs
  const { data: packsData, isLoading: loadingPacks } = useQuery({
    queryKey: ['customer', 'available-packs'],
    queryFn: () => customerApi.getAvailableSubscriptionPacks({ limit: 100 }),
  });

  // Request subscription mutation
  const requestMutation = useMutation({
    mutationFn: customerApi.requestSubscription,
    onSuccess: () => {
      toast.success('Subscription request submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['customer', 'subscription'] });
      setSelectedPack('');
      
      // Add notification
      addNotification({
        type: 'info',
        title: 'Subscription Requested',
        message: 'Your subscription request has been submitted and is pending admin approval.',
        actionUrl: '/customer/subscription'
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to request subscription');
    },
  });

  // Deactivate subscription mutation
  const deactivateMutation = useMutation({
    mutationFn: customerApi.deactivateSubscription,
    onSuccess: () => {
      toast.success('Subscription deactivated successfully!');
      queryClient.invalidateQueries({ queryKey: ['customer', 'subscription'] });
      queryClient.invalidateQueries({ queryKey: ['customer', 'subscription-history'] });
      
      // Add notification
      addNotification({
        type: 'warning',
        title: 'Subscription Deactivated',
        message: 'Your subscription has been deactivated. You can request a new subscription anytime.',
        actionUrl: '/customer/subscription'
      });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Failed to deactivate subscription';
      toast.error(errorMessage);
      
      // If the error is "No active subscription found", refresh the subscription data
      if (errorMessage.includes('No active subscription found')) {
        queryClient.invalidateQueries({ queryKey: ['customer', 'subscription'] });
      }
    },
  });

  const handleRequestSubscription = () => {
    if (!selectedPack) {
      toast.error('Please select a subscription pack');
      return;
    }
    requestMutation.mutate({ sku: selectedPack });
  };

  const handleDeactivateSubscription = () => {
    if (!hasActiveSubscription) {
      toast.error('No active subscription found to deactivate');
      return;
    }
    
    if (window.confirm('Are you sure you want to deactivate your subscription?')) {
      deactivateMutation.mutate();
    }
  };

  const currentSub = currentSubscription?.subscription;
  const hasActiveSubscription = currentSub?.status === 'active' && currentSub?.is_valid;
  const packs = packsData?.packs || [];

  // Debug logging to help troubleshoot
  if (currentSub) {
    console.log('Current subscription data:', {
      status: currentSub.status,
      is_valid: currentSub.is_valid,
      hasActiveSubscription,
      expires_at: currentSub.expires_at
    });
  }

  if (loadingCurrent || loadingPacks) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">My Subscription</h1>
        <p className="text-gray-600">Manage your subscription plan</p>
      </div>

      {/* Current Subscription */}
      {currentSub && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Current Subscription
            </h3>
          </div>
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xl font-semibold text-gray-900">
                  {currentSub.pack.name}
                </h4>
                <p className="text-gray-600">{currentSub.pack.sku}</p>
                <p className="text-lg font-medium text-gray-900 mt-2">
                  {formatCurrency(currentSub.pack.price)} / {currentSub.pack.validity_months} months
                </p>
              </div>
              <div className="text-right">
                <span className={`badge ${getStatusBadgeColor(currentSub.status)}`}>
                  {currentSub.status.toUpperCase()}
                </span>
                {hasActiveSubscription && (
                  <button
                    onClick={handleDeactivateSubscription}
                    disabled={deactivateMutation.isPending}
                    className="btn-danger mt-2 ml-4"
                  >
                    {deactivateMutation.isPending ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Deactivating...
                      </>
                    ) : (
                      <>
                        <X className="h-4 w-4 mr-2" />
                        Deactivate
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Available Plans</h3>
          {hasActiveSubscription && (
            <p className="text-sm text-gray-600 mt-1">
              You can request a new subscription only after your current one expires or is deactivated.
            </p>
          )}
        </div>
        <div className="card-content">
          {packs.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {packs.map((pack: any) => (
                <div
                  key={pack.id}
                  className={`border rounded-lg p-6 cursor-pointer transition-all ${
                    selectedPack === pack.sku
                      ? 'border-primary-500 ring-2 ring-primary-200 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${hasActiveSubscription ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => !hasActiveSubscription && setSelectedPack(pack.sku)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{pack.name}</h4>
                    {selectedPack === pack.sku && (
                      <Check className="h-5 w-5 text-primary-600" />
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-4">{pack.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="h-4 w-4 mr-2" />
                      {formatCurrency(pack.price)}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      {pack.validity_months} months validity
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    SKU: {pack.sku}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No subscription packs available</p>
          )}

          {selectedPack && !hasActiveSubscription && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleRequestSubscription}
                disabled={requestMutation.isPending}
                className="btn-primary"
              >
                {requestMutation.isPending ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Requesting...
                  </>
                ) : (
                  'Request Subscription'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
