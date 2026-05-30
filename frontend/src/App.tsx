import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { ShellLayout } from './layouts/ShellLayout.js';
import { Dashboard } from './pages/Dashboard.js';
import { TasksBoard } from './pages/TasksBoard.js';
import { Login } from './pages/Login.js';
import { Register } from './pages/Register.js';

// Setup high-performance TanStack Query Client with optimized cache configurations
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevents aggressive background re-fetches
      retry: 1, // Only retry failed requests once
      staleTime: 5 * 60 * 1000, // Caches data for 5 minutes
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Authentication Pathways */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected SaaS App Workspace Pathways */}
            <Route element={<ProtectedRoute />}>
              <Route
                path="/"
                element={
                  <ShellLayout>
                    <Dashboard />
                  </ShellLayout>
                }
              />
              <Route
                path="/tasks"
                element={
                  <ShellLayout>
                    <TasksBoard />
                  </ShellLayout>
                }
              />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
