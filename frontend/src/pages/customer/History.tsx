import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  History, 
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  X,
  Activity,
  Filter,
  Calendar,
  Package,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { customerApi } from '@/api/customer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';

const sortOptions = [
  { value: 'desc', label: 'Newest First' },
  { value: 'asc', label: 'Oldest First' }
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

export function CustomerHistory() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('desc');
  const limit = 10;

  // Fetch subscription history
  const { data: historyData, isLoading } = useQuery({
    queryKey: ['customer', 'subscription-history', page, sort],
    queryFn: () => customerApi.getSubscriptionHistory({ page, limit, sort: sort as 'asc' | 'desc' }),
    placeholderData: (prev) => prev
  });

  const totalPages = Math.ceil(((historyData as any)?.pagination?.total || 0) / limit);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="animate-slide-up">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-gradient-to-r from-primary-100 to-primary-200 rounded-xl">
              <History className="h-6 w-6 text-primary-700" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-secondary-900 to-primary-700 bg-clip-text text-transparent">
              Subscription History
            </h1>
          </div>
          <p className="text-secondary-600 text-lg">
            Track your complete subscription journey and activity timeline
          </p>
        </div>
        
        {/* Sort Controls */}
        <div className="flex items-center space-x-3 animate-slide-up">
          <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-secondary-200/50">
            <Filter className="h-4 w-4 text-secondary-500" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="bg-transparent border-none focus:ring-0 focus:outline-none text-sm font-medium text-secondary-700"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      {historyData?.history && historyData.history.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-slide-up">
          <StatCard
            title="Total Records"
            value={historyData.pagination.total}
            description="All-time subscriptions"
            icon={<BarChart3 className="h-5 w-5" />}
            color="primary"
          />
          <StatCard
            title="Active"
            value={historyData.history.filter(item => item.status === 'active').length}
            description="Currently active"
            icon={<Activity className="h-5 w-5" />}
            color="success"
          />
          <StatCard
            title="Expired"
            value={historyData.history.filter(item => item.status === 'expired').length}
            description="Past subscriptions"
            icon={<X className="h-5 w-5" />}
            color="danger"
          />
          <StatCard
            title="Pending"
            value={historyData.history.filter(item => item.status === 'requested').length}
            description="Awaiting approval"
            icon={<Clock className="h-5 w-5" />}
            color="warning"
          />
        </div>
      )}

      {/* History Content */}
      <Card className="animate-slide-up">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-xl">
                <Package className="h-5 w-5 text-primary-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-secondary-900">
                  Subscription Timeline
                </h2>
                <p className="text-sm text-secondary-600">
                  {(historyData as any)?.pagination?.total || 0} total records
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : !(historyData as any)?.history?.length ? (
            <div className="text-center py-16">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-100 to-secondary-100 rounded-full blur-2xl opacity-50"></div>
                <div className="relative bg-gradient-to-r from-primary-100 to-secondary-100 p-6 rounded-2xl inline-block">
                  <History className="h-16 w-16 text-primary-600 mx-auto" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-secondary-900 mt-6 mb-2">No subscription history</h3>
              <p className="text-secondary-600 text-lg max-w-md mx-auto">
                You haven't had any subscriptions yet. Start your journey by requesting your first subscription!
              </p>
              <Button variant="primary" className="mt-6">
                <Package className="h-4 w-4 mr-2" />
                Browse Plans
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {(historyData as any)?.history?.map((item: any, index: number) => (
                <Card
                  key={item.id}
                  className="hover:shadow-medium transition-all duration-300 hover:scale-[1.01]"
                  hover
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="p-2 bg-gradient-to-r from-primary-100 to-primary-200 rounded-xl">
                            <Package className="h-5 w-5 text-primary-700" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-secondary-900">
                              {item.pack_name}
                            </h3>
                            <StatusBadge status={item.status} />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-success-100 rounded-lg">
                              <Calendar className="h-4 w-4 text-success-600" />
                            </div>
                            <div>
                              <span className="text-sm text-secondary-500 block">Assigned Date</span>
                              <span className="text-secondary-900 font-semibold">
                                {item.assigned_at 
                                  ? new Date(item.assigned_at).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    })
                                  : 'Not assigned'
                                }
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-warning-100 rounded-lg">
                              <Clock className="h-4 w-4 text-warning-600" />
                            </div>
                            <div>
                              <span className="text-sm text-secondary-500 block">Expiry Date</span>
                              <span className="text-secondary-900 font-semibold">
                                {item.expires_at 
                                  ? new Date(item.expires_at).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    })
                                  : 'No expiry'
                                }
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-primary-100 rounded-lg">
                              <TrendingUp className="h-4 w-4 text-primary-600" />
                            </div>
                            <div>
                              <span className="text-sm text-secondary-500 block">Duration</span>
                              <span className="text-secondary-900 font-semibold">
                                {item.assigned_at && item.expires_at ? (
                                  (() => {
                                    const start = new Date(item.assigned_at);
                                    const end = new Date(item.expires_at);
                                    const months = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30));
                                    return `${months} ${months === 1 ? 'month' : 'months'}`;
                                  })()
                                ) : (
                                  'N/A'
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status Timeline */}
                        <div className="mt-6 pt-4 border-t border-secondary-200/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              {item.status === 'active' && (
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
                                  <span className="text-sm font-medium text-success-700">Currently Active</span>
                                </div>
                              )}
                              {item.status === 'expired' && (
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-danger-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-danger-700">Expired</span>
                                </div>
                              )}
                              {item.status === 'inactive' && (
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-secondary-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-secondary-700">Deactivated</span>
                                </div>
                              )}
                              {item.status === 'requested' && (
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-warning-500 rounded-full animate-pulse"></div>
                                  <span className="text-sm font-medium text-warning-700">Pending Approval</span>
                                </div>
                              )}
                            </div>

                            {/* Record Number */}
                            <Badge variant="secondary" size="sm">
                              #{((page - 1) * limit) + index + 1}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>

        {/* Pagination */}
        {historyData && totalPages > 1 && (
          <div className="border-t border-secondary-200/50 px-6 py-4 bg-secondary-50/30 rounded-b-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="text-sm text-secondary-600">
                Showing <span className="font-semibold">{((page - 1) * limit) + 1}</span> to{' '}
                <span className="font-semibold">{Math.min(page * limit, historyData.pagination.total)}</span> of{' '}
                <span className="font-semibold">{historyData.pagination.total}</span> records
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  icon={<ChevronLeft className="h-4 w-4" />}
                  iconPosition="left"
                >
                  Previous
                </Button>
                <div className="flex items-center px-3 py-2 text-sm font-medium text-secondary-700 bg-white rounded-xl border border-secondary-200">
                  Page {page} of {totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                  icon={<ChevronRight className="h-4 w-4" />}
                  iconPosition="right"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
