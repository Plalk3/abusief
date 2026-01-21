
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Box, 
  ShoppingCart, 
  Users, 
  UserCog, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu,
  Eye,
  Clock
} from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  user: User | null;
  onLogout: () => void;
}

export const Layout = ({ children, user, onLogout }: React.PropsWithChildren<LayoutProps>) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { to: '/attendance', icon: Clock, label: 'تسجيل الحضور' },
    { to: '/', icon: LayoutDashboard, label: 'لوحة التحكم', adminOnly: true },
    { to: '/inventory', icon: Box, label: 'المخزون' },
    { to: '/operations', icon: ShoppingCart, label: 'العمليات' },
    { to: '/customers', icon: Users, label: 'العملاء' },
    { to: '/users', icon: UserCog, label: 'المستخدمين', adminOnly: true },
    { to: '/reports', icon: BarChart3, label: 'التقارير', adminOnly: true },
    { to: '/settings', icon: Settings, label: 'الإعدادات' },
  ];

  const filteredNavItems = navItems.filter(item => !item.adminOnly || user?.role === 'admin');

  return (
    <div className="min-h-screen flex bg-[#f8f9fa]">
      {/* Sidebar - Right Side (RTL) */}
      <aside className={`fixed inset-y-0 right-0 z-40 w-64 bg-white border-l border-slate-100 shadow-sm transform transition-transform duration-200 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} md:translate-x-0`}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="h-20 flex items-center px-6 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-blue-200 shadow-lg">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-slate-800 text-sm">نظارات أبو سيف</h1>
                <p className="text-xs text-slate-400">إدارة المحل</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
                `}
              >
                <item.icon className="w-5 h-5" strokeWidth={1.5} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* User & Logout */}
          <div className="p-4 border-t border-slate-50">
             <button 
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" strokeWidth={1.5} />
              تسجيل الخروج
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:mr-64 min-h-screen flex flex-col transition-all duration-300">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Eye className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800">نظارات أبو سيف</span>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Top Bar (Desktop) */}
        <div className="hidden md:flex h-16 bg-white border-b border-slate-100 items-center justify-between px-8 sticky top-0 z-30">
           <h2 className="text-xl font-bold text-slate-800">
             {filteredNavItems.find(i => {
                const hash = window.location.hash.replace('#', '');
                return hash === i.to || (i.to !== '/' && hash.startsWith(i.to));
             })?.label || 'لوحة التحكم'}
           </h2>
           
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                 <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                    {user?.name.charAt(0)}
                 </div>
                 <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">{user?.name}</p>
                    <p className="text-[10px] text-slate-400">{user?.role === 'admin' ? 'مدير النظام' : 'مستخدم'}</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};
