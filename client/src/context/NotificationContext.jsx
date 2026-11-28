import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { api, API_URL, getTokens } from '../api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    const d = await api('/notifications');
    setItems(d.notifications);
    setUnread(d.unread);
  }, []);

  // load history + open the socket while logged in
  useEffect(() => {
    if (!user) { setItems([]); setUnread(0); return; }
    load().catch(() => {});

    const socket = io(API_URL, {
      auth: (cb) => cb({ token: getTokens()?.accessToken }) // always sends the latest token
    });
    socket.on('notification', (n) => {
      setItems((prev) => [n, ...prev]);
      setUnread((c) => c + 1);
      toast(`${n.sender?.name} ${n.type === 'like' ? 'liked' : 'commented on'} “${n.post?.title}”`, 'info');
    });
    return () => socket.disconnect();
  }, [user, load, toast]);

  const markAllRead = async () => {
    await api('/notifications/read-all', { method: 'PATCH' });
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  const markRead = async (id) => {
    const target = items.find((n) => n._id === id);
    if (!target || target.read) return;
    await api(`/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnread((c) => Math.max(0, c - 1));
  };

  return (
    <NotificationContext.Provider value={{ items, unread, markAllRead, markRead }}>
      {children}
    </NotificationContext.Provider>
  );
}
