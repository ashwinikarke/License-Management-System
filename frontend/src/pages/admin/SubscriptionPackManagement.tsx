import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Package, 
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Calendar
} from 'lucide-react';
import { adminApi } from '@/api/admin';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SubscriptionPack } from '@/types/api';
import { formatCurrency, formatDate } from '@/lib/utils';

interface PackFormData {
  name: string;
  description: string;
  sku: string;
  price: number;
  validity_months: number;
}

export function SubscriptionPackManagement() {
  const [page, setPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPack, setSelectedPack] = useState<SubscriptionPack | null>(null);
  const [formData, setFormData] = useState<PackFormData>({
    name: '',
    description: '',
    sku: '',
    price: 0,
    validity_months: 1
  });

  const queryClient = useQueryClient();
  const limit = 10;

  // Fetch subscription packs
  const { data: packsData, isLoading } = useQuery({
    queryKey: ['admin', 'subscription-packs', page],
    queryFn: () => adminApi.getSubscriptionPacks({ page, limit }),
    placeholderData: (prev) => prev
  });

  // Create pack mutation
  const createMutation = useMutation({
    mutationFn: adminApi.createSubscriptionPack,
    onSuccess: () => {
      toast.success('Subscription pack created successfully');
      setShowCreateModal(false);
      setFormData({
        name: '',
        description: '',
        sku: '',
        price: 0,
        validity_months: 1
      });
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscription-packs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create subscription pack');
    }
  });

  // Update pack mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<PackFormData> }) =>
      adminApi.updateSubscriptionPack(id, data),
    onSuccess: () => {
      toast.success('Subscription pack updated successfully');
      setShowEditModal(false);
      setSelectedPack(null);
      setFormData({
        name: '',
        description: '',
        sku: '',
        price: 0,
        validity_months: 1
      });
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscription-packs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update subscription pack');
    }
  });

  // Delete pack mutation
  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteSubscriptionPack,
    onSuccess: () => {
      toast.success('Subscription pack deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscription-packs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete subscription pack');
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPack) {
      updateMutation.mutate({
        id: selectedPack.id,
        data: formData
      });
    }
  };

  const handleEdit = (pack: SubscriptionPack) => {
    setSelectedPack(pack);
    setFormData({
      name: pack.name,
      description: pack.description || '',
      sku: pack.sku,
      price: pack.price,
      validity_months: pack.validity_months
    });
    setShowEditModal(true);
  };

  const handleDelete = (packId: number) => {
    if (window.confirm('Are you sure you want to delete this subscription pack?')) {
      deleteMutation.mutate(packId);
    }
  };

  const generateSku = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      sku: formData.sku || generateSku(name)
    });
  };

  const totalPages = Math.ceil((packsData?.pagination?.total || 0) / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscription Pack Management</h1>
          <p className="text-gray-600">Manage subscription plans and pricing</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subscription Pack</span>
        </button>
      </div>

      {/* Subscription Packs Grid */}
      <div className="bg-white rounded-lg border">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Subscription Packs ({packsData?.pagination?.total || 0})
          </h2>
          
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : !packsData?.packs?.length ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No subscription packs yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packsData?.packs?.map((pack: any) => (
                <div
                  key={pack.id}
                  className="border rounded-lg p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {pack.name}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">SKU: {pack.sku}</p>
                      {pack.description && (
                        <p className="text-gray-600 text-sm mb-3">{pack.description}</p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(pack)}
                        className="p-1 text-blue-600 hover:text-blue-800"
                        title="Edit pack"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(pack.id)}
                        className="p-1 text-red-600 hover:text-red-800"
                        title="Delete pack"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-gray-600">
                        <DollarSign className="h-4 w-4" />
                        <span className="text-sm">Price</span>
                      </div>
                      <span className="text-lg font-semibold text-green-600">
                        {formatCurrency(Number(pack.price) || 0)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">Validity</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {pack.validity_months} {pack.validity_months === 1 ? 'month' : 'months'}
                      </span>
                    </div>

                    <div className="pt-2 border-t">
                      <p className="text-xs text-gray-500">
                        Created: {formatDate(pack.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {packsData && totalPages > 1 && (
          <div className="border-t px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, packsData?.pagination?.total || 0)} of {packsData?.pagination?.total || 0} packs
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

      {/* Create Pack Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Subscription Pack</h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Premium Plan"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SKU
                </label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., premium-plan"
                />
                <p className="text-xs text-gray-500 mt-1">Unique identifier (auto-generated from name)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the features and benefits..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Validity (months)
                  </label>
                  <select
                    value={formData.validity_months}
                    onChange={(e) => setFormData({ ...formData, validity_months: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                      <option key={month} value={month}>
                        {month} {month === 1 ? 'month' : 'months'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Pack'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormData({
                      name: '',
                      description: '',
                      sku: '',
                      price: 0,
                      validity_months: 1
                    });
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Pack Modal */}
      {showEditModal && selectedPack && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Edit Subscription Pack</h2>
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SKU
                </label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Validity (months)
                  </label>
                  <select
                    value={formData.validity_months}
                    onChange={(e) => setFormData({ ...formData, validity_months: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                      <option key={month} value={month}>
                        {month} {month === 1 ? 'month' : 'months'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Update Pack'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedPack(null);
                    setFormData({
                      name: '',
                      description: '',
                      sku: '',
                      price: 0,
                      validity_months: 1
                    });
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
