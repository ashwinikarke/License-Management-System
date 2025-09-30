import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Phone, Calendar, Edit, Save, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { customerApi } from '@/api/customer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export function CustomerProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  });

  // Fetch customer profile
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['customer', 'profile'],
    queryFn: customerApi.getProfile,
    retry: false,
  });

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: customerApi.updateProfile,
    onSuccess: () => {
      toast.success('Profile updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['customer', 'profile'] });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  // Update form data when profile data loads
  useEffect(() => {
    if (profileData?.customer) {
      setFormData({
        name: profileData.customer.name || '',
        phone: profileData.customer.phone || ''
      });
    }
  }, [profileData]);

  const customerData = profileData?.customer || {
    name: '',
    email: user?.email || '',
    phone: '',
    created_at: new Date().toISOString(),
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original values
    if (profileData?.customer) {
      setFormData({
        name: profileData.customer.name || '',
        phone: profileData.customer.phone || ''
      });
    }
  };

  const handleSave = () => {
    updateMutation.mutate({
      name: formData.name,
      phone: formData.phone
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (isLoading) {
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
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600">Manage your account information</p>
      </div>

      {/* Profile Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Personal Information
          </h3>
        </div>
        <div className="card-content">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <User className="h-4 w-4 mr-2" />
                Full Name
              </dt>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="mt-1 input"
                />
              ) : (
                <dd className="mt-1 text-sm text-gray-900">{customerData.name}</dd>
              )}
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                Email Address
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{customerData.email}</dd>
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                Phone Number
              </dt>
              {isEditing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="mt-1 input"
                />
              ) : (
                <dd className="mt-1 text-sm text-gray-900">{customerData.phone}</dd>
              )}
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Member Since
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {formatDate(customerData.created_at)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t pt-6">
            {isEditing ? (
              <div className="flex space-x-3">
                <button 
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="btn-primary flex items-center"
                >
                  {updateMutation.isPending ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
                <button 
                  onClick={handleCancel}
                  className="btn-outline flex items-center"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </button>
              </div>
            ) : (
              <button 
                onClick={handleEdit}
                className="btn-primary flex items-center"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Account Statistics */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Account Activity</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="bg-green-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-green-600">Account Status</dt>
              <dd className="mt-1 text-2xl font-semibold text-green-900">Active</dd>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <dt className="text-sm font-medium text-purple-600">Member Since</dt>
              <dd className="mt-1 text-sm font-semibold text-purple-900">
                {formatDate(customerData.created_at)}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
