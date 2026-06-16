import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationService } from '../services/api';
import { useAuth } from './AuthContext';

const NotifContext = createContext(null);

export function NotifProvider({ children }) {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const fetchCount = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await notificationService.count();
      setCount(data.count);
    } catch {}
  }, [user]);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await notificationService.getAll({ per_page: 10 });
      setNotifications(data.data);
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchCount();
    fetchAll();
    const interval = setInterval(fetchCount, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [fetchCount, fetchAll]);

  const marquerLue = async (id) => {
    await notificationService.marquerLue(id);
    fetchCount();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, lue: true } : n));
  };

  const marquerToutesLues = async () => {
    await notificationService.marquerToutesLues();
    setCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, lue: true })));
  };

  return (
    <NotifContext.Provider value={{ count, notifications, fetchCount, fetchAll, marquerLue, marquerToutesLues }}>
      {children}
    </NotifContext.Provider>
  );
}

export const useNotif = () => useContext(NotifContext);
