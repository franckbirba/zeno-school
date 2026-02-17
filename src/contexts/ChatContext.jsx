import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api';

// Socket connects via /api/socket.io so it goes through the same nginx proxy rule as /api/*
const getSocketOrigin = () => {
  const apiUrl = getApiUrl(); // e.g. https://zeno.epitools.bj/api
  return apiUrl.replace(/\/api$/, '');  // strip trailing /api → base origin
};

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { token, user } = useAuthStore();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [threads, setThreads] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch threads
  const fetchThreads = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${getApiUrl()}/chat/threads`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setThreads(data);

        // Calculate total unread count
        const userId = user?._id || user?.id;
        const total = data.reduce((sum, thread) => {
          const count = thread.unreadCount?.get?.(userId) || 0;
          return sum + count;
        }, 0);
        setUnreadCount(total);
      }
    } catch (error) {
      console.error('[Chat] Failed to fetch threads:', error);
    }
  }, [token, user?._id, user?.id]);

  // Initialize Socket.io connection
  useEffect(() => {
    if (!token || !user) return;

    const socketInstance = io(getSocketOrigin(), {
      path: '/api/socket.io',
      auth: { token },
      transports: ['polling', 'websocket'],
    });

    socketInstance.on('connect', () => {
      console.log('[Chat] Connected to Socket.io');
      setConnected(true);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[Chat] Disconnected from Socket.io:', reason);
      setConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('[Chat] Connection error:', error.message);
    });

    socketInstance.on('message:new', (message) => {
      console.log('[Chat] New message received:', message);
      // Update threads with new message
      fetchThreads();
    });

    setSocket(socketInstance);

    return () => {
      // Only disconnect if socket is actually connected
      if (socketInstance.connected) {
        socketInstance.disconnect();
      } else {
        // Just clean up listeners without disconnecting
        socketInstance.removeAllListeners();
      }
    };
  }, [token, user, fetchThreads]);

  // Initial fetch
  useEffect(() => {
    if (token && user) {
      fetchThreads();
    }
  }, [token, user, fetchThreads]);

  // Create or get thread
  const getOrCreateThread = useCallback(async ({ participants, subject, category }) => {
    if (!token) return null;

    try {
      const payload = { participants, subject, category };
      console.log('[Chat] Creating thread with payload:', payload);

      const response = await fetch(`${getApiUrl()}/chat/threads`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const thread = await response.json();
        await fetchThreads();
        return thread;
      } else {
        const error = await response.json();
        console.error('[Chat] Failed to create thread:', error);
      }
    } catch (error) {
      console.error('[Chat] Failed to create thread:', error);
    }

    return null;
  }, [token, fetchThreads]);

  const value = {
    socket,
    connected,
    threads,
    unreadCount,
    fetchThreads,
    getOrCreateThread,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}
