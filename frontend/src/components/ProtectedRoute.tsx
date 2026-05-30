import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';

const WebSocketSync: React.FC = () => {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    // Establish connection to host reverse-proxy (Nginx handles proxying to backend)
    const socket = io({
      transports: ['websocket', 'polling'],
    });

    console.log('📡 Connecting to WebSockets...');

    socket.on('connect', () => {
      console.log('🔌 Connected to WebSockets successfully.');
    });

    socket.on('TASK_CREATED', (data) => {
      console.log('✨ Live update: TASK_CREATED', data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    });

    socket.on('TASK_UPDATED', (data) => {
      console.log('✨ Live update: TASK_UPDATED', data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    });

    socket.on('TASK_DELETED', (data) => {
      console.log('✨ Live update: TASK_DELETED', data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    });

    return () => {
      console.log('🔌 Disconnecting WebSockets...');
      socket.disconnect();
    };
  }, [queryClient]);

  return null;
};

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#08070d]">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-t-purple-500 border-r-transparent border-b-pink-500 border-l-transparent"></div>
          <div className="absolute h-10 w-10 animate-pulse rounded-full bg-purple-500/20 blur-md"></div>
        </div>
      </div>
    );
  }

  return isAuthenticated ? (
    <>
      <WebSocketSync />
      <Outlet />
    </>
  ) : (
    <Navigate to="/login" replace />
  );
};
