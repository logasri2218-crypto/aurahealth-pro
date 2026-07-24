import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AppNotification } from '../types';
import { dbService } from '../services/databaseService';

interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  toasts: ToastMessage[];
  unreadCount: number;
  showToast: (title: string, message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  markAsRead: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(dbService.getNotifications());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return dbService.subscribe(() => {
      const updated = dbService.getNotifications();
      if (updated.length > notifications.length && notifications.length > 0) {
        const latest = updated[0];
        showToast(latest.title, latest.message, latest.type === 'blood_request' ? 'error' : 'info');
      }
      setNotifications(updated);
    });
  }, [notifications.length]);

  const showToast = (title: string, message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}`;
    const newToast: ToastMessage = { id, type, title, message };
    setToasts(prev => [newToast, ...prev]);

    setTimeout(() => {
      dismissToast(id);
    }, 5000);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const markAsRead = (id: string) => {
    dbService.markNotificationAsRead(id);
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <NotificationContext.Provider
      value={{ notifications, toasts, unreadCount, showToast, dismissToast, markAsRead }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within NotificationProvider');
  return context;
};
