import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package, MessageSquare, Info, Tag, LogOut, ChevronRight } from 'lucide-react';
import { resolveImage } from '../api/client';

const TABS = {
  orders: { id: 'orders', label: 'Buyurtmalarim', icon: Package },
  reviews: { id: 'reviews', label: 'Sharhlar', icon: MessageSquare },
  info: { id: 'info', label: "Ma'lumotlarim", icon: Info },
  promo: { id: 'promo', label: 'Ijtimoiy promokodlar', icon: Tag },
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ssmart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handler = () => {
      try {
        const saved = localStorage.getItem('ssmart_user');
        setUser(saved ? JSON.parse(saved) : null);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('ssmart-user-changed', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('ssmart-user-changed', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    if (!confirm("Akkountdan chiqishni tasdiqlaysizmi?")) return;
    localStorage.removeItem('ssmart_user');
    localStorage.removeItem('ssmart_user_token');
    window.dispatchEvent(new Event('ssmart-user-changed'));
    navigate('/');
  };

  const displayName = user.full_name || user.telegram_username || user.phone || 'Foydalanuvchi';

  return (
    <div className="container-custom py-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar */}
        <aside>
          {/* User card */}
          <div className="card p-4 mb-4 flex items-center gap-3">
            {user.photo_url ? (
              <img
                src={resolveImage(user.photo_url)}
                alt=""
                className="w-12 h-12 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                {displayName[0]?.toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="font-semibold text-gray-900 truncate">{displayName}</div>
              {user.phone && <div className="text-xs text-gray-500 truncate">{user.phone}</div>}
              {user.telegram_username && (
                <div className="text-xs text-[#229ED9]">@{user.telegram_username}</div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <nav className="card p-2 space-y-1">
            {Object.values(TABS).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">{tab.label}</span>
                  {tab.id === 'reviews' && (
                    <span className="w-2 h-2 bg-primary-600 rounded-full" />
                  )}
                </button>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-2 border-t border-gray-100 pt-3"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Chiqish</span>
            </button>
          </nav>
        </aside>

        {/* Main */}
        <main>
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'reviews' && <ReviewsTab />}
          {activeTab === 'info' && <InfoTab user={user} />}
          {activeTab === 'promo' && <PromoTab />}
        </main>
      </div>
    </div>
  );
}

function OrdersTab() {
  const [filter, setFilter] = useState('all');
  const filters = [
    { id: 'all', label: 'Barcha buyurtmalar' },
    { id: 'pending', label: "To'lov qilinmagan" },
    { id: 'active', label: 'Faol' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Buyurtmalarim</h1>

      {/* Filterlar */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === f.id
                ? 'bg-gray-900 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Bo'sh holat */}
      <div className="card p-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Package className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="font-semibold text-gray-900 mb-1">Buyurtmalar yo'q</h3>
        <p className="text-sm text-gray-500">
          Hozircha siz hech narsa buyurtma qilmagansiz
        </p>
      </div>
    </div>
  );
}

function ReviewsTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Sharhlar</h1>
      <div className="card p-12 text-center">
        <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-500">Hozircha sharh yozmagansiz</p>
      </div>
    </div>
  );
}

function InfoTab({ user }) {
  const fields = [
    { label: 'Ism Familiya', value: user.full_name || '—' },
    { label: 'Telefon', value: user.phone || '—' },
    { label: 'Telegram', value: user.telegram_username ? '@' + user.telegram_username : '—' },
    { label: 'Email', value: user.email || '—' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Ma'lumotlarim</h1>
      <div className="card divide-y divide-gray-100">
        {fields.map((f) => (
          <div key={f.label} className="px-5 py-4 flex items-center justify-between gap-3">
            <span className="text-sm text-gray-500">{f.label}</span>
            <span className="text-sm font-medium text-gray-900 text-right truncate">
              {f.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PromoTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Ijtimoiy promokodlar</h1>
      <div className="card p-12 text-center">
        <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-500">Hozircha promokodlar yo'q</p>
      </div>
    </div>
  );
}
