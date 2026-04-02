import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children, token }) => {
  const [socket,        setSocket]        = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!token) return;
    const s = io('http://localhost:4000', { auth: { token } });
    s.on('connect',      () => console.log('🔌 Socket connected'));
    s.on('notification', (data) => setNotifications(prev => [data, ...prev]));
    s.on('taskMoved',    (data) => console.log('Task moved:', data));
    setSocket(s);
    return () => s.disconnect();
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, notifications, setNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
