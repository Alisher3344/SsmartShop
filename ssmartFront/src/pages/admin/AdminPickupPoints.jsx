import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Save, MapPin, Eye, EyeOff, UserCog, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminData } from '../../context/AdminDataContext';
import { pickupPointsApi } from '../../api/client';

const EMPTY_POINT = {
  name: { uz: '', ru: '' },
  address: { uz: '', ru: '' },
  phone: '',
  work_hours: '',
  active: true,
};

export default function AdminPickupPoints() {
  const { isSuperAdmin } = useAuth();
  const { pickupPoints, addPickupPoint, updatePickupPoint, deletePickupPoint, error } = useAdminData();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_POINT);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [adminPoint, setAdminPoint] = useState(null); // qaysi punkt uchun admin modal ochiq

  if (!isSuperAdmin) return <Navigate to="/dashboard" replace />;

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_POINT);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (point) => {
    setEditingId(point.id);
    setForm({
      name: point.name || { uz: '', ru: '' },
      address: point.address || { uz: '', ru: '' },
      phone: point.phone || '',
      work_hours: point.workHours || point.work_hours || '',
      active: point.active,
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_POINT);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const data = {
      name: form.name,
      address: form.address,
      phone: form.phone || null,
      workHours: form.work_hours || null,
      active: !!form.active,
    };
    setSubmitting(true);
    try {
      if (editingId) {
        await updatePickupPoint(editingId, data);
      } else {
        await addPickupPoint(data);
      }
      closeForm();
    } catch (err) {
      setFormError(err.message || 'Saqlashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`"${name}" punktini o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await deletePickupPoint(id);
    } catch (err) {
      alert("O'chirishda xatolik: " + (err.message || ''));
    }
  };

  const toggleActive = async (point) => {
    try {
      await updatePickupPoint(point.id, { active: !point.active });
    } catch (err) {
      alert("Yangilashda xatolik: " + (err.message || ''));
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Topshirish punktlari
            <span className="text-[10px] bg-accent-500 text-white px-2 py-0.5 rounded font-bold">SUPER</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Mijozlar buyurtmani olib ketishi mumkin bo'lgan joylar. Har punktga alohida admin biriktirish mumkin.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Yangi punkt
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          Backend xatosi: {error}
        </div>
      )}

      {/* Points grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pickupPoints.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500 card">
            <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Topshirish punkti mavjud emas</p>
          </div>
        ) : pickupPoints.map(point => (
          <div
            key={point.id}
            onClick={() => setAdminPoint(point)}
            className={`card p-4 cursor-pointer hover:shadow-md transition-shadow ${!point.active && 'opacity-60'}`}
          >
            <div className="flex items-start gap-2 mb-3">
              <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{point.name?.uz}</div>
                <div className="text-xs text-gray-500 truncate">{point.name?.ru}</div>
              </div>
            </div>

            <div className="text-sm text-gray-700 mb-1">📍 {point.address?.uz}</div>
            {point.phone && <div className="text-xs text-gray-600 mb-1">📞 {point.phone}</div>}
            {(point.workHours || point.work_hours) && (
              <div className="text-xs text-gray-600 mb-3">🕐 {point.workHours || point.work_hours}</div>
            )}

            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => toggleActive(point)}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  point.active
                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {point.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {point.active ? 'Faol' : 'Yashirin'}
              </button>
              <button
                onClick={() => setAdminPoint(point)}
                className="p-1.5 text-gray-600 hover:bg-blue-50 hover:text-blue-700 rounded-md transition-colors"
                title="Admin biriktirish"
              >
                <UserCog className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => openEdit(point)}
                className="p-1.5 text-gray-600 hover:bg-primary-50 hover:text-primary-700 rounded-md transition-colors"
                title="Tahrirlash"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(point.id, point.name?.uz)}
                className="p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors"
                title="O'chirish"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center mt-2">
              Admin biriktirish uchun kartaga bosing
            </p>
          </div>
        ))}
      </div>

      {/* Form modal (punkt) */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold">
                {editingId ? 'Punktni tahrirlash' : 'Yangi punkt'}
              </h2>
              <button onClick={closeForm} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom (UZ) *</label>
                  <input
                    required
                    value={form.name.uz}
                    onChange={(e) => setForm({ ...form, name: { ...form.name, uz: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom (RU) *</label>
                  <input
                    required
                    value={form.name.ru}
                    onChange={(e) => setForm({ ...form, name: { ...form.name, ru: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Manzil (UZ) *</label>
                  <input
                    required
                    value={form.address.uz}
                    onChange={(e) => setForm({ ...form, address: { ...form.address, uz: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Manzil (RU) *</label>
                  <input
                    required
                    value={form.address.ru}
                    onChange={(e) => setForm({ ...form, address: { ...form.address, ru: e.target.value } })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefon</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+998987770727"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Ish vaqti</label>
                  <input
                    value={form.work_hours}
                    onChange={(e) => setForm({ ...form, work_hours: e.target.value })}
                    placeholder="09:00 - 21:00"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-primary-600 w-4 h-4"
                />
                <span>Faol (mijozlarga ko'rsatiladi)</span>
              </label>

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
                  {submitting ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin modal */}
      {adminPoint && (
        <PickupAdminModal
          point={adminPoint}
          onClose={() => setAdminPoint(null)}
        />
      )}
    </div>
  );
}

// ============== Admin biriktirish modali ==============

function PickupAdminModal({ point, onClose }) {
  const [admin, setAdmin] = useState(undefined); // undefined=loading, null=yo'q, object=bor
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', full_name: '', password: '' });
  const [editing, setEditing] = useState(false);

  // Adminni yuklash
  useEffect(() => {
    let alive = true;
    setLoading(true);
    pickupPointsApi.getAdmin(point.id)
      .then(res => { if (alive) setAdmin(res); })
      .catch(() => { if (alive) setAdmin(null); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [point.id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await pickupPointsApi.createAdmin(point.id, {
        email: form.email,
        full_name: form.full_name || null,
        password: form.password,
      });
      setAdmin(created);
      setForm({ email: '', full_name: '', password: '' });
    } catch (err) {
      setError(err.message || 'Yaratishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const updates = {};
      if (form.email && form.email !== admin.email) updates.email = form.email;
      if (form.full_name !== (admin.full_name || '')) updates.full_name = form.full_name || null;
      if (form.password) updates.password = form.password;
      const updated = await pickupPointsApi.updateAdmin(point.id, updates);
      setAdmin(updated);
      setEditing(false);
      setForm({ email: '', full_name: '', password: '' });
    } catch (err) {
      setError(err.message || 'Yangilashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Adminni o'chirishni tasdiqlaysizmi?")) return;
    setSubmitting(true);
    try {
      await pickupPointsApi.deleteAdmin(point.id);
      setAdmin(null);
    } catch (err) {
      setError(err.message || "O'chirishda xatolik");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = () => {
    setForm({ email: admin.email, full_name: admin.full_name || '', password: '' });
    setEditing(true);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between z-10">
          <div className="min-w-0">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <UserCog className="w-5 h-5 text-blue-600" />
              Punkt admini
            </h2>
            <p className="text-xs text-gray-500 truncate">{point.name?.uz} — {point.address?.uz}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : admin && !editing ? (
            <>
              <div className="card p-4 bg-blue-50 border-blue-200 mb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    {(admin.full_name || admin.email)[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{admin.full_name || '—'}</div>
                    <div className="text-xs text-gray-600 truncate">{admin.email}</div>
                  </div>
                </div>
                <div className="text-xs text-gray-700 space-y-1 mt-3 pt-3 border-t border-blue-200">
                  <div>Rol: <strong>pickup_admin</strong></div>
                  <div>Holat: {admin.is_active ? '✓ Faol' : '✗ Faol emas'}</div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 mb-4">
                Admin <code className="bg-white px-1.5 py-0.5 rounded">http://localhost:5174</code> manzili orqali kirishi mumkin
              </div>

              {error && (
                <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={startEdit} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <Pencil className="w-4 h-4" />
                  Tahrirlash
                </button>
                <button
                  onClick={handleDelete}
                  disabled={submitting}
                  className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  O'chirish
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={admin && editing ? handleUpdate : handleCreate} className="space-y-3">
              {!admin && (
                <p className="text-sm text-gray-600 mb-2">
                  Bu punktga hali admin biriktirilmagan. Yangi admin yarating:
                </p>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email (login) *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="qarshi-admin@ssmart.uz"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ism Familiya</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Aliqulov Alisher"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <KeyRound className="w-3.5 h-3.5 inline mr-1" />
                  Parol {editing ? "(o'zgartirmasangiz bo'sh qoldiring)" : "*"}
                </label>
                <input
                  type="text"
                  required={!editing}
                  minLength={editing ? 0 : 6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editing ? "Bo'sh qoldiring" : "Kamida 6 ta belgi"}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm font-mono"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-3 border-t border-gray-100">
                {editing && (
                  <button
                    type="button"
                    onClick={() => { setEditing(false); setForm({ email: '', full_name: '', password: '' }); }}
                    className="btn-secondary flex-1"
                  >
                    Bekor qilish
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {submitting ? 'Saqlanmoqda...' : editing ? 'Yangilash' : 'Admin yaratish'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
