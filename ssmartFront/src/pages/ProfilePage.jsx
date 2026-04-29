import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package, MessageSquare, Info, Tag, LogOut, Clock, CheckCircle2, XCircle, MapPin, Star, Send, X } from 'lucide-react';
import { resolveImage, ordersApi, reviewsApi } from '../api/client';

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

const STATUS_META = {
  pending: {
    label: 'Buyurtmangiz tasdiqlanmoqda',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  confirmed: {
    label: 'Tasdiqlandi — punktga jo\'natilmoqda',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Clock,
  },
  ready: {
    label: 'Mahsulot punktda tayyor — olib ketishingiz mumkin',
    color: 'bg-green-50 text-green-700 border-green-200',
    icon: CheckCircle2,
  },
  delivered: {
    label: 'Buyurtma topshirildi ✓',
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Buyurtmangiz bekor qilindi',
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
};

function formatPrice(n) {
  return new Intl.NumberFormat('uz-UZ').format(n);
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await ordersApi.myOrders();
      setOrders(list);
    } catch (e) {
      setError(e.message || "Buyurtmalarni yuklab bo'lmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const handleCancel = async (id) => {
    if (!confirm("Buyurtmani bekor qilishni tasdiqlaysizmi?")) return;
    try {
      await ordersApi.cancelMine(id);
      await refresh();
    } catch (e) {
      alert("Bekor qilishda xato: " + (e.message || ''));
    }
  };

  const filtered = orders.filter(o => {
    if (filter === 'all') return true;
    if (filter === 'active') return o.status === 'pending' || o.status === 'confirmed';
    return o.status === filter;
  });

  const filters = [
    { id: 'all', label: 'Barcha buyurtmalar' },
    { id: 'pending', label: 'Kutilmoqda' },
    { id: 'confirmed', label: 'Tasdiqlangan' },
    { id: 'cancelled', label: 'Bekor qilingan' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Buyurtmalarim</h1>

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

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Buyurtmalar yo'q</h3>
          <p className="text-sm text-gray-500">Hozircha bu turdagi buyurtmangiz yo'q</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(order => {
            const meta = STATUS_META[order.status] || STATUS_META.pending;
            const Icon = meta.icon;
            return (
              <div key={order.id} className="card p-4">
                <div className={`mb-3 px-3 py-2 rounded-lg border ${meta.color} flex items-center gap-2 text-sm font-medium`}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1">{meta.label}</span>
                  <span className="text-xs opacity-75">#{order.id}</span>
                </div>

                {order.status === 'ready' && order.pickupCode && (
                  <div className="mb-3 p-3 bg-green-50 border-2 border-dashed border-green-300 rounded-lg text-center">
                    <div className="text-xs text-green-700 mb-1 font-medium">
                      🔢 Olib ketish kodi (punkt admin'ga ko'rsating):
                    </div>
                    <div className="font-mono text-2xl font-bold text-green-900 tracking-[0.3em] py-1">
                      {order.pickupCode}
                    </div>
                  </div>
                )}

                <div className="space-y-2 mb-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={resolveImage(item.image)}
                          alt=""
                          className="w-12 h-12 rounded-lg object-cover bg-gray-50 flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {item.name?.uz || item.name?.ru || '—'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.qty} × {formatPrice(item.price)} so'm
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-gray-600 space-y-1 pt-3 border-t border-gray-100">
                  {order.deliveryType === 'pickup' && order.pickupPointName && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <span>{order.pickupPointName.uz} — {order.pickupPointAddress?.uz}</span>
                    </div>
                  )}
                  {order.deliveryType === 'courier' && (
                    <div>📦 Yetkazib berish: {order.deliveryAddress}</div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-lg">{formatPrice(order.total)} so'm</span>
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(order.id)}
                      className="text-sm text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors"
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StarRow({ value, onChange, size = 6 }) {
  const cls = `w-${size} h-${size}`;
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          className={onChange ? "transition-transform hover:scale-110" : ""}
          disabled={!onChange}
        >
          <Star
            className={cls}
            fill={n <= value ? "#f59e0b" : "none"}
            stroke={n <= value ? "#f59e0b" : "#9ca3af"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewsTab() {
  const [tab, setTab] = useState('pending'); // 'pending' | 'mine'
  const [pending, setPending] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingItem, setEditingItem] = useState(null); // {productId, orderId, name, image}

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, m] = await Promise.all([
        reviewsApi.myPending(),
        reviewsApi.myReviews(),
      ]);
      setPending(p);
      setMine(m);
    } catch (e) {
      setError(e.message || "Yuklab bo'lmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-5">Sharhlar</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('pending')}
          className={`px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${
            tab === 'pending'
              ? 'bg-gray-900 text-white'
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Yozilmaganlar {pending.length > 0 && (
            <span className={`ml-1.5 inline-block min-w-[20px] px-1.5 rounded-full text-xs ${
              tab === 'pending' ? 'bg-white text-gray-900' : 'bg-primary-600 text-white'
            }`}>{pending.length}</span>
          )}
        </button>
        <button
          onClick={() => setTab('mine')}
          className={`px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${
            tab === 'mine'
              ? 'bg-gray-900 text-white'
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Mening sharhlarim
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}

      {!loading && tab === 'pending' && (
        pending.length === 0 ? (
          <div className="card p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Sharh yozilmagan mahsulotlar yo'q</p>
            <p className="text-xs text-gray-400 mt-1">Punktdan olib ketgan mahsulotlaringiz shu yerda chiqadi</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pending.map((item) => (
              <div key={`${item.productId}-${item.orderId}`} className="card p-3 flex gap-3">
                <div className="w-20 h-20 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                  {item.image && (
                    <img
                      src={resolveImage(item.image)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="font-medium text-sm line-clamp-2">{item.name?.uz || item.name?.ru}</div>
                  <button
                    onClick={() => setEditingItem(item)}
                    className="mt-auto self-start text-xs px-3 py-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-full font-medium transition-colors"
                  >
                    + Sharh yozish
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {!loading && tab === 'mine' && (
        mine.length === 0 ? (
          <div className="card p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Hozircha sharh yozmagansiz</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mine.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex gap-3 mb-3">
                  <div className="w-14 h-14 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                    {r.productImage && (
                      <img src={resolveImage(r.productImage)} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{r.productName?.uz || '—'}</div>
                    <StarRow value={r.rating} size={4} />
                  </div>
                </div>
                {r.text && <p className="text-sm text-gray-700">{r.text}</p>}
                <div className="text-xs text-gray-400 mt-2">
                  {new Date(r.createdAt).toLocaleDateString('uz-UZ')}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {editingItem && (
        <ReviewModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={async () => { setEditingItem(null); await refresh(); }}
        />
      )}
    </div>
  );
}

function ReviewModal({ item, onClose, onSaved }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (rating < 1) {
      setError("Iltimos, yulduz tanlang");
      return;
    }
    setSubmitting(true);
    try {
      await reviewsApi.create({
        productId: item.productId,
        orderId: item.orderId,
        rating,
        text: text.trim() || null,
      });
      onSaved();
    } catch (e) {
      setError(e.message || "Yuborib bo'lmadi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Sharh yozish</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex gap-3 items-center">
            <div className="w-14 h-14 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
              {item.image && (
                <img src={resolveImage(item.image)} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="font-medium text-sm">{item.name?.uz || item.name?.ru}</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bahoyingiz</label>
            <StarRow value={rating} onChange={setRating} size={8} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Sharh matni (ixtiyoriy)
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Mahsulot haqida fikringizni yozing..."
              rows={4}
              maxLength={2000}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm resize-none"
            />
            <div className="text-[10px] text-gray-400 text-right mt-1">{text.length} / 2000</div>
          </div>

          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">{error}</div>
          )}

          <div className="flex gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary flex-1 disabled:opacity-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Yuborilmoqda...' : 'Yuborish'}
            </button>
          </div>
        </form>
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
