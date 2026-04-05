import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Calendar, BookOpen, LogOut, User, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

const Sidebar = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const links = [
    { path: '/', label: 'Bosh sahifa', icon: LayoutDashboard },
    { path: '/schedule', label: 'Dars jadvali', icon: Calendar },
    { path: '/homework', label: 'Vazifalar', icon: BookOpen },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col fixed left-0 top-0 hidden md:flex">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
          <BookOpen className="w-8 h-8" />
          Smart Jadval
        </h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-indigo-50 text-indigo-600 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={20} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.full_name}</p>
            <p className="text-xs text-gray-500 truncate">@{user?.username}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
        >
          <LogOut size={18} />
          Chiqish
        </button>
      </div>
    </div>
  );
};

const MobileNav = () => {
    const { logout } = useAuth();
    const location = useLocation();
  
    const links = [
      { path: '/', label: 'Bosh sahifa', icon: LayoutDashboard },
      { path: '/schedule', label: 'Jadval', icon: Calendar },
      { path: '/homework', label: 'Vazifalar', icon: BookOpen },
    ];
  
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 z-50">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
                isActive ? 'text-indigo-600' : 'text-gray-500'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs">{link.label}</span>
            </Link>
          );
        })}
        <button onClick={logout} className="flex flex-col items-center gap-1 p-2 text-red-500">
            <LogOut size={24} />
            <span className="text-xs">Chiqish</span>
        </button>
      </div>
    );
  };

export const Layout = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Yuklanmoqda...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Sidebar />
      <div className="md:ml-64 pb-20 md:pb-0 min-h-screen">
        <main className="p-4 md:p-8 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Outlet />
            </motion.div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
};
