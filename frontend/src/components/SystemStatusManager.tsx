import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Wrench, Power, AlertTriangle, CheckCircle } from 'lucide-react';
import { systemApi } from '@/api/system';

export function SystemStatusManager() {
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const queryClient = useQueryClient();

  const toggleMaintenanceMutation = useMutation({
    mutationFn: systemApi.toggleMaintenanceMode,
    onSuccess: (data) => {
      setIsMaintenanceMode(data.maintenanceMode);
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ['system', 'health'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to toggle maintenance mode');
    }
  });

  const handleToggleMaintenance = () => {
    toggleMaintenanceMutation.mutate(!isMaintenanceMode);
  };

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Wrench className="h-5 w-5 mr-2 text-blue-600" />
        System Status Management
      </h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isMaintenanceMode ? 'bg-blue-100' : 'bg-green-100'}`}>
              {isMaintenanceMode ? (
                <Wrench className="h-4 w-4 text-blue-600" />
              ) : (
                <CheckCircle className="h-4 w-4 text-green-600" />
              )}
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Maintenance Mode</h4>
              <p className="text-sm text-gray-600">
                {isMaintenanceMode 
                  ? 'System is in maintenance mode' 
                  : 'System is operational'
                }
              </p>
            </div>
          </div>
          
          <button
            onClick={handleToggleMaintenance}
            disabled={toggleMaintenanceMutation.isPending}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isMaintenanceMode
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            } disabled:opacity-50`}
          >
            {toggleMaintenanceMutation.isPending ? (
              'Updating...'
            ) : isMaintenanceMode ? (
              'Exit Maintenance'
            ) : (
              'Enter Maintenance'
            )}
          </button>
        </div>

        <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-blue-900">Status Testing</p>
              <p className="text-blue-700">
                Use this tool to test different system status states. The status indicator in the sidebar will update automatically.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium text-green-900">Operational</span>
            </div>
            <p className="text-green-700">All systems working normally</p>
          </div>
          
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium text-blue-900">Maintenance</span>
            </div>
            <p className="text-blue-700">Scheduled maintenance in progress</p>
          </div>
          
          <div className="p-3 bg-yellow-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="font-medium text-yellow-900">Degraded</span>
            </div>
            <p className="text-yellow-700">Some services experiencing issues</p>
          </div>
          
          <div className="p-3 bg-red-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="font-medium text-red-900">Offline</span>
            </div>
            <p className="text-red-700">Unable to connect to server</p>
          </div>
        </div>
      </div>
    </div>
  );
}

