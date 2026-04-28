import { useEffect, useState } from 'react'
import { LogOut, MapPin, Phone, Clock, Package } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { pickupApi } from '../api/client'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [point, setPoint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    pickupApi
      .myPoint()
      .then(setPoint)
      .catch((e) => setError(e.message || "Punktni yuklab bo'lmadi"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900">Punkt admin paneli</h1>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Chiqish</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="card p-6 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {point && !loading && (
          <>
            {/* Punkt karti */}
            <div className="card p-5 sm:p-6 mb-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-7 h-7 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-900">{point.name?.uz}</h2>
                  <p className="text-sm text-gray-500">{point.name?.ru}</p>
                  <div className="mt-2 flex items-center gap-2">
                    {point.active ? (
                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">
                        ✓ Faol
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-medium">
                        Faol emas
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-gray-700">{point.address?.uz}</div>
                </div>
                {point.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <a href={`tel:${point.phone}`} className="text-sm text-gray-700 hover:text-primary-600">
                      {point.phone}
                    </a>
                  </div>
                )}
                {(point.workHours || point.work_hours) && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div className="text-sm text-gray-700">{point.workHours || point.work_hours}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Buyurtmalar (placeholder) */}
            <div className="card p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-primary-600" />
                <h3 className="font-bold text-gray-900">Buyurtmalar</h3>
              </div>
              <div className="text-center py-12 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">
                  Bu punktga biriktirilgan buyurtmalar bu yerda ko'rinadi
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  (Buyurtma tizimi tez orada qo'shiladi)
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
