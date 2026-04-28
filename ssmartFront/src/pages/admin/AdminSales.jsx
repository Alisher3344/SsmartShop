import { Navigate } from 'react-router-dom';
import { Tag, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminData } from '../../context/AdminDataContext';
import { categories, formatPrice } from '../../data/products';

export default function AdminSales() {
  const { isSuperAdmin } = useAuth();
  const { products, saleProducts, toggleSale } = useAdminData();

  if (!isSuperAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          Aksiyalar
          <span className="text-[10px] bg-accent-500 text-white px-2 py-0.5 rounded font-bold">SUPER</span>
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Mahsulotlarni aksiyaga qo'shing — ular bosh sahifada alohida ko'rsatiladi
        </p>
      </div>

      {/* Aktiv aksiyalar */}
      <div className="card p-5 mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Tag className="w-4 h-4 text-orange-500" />
          Faol aksiyalar ({saleProducts.length})
        </h2>
        {saleProducts.length === 0 ? (
          <p className="text-sm text-gray-500">Hozircha aksiyada mahsulot yo'q</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {saleProducts.map(p => (
              <div key={p.id} className="border border-orange-200 bg-orange-50 rounded-lg p-2 relative group">
                <button
                  onClick={() => toggleSale(p.id)}
                  className="absolute top-1 right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  title="Aksiyadan olish"
                >
                  <X className="w-3.5 h-3.5 text-red-600" />
                </button>
                <img src={p.image} alt="" className="w-full aspect-square object-cover rounded-md mb-2" onError={(e) => e.target.style.display = 'none'} />
                <div className="text-xs font-medium truncate">{p.name.uz}</div>
                <div className="text-xs text-orange-700 font-semibold">
                  {formatPrice(p.price)} so'm
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hammasi - aksiyaga qo'shish */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold">Barcha mahsulotlar</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Aksiyaga qo'shish uchun "Aksiyaga" tugmasini bosing
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Mahsulot</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 hidden md:table-cell">Kategoriya</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700">Narx</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                        {p.image && <img src={p.image} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />}
                      </div>
                      <span className="font-medium truncate">{p.name.uz}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                    {categories.find(c => c.id === p.category)?.name.uz || '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleSale(p.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        p.onSale
                          ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-700'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      {p.onSale ? '✓ Aksiyada' : "Aksiyaga qo'shish"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
