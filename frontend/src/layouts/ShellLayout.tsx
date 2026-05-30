import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import {
  LayoutDashboard,
  CheckSquare,
  Layers,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  Plus
} from 'lucide-react';

export const ShellLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Tasks Board', path: '/tasks', icon: CheckSquare },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#08070d]">
      {/* Sidebar for Desktop */}
      <aside className="glass-panel hidden w-64 flex-col border-r border-white/5 md:flex">
        {/* Logo Branding */}
        <div className="flex h-20 items-center justify-between px-6">
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg shadow-[0_0_15px_rgba(139,92,246,0.5)]">
              <CheckSquare className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              TaskFlow<span className="text-purple-400">Pro</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-4 py-6">
          {navigation.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-200 border-l-2 border-purple-500 shadow-[inset_0_0_10px_rgba(139,92,246,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-purple-400' : 'text-gray-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile & Action */}
        <div className="border-t border-white/5 p-4">
          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3">
            <div className="flex items-center space-x-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/20 text-purple-300">
                <UserIcon className="h-5 w-5" />
              </div>
              <div className="overflow-hidden">
                <h4 className="truncate text-xs font-semibold text-white">{user?.name}</h4>
                <div className="flex items-center space-x-1">
                  <span className="text-[10px] text-gray-400 truncate">{user?.email}</span>
                  <span className={`rounded-full px-1.5 py-0.2 text-[8px] font-bold ${
                    user?.role === 'ADMIN' ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <div className="md:hidden">
        {isMobileOpen && (
          <div className="fixed inset-0 z-40 flex">
            {/* Backdrop overlay */}
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />

            {/* Sidebar drawer panel */}
            <aside className="glass-panel relative flex w-64 flex-col border-r border-white/5 bg-[#0e0c1a] p-4 text-white">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg">
                    <CheckSquare className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-lg font-bold">TaskFlowPro</span>
                </div>
                <button onClick={() => setIsMobileOpen(false)}>
                  <X className="h-6 w-6 text-gray-400 hover:text-white" />
                </button>
              </div>

              <nav className="flex-1 space-y-1">
                {navigation.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium ${
                        isActive ? 'bg-purple-600/20 text-purple-200' : 'text-gray-400 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-white/5 pt-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/20">
                    <UserIcon className="h-5 w-5 text-purple-300" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold">{user?.name}</h4>
                    <span className="text-[10px] text-gray-400">{user?.role}</span>
                  </div>
                </div>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-400">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Main View Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="glass-panel flex h-16 items-center justify-between border-b border-white/5 px-6 md:hidden">
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg">
              <CheckSquare className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">TaskFlowPro</span>
          </Link>
          <button onClick={() => setIsMobileOpen(true)} className="text-gray-400 hover:text-white">
            <Menu className="h-6 w-6" />
          </button>
        </header>

        {/* Dynamic Inner Router Views */}
        <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10">
          {children}
        </main>
      </div>
    </div>
  );
};
