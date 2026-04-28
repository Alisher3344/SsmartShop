import { Package, Tag, Image as ImageIcon, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminData } from '../../context/AdminDataContext';

export default function AdminDashboard() {
  const { user, isSuperAdmin } = useAuth();
  const { products, banners, saleProducts, activeBanners } = useAdminData();

  const lowStock = products.filter(p => p.stock < 5);
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  const stats = [
    { label: 'Jami mahsulotlar', value: products.length, icon: Package, color: 'bg-blue-50 text-blue-600' },
    { label: 'Aksiyada', value: saleProducts.length, icon: Tag, color: 'bg-orange-50 text-orange-600' },
    { label: 'Faol bannerlar', value: activeBanners.length, icon: ImageIcon, color: 'bg-green-50 text-green-600' },
    { label: 'Kam qolgan', value: lowStock.length, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Salom, {user.name} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isSuperAdmin
            ? "Sizda barcha imkoniyatlar mavjud (super admin)"
            : "Sizda mahsulot boshqaruvi imkoniyati mavjud"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="card p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Total inventory value */}
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <TrendingUp className="w-4 h-4" />
            Inventar qiymati
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {new Intl.NumberFormat('ru-RU').format(totalValue)} so'm
          </div>
          <div className="text-xs text-gray-500 mt-2">
            Barcha mahsulotlar zaxirasi qiymati
          </div>
        </div>

        {/* Low stock alert */}
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            Kam qolgan mahsulotlar
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-gray-500">Hammasi yetarli ✓</p>
          ) : (
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {lowStock.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span className="truncate flex-1">{p.name.uz}</span>
                  <span className="text-red-600 font-semibold ml-2">{p.stock} ta</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Role info */}
      <div className="mt-6 card p-5 bg-gradient-to-br from-primary-50 to-blue-50 border-primary-100">
        <h3 className="font-semibold mb-2 text-gray-900">Sizning huquqlaringiz:</h3>
        <ul className="text-sm space-y-1.5 text-gray-700">
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span> Mahsulot qo'shish, tahrirlash, o'chirish
          </li>
          {isSuperAdmin ? (
            <>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Reklama bannerlarni boshqarish
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Mahsulotlarni aksiyaga qo'yish
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Barcha statistikani ko'rish
              </li>
            </>
          ) : (
            <>
              <li className="flex items-center gap-2 text-gray-400">
                <span>✗</span> Reklama bannerlarni boshqarish (faqat super admin)
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <span>✗</span> Mahsulotlarni aksiyaga qo'yish (faqat super admin)
              </li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
}
