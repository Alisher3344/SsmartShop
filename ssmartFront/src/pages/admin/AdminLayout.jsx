import { Outlet, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { Package, Image as ImageIcon, LogOut, Tag, BarChart3, Home, Menu, X, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { user, logout, isSuperAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/dashboard/login" replace />;
  if (!isSuperAdmin) return <Navigate to="/dashboard/login" replace />;

  const handleLogout = () => {
    logout();
    navigate('/dashboard/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: BarChart3, end: true, all: true },
    { to: '/dashboard/products', label: 'Mahsulotlar', icon: Package, all: true },
    // Faqat superadmin
    { to: '/dashboard/banners', label: 'Reklama bannerlar', icon: ImageIcon, superOnly: true },
    { to: '/dashboard/sales', label: 'Aksiyalar', icon: Tag, superOnly: true },
    { to: '/dashboard/pickup-points', label: 'Topshirish punktlari', icon: MapPin, superOnly: true },
  ];

  const visibleNav = navItems.filter(item => item.all || (item.superOnly && isSuperAdmin));

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-600 text-white'
        : 'text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform lg:transform-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
              <img src="/logo.png" alt="SMART" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-bold text-gray-900">SMART Admin</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wide">
                {isSuperAdmin ? 'Super Admin' : 'Admin'}
              </div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {visibleNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.superOnly && (
                <span className="ml-auto text-[9px] bg-accent-500 text-white px-1.5 py-0.5 rounded font-bold">
                  SUPER
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="p-3 border-t border-gray-100">
          <NavLink to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 mb-1">
            <Home className="w-4 h-4" />
            Saytga qaytish
          </NavLink>
          <div className="px-4 py-2 mb-1">
            <div className="text-xs text-gray-500">Hisob:</div>
            <div className="text-sm font-medium text-gray-900">{user.name}</div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold">Smart Admin</span>
        </div>

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
