import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Zap, AlertTriangle, AlertCircle, Wrench, Wifi, WifiOff } from 'lucide-react';
import { systemApi, SystemStatus as SystemStatusType } from '@/api/system';
import { formatDate } from '@/lib/utils';

const getStatusConfig = (status: SystemStatusType['status']) => {
  switch (status) {
    case 'operational':
      return {
        icon: Zap,
        bgColor: 'from-green-50 to-green-100',
        borderColor: 'border-green-200/50',
        iconBg: 'bg-green-600',
        dotColor: 'bg-green-500',
        textColor: 'text-green-900',
        subTextColor: 'text-green-700',
        label: 'Online',
        message: 'All systems operational'
      };
    case 'degraded':
      return {
        icon: AlertTriangle,
        bgColor: 'from-yellow-50 to-yellow-100',
        borderColor: 'border-yellow-200/50',
        iconBg: 'bg-yellow-600',
        dotColor: 'bg-yellow-500',
        textColor: 'text-yellow-900',
        subTextColor: 'text-yellow-700',
        label: 'Degraded',
        message: 'Some services experiencing issues'
      };
    case 'maintenance':
      return {
        icon: Wrench,
        bgColor: 'from-blue-50 to-blue-100',
        borderColor: 'border-blue-200/50',
        iconBg: 'bg-blue-600',
        dotColor: 'bg-blue-500',
        textColor: 'text-blue-900',
        subTextColor: 'text-blue-700',
        label: 'Maintenance',
        message: 'Scheduled maintenance in progress'
      };
    case 'offline':
      return {
        icon: WifiOff,
        bgColor: 'from-red-50 to-red-100',
        borderColor: 'border-red-200/50',
        iconBg: 'bg-red-600',
        dotColor: 'bg-red-500',
        textColor: 'text-red-900',
        subTextColor: 'text-red-700',
        label: 'Offline',
        message: 'Unable to connect to server'
      };
    default:
      return {
        icon: AlertCircle,
        bgColor: 'from-gray-50 to-gray-100',
        borderColor: 'border-gray-200/50',
        iconBg: 'bg-gray-600',
        dotColor: 'bg-gray-500',
        textColor: 'text-gray-900',
        subTextColor: 'text-gray-700',
        label: 'Unknown',
        message: 'Status unknown'
      };
  }
};

export function SystemStatus() {
  const [lastChecked, setLastChecked] = useState<Date>(new Date());

  // Poll health status every 30 seconds
  const { data: healthData, isLoading, error } = useQuery({
    queryKey: ['system', 'health'],
    queryFn: systemApi.getHealthStatus,
    refetchInterval: 30000, // 30 seconds
    refetchIntervalInBackground: true,
    retry: 3,
    retryDelay: 5000,
    onSuccess: () => {
      setLastChecked(new Date());
    }
  });

  const status = healthData?.status || 'offline';
  const config = getStatusConfig(status);
  const IconComponent = config.icon;

  return (
    <div className="bg-gradient-to-br bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-secondary-200/50 shadow-soft">
      <div className="flex items-center space-x-3">
        <div className={`p-2 ${config.iconBg} rounded-xl`}>
          <IconComponent className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1">
          <h4 className={`font-semibold ${config.textColor} text-sm`}>System Status</h4>
          <p className={`text-xs ${config.subTextColor}`}>
            {healthData?.message || config.message}
          </p>
        </div>
      </div>
      
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 ${config.dotColor} rounded-full ${
            status === 'operational' ? 'animate-pulse' : ''
          }`}></div>
          <span className={`text-xs ${config.subTextColor} font-medium`}>
            {config.label}
          </span>
        </div>
        
        {!isLoading && (
          <div className="text-xs text-gray-500">
            {formatDate(lastChecked.toISOString()).split(',')[0]}
          </div>
        )}
      </div>

      {/* Service Status Indicators */}
      {healthData?.services && (
        <div className="mt-3 pt-3 border-t border-gray-200/50">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-1">
              <Wifi className="h-3 w-3 text-gray-400" />
              <span className="text-gray-600">API</span>
            </div>
            <div className={`w-2 h-2 rounded-full ${
              healthData.services.api === 'operational' ? 'bg-green-500' :
              healthData.services.api === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
          </div>
          <div className="flex items-center justify-between text-xs mt-1">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-gray-400 rounded-sm"></div>
              <span className="text-gray-600">Database</span>
            </div>
            <div className={`w-2 h-2 rounded-full ${
              healthData.services.database === 'operational' ? 'bg-green-500' :
              healthData.services.database === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="mt-2 text-xs text-gray-500 flex items-center space-x-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
          <span>Checking status...</span>
        </div>
      )}

      {/* Error State */}
      {error && !healthData && (
        <div className="mt-2 text-xs text-red-500 flex items-center space-x-1">
          <AlertCircle className="h-3 w-3" />
          <span>Connection failed</span>
        </div>
      )}
    </div>
  );
}

