import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from './Card';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
  className?: string;
}

const colorClasses = {
  primary: {
    icon: 'bg-primary-600 text-white',
    iconBg: 'bg-primary-100',
    trend: 'text-primary-600',
  },
  success: {
    icon: 'bg-success-600 text-white',
    iconBg: 'bg-success-100',
    trend: 'text-success-600',
  },
  warning: {
    icon: 'bg-warning-600 text-white',
    iconBg: 'bg-warning-100',
    trend: 'text-warning-600',
  },
  danger: {
    icon: 'bg-danger-600 text-white',
    iconBg: 'bg-danger-100',
    trend: 'text-danger-600',
  },
  secondary: {
    icon: 'bg-secondary-600 text-white',
    iconBg: 'bg-secondary-100',
    trend: 'text-secondary-600',
  },
};

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  color = 'primary',
  className,
}: StatCardProps) {
  const colors = colorClasses[color];

  return (
    <Card className={cn('hover:shadow-medium transition-all duration-300', className)} hover>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-secondary-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-secondary-900 mb-1">{value}</p>
            {description && (
              <p className="text-sm text-secondary-500">{description}</p>
            )}
            {trend && (
              <div className="flex items-center mt-2">
                <span
                  className={cn(
                    'text-sm font-medium',
                    trend.isPositive ? 'text-success-600' : 'text-danger-600'
                  )}
                >
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
                <span className="text-xs text-secondary-500 ml-1">vs last month</span>
              </div>
            )}
          </div>
          <div className={cn('p-3 rounded-xl', colors.iconBg)}>
            <div className={cn('p-2 rounded-lg', colors.icon)}>
              {icon}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


