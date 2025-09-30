import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Notification, NotificationState } from '@/types/notification';

interface NotificationContextType {
  state: NotificationState;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  toggleDropdown: () => void;
  closeDropdown: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [state, setState] = useState<NotificationState>({
    notifications: [
      // Sample notifications for demo
      {
        id: '1',
        type: 'success',
        title: 'Subscription Approved',
        message: 'Your subscription request has been approved by an administrator.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        read: false,
        actionUrl: '/customer/subscription'
      },
      {
        id: '2',
        type: 'info',
        title: 'System Maintenance',
        message: 'Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM EST.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        read: false
      },
      {
        id: '3',
        type: 'warning',
        title: 'Subscription Expiring Soon',
        message: 'Your current subscription will expire in 7 days. Consider renewing.',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        read: true,
        actionUrl: '/customer/subscription'
      }
    ],
    unreadCount: 2,
    isOpen: false
  });

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };

    setState(prev => ({
      ...prev,
      notifications: [newNotification, ...prev.notifications],
      unreadCount: prev.unreadCount + 1
    }));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setState(prev => {
      const updatedNotifications = prev.notifications.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      );
      
      const unreadCount = updatedNotifications.filter(n => !n.read).length;
      
      return {
        ...prev,
        notifications: updatedNotifications,
        unreadCount
      };
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(notification => ({ ...notification, read: true })),
      unreadCount: 0
    }));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setState(prev => {
      const notification = prev.notifications.find(n => n.id === id);
      const wasUnread = notification && !notification.read;
      
      return {
        ...prev,
        notifications: prev.notifications.filter(n => n.id !== id),
        unreadCount: wasUnread ? prev.unreadCount - 1 : prev.unreadCount
      };
    });
  }, []);

  const toggleDropdown = useCallback(() => {
    setState(prev => ({ ...prev, isOpen: !prev.isOpen }));
  }, []);

  const closeDropdown = useCallback(() => {
    setState(prev => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        state,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        toggleDropdown,
        closeDropdown
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

