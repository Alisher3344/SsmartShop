import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Tag, X, Save } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { useAuth } from '../../context/AuthContext';
import { categories, formatPrice } from '../../data/products';
import { PRODUCT_BADGES } from '../../data/badges';
import ImageUpload from '../../components/ImageUpload';
import { resolveImage } from '../../api/client';

const EMPTY_PRODUCT = {
  name: { uz: '', ru: '' },
  description: { uz: '', ru: '' },
  price: '',
  oldPrice: '',
  category: 'large-appliances',
  subcategory: '',
  image: '',
  stock: '',
  rating: 4.5,
  creditMonths: 12,
  badges: [], // super admin tanlaydigan yorliqlar (sale, warranty, bestseller)
};

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, toggleSale, loading, error } = useAdminData();
  const { isSuperAdmin } = useAuth();

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const filtered = products
    .filter(p => filterCategory === 'all' || p.category === filterCategory)
    .filter(p => !search || p.name.uz.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({
      ...product,
      oldPrice: product.oldPrice || '',
      badges: product.badges || [], // eski mahsulotlarda yo'q bo'lsa
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const productData = {
      name: form.name,
      description: form.description,
      category: form.category,
      subcategory: form.subcategory || null,
      image: form.image,
      badges: form.badges || [],
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      stock: Number(form.stock),
      rating: Number(form.rating) || 4.5,
      creditMonths: Number(form.creditMonths) || 12,
      onSale: form.onSale || false,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateProduct(editingId, productData);
      } else {
        await addProduct(productData);
      }
      closeForm();
    } catch (err) {
      setFormError(err.message || 'Saqlashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  // Badge tanlash/olib tashlash (faqat super admin)
  const toggleBadge = (badgeId) => {
    setForm(prev => {
      const current = prev.badges || [];
      const exists = current.includes(badgeId);
      return {
        ...prev,
        badges: exists ? current.filter(id => id !== badgeId) : [...current, badgeId],
      };
    });
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`"${name}" mahsulotini o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await deleteProduct(id);
    } catch (err) {
      alert("O'chirishda xatolik: " + (err.message || ''));
    }
  };

  // Sub-categories for selected category
  const selectedCat = categories.find(c => c.id === form.category);
  const subcategoryOptions = selectedCat?.subcategories || [];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Mahsulotlar</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Jami: {products.length} ta {loading && '· yuklanmoqda...'}
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Yangi mahsulot
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          Backend xatosi: {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Mahsulot nomi bo'yicha qidirish..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
        >
          <option value="all">Barcha kategoriyalar</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name.uz}</option>
          ))}
        </select>
      </div>

      {/* Products table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Mahsulot</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 hidden md:table-cell">Kategoriya</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700">Narx</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700 hidden sm:table-cell">Zaxira</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700">Aksiya</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    Mahsulot topilmadi
                  </td>
                </tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                        {p.image && <img src={resolveImage(p.image)} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 truncate">{p.name.uz}</div>
                        <div className="text-xs text-gray-500 truncate">{p.name.ru}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                    {categories.find(c => c.id === p.category)?.name.uz || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="font-semibold">{formatPrice(p.price)}</div>
                    {p.oldPrice && (
                      <div className="text-xs text-gray-400 line-through">{formatPrice(p.oldPrice)}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    <span className={p.stock < 5 ? 'text-red-600 font-medium' : 'text-gray-700'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {isSuperAdmin ? (
                      <button
                        onClick={() => toggleSale(p.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          p.onSale
                            ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {p.onSale ? 'Aksiyada' : "Qo'yish"}
                      </button>
                    ) : (
                      <span className={`text-xs ${p.onSale ? 'text-orange-600 font-medium' : 'text-gray-400'}`}>
                        {p.onSale ? '🔥 Aksiyada' : '—'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 text-gray-600 hover:bg-primary-50 hover:text-primary-700 rounded-md transition-colors"
                        title="Tahrirlash"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id, p.name.uz)}
                        className="p-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingId ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo\'shish'}
              </h2>
              <button onClick={closeForm} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Nom (UZ) *
                  </label>
                  <input
                    required
                    value={form.name.uz}
                    onChange={(e) => setForm({ ...form, name: { ...form.name, uz: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Nom (RU) *
                  </label>
                  <input
                    required
                    value={form.name.ru}
                    onChange={(e) => setForm({ ...form, name: { ...form.name, ru: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tavsif (UZ)
                  </label>
                  <textarea
                    rows={2}
                    value={form.description.uz}
                    onChange={(e) => setForm({ ...form, description: { ...form.description, uz: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tavsif (RU)
                  </label>
                  <textarea
                    rows={2}
                    value={form.description.ru}
                    onChange={(e) => setForm({ ...form, description: { ...form.description, ru: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm resize-none"
                  />
                </div>
              </div>

              {/* Category + Subcategory */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Kategoriya *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '' })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name.uz}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Subkategoriya
                  </label>
                  <select
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="">— tanlang —</option>
                    {subcategoryOptions.map(s => (
                      <option key={s.id} value={s.id}>{s.name.uz}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price + OldPrice */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Narx (so'm) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Eski narx (chegirma)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Zaxira (dona) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              {/* Mahsulot rasmi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mahsulot rasmi *
                </label>
                <ImageUpload
                  value={form.image}
                  onChange={(img) => setForm({ ...form, image: img })}
                />
              </div>

              {/* Credit + Rating */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Muddatli to'lov (oy)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="36"
                    value={form.creditMonths}
                    onChange={(e) => setForm({ ...form, creditMonths: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Reyting (1-5)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              {/* Yorliqlar (badges) - faqat super admin uchun */}
              {isSuperAdmin && (
                <div className="border-t border-gray-100 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yorliqlar
                    <span className="ml-2 text-[10px] bg-accent-500 text-white px-1.5 py-0.5 rounded font-bold align-middle">SUPER</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Mahsulot kartasi rasmida ko'rsatiladigan yorliqlar (bir nechtasini tanlash mumkin)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT_BADGES.map(badge => {
                      const isSelected = (form.badges || []).includes(badge.id);
                      return (
                        <button
                          key={badge.id}
                          type="button"
                          onClick={() => toggleBadge(badge.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                            isSelected
                              ? `${badge.bgClass} ${badge.textClass} border-transparent shadow-md scale-105`
                              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span>{badge.icon}</span>
                          <span>{badge.label.uz}</span>
                          {isSelected && <span className="text-xs">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                  {(form.badges || []).length > 0 && (
                    <p className="text-xs text-green-700 mt-2">
                      ✓ Tanlangan: {form.badges.length} ta yorliq
                    </p>
                  )}
                </div>
              )}

              {/* Submit buttons */}
              {formError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {formError}
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={closeForm} disabled={submitting} className="btn-secondary flex-1 disabled:opacity-50">
                  Bekor qilish
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50">
                  <Save className="w-4 h-4" />
                  {submitting ? 'Saqlanmoqda...' : editingId ? 'Saqlash' : "Qo'shish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
