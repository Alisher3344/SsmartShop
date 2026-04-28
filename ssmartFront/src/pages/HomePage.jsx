import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Truck, ShieldCheck, CreditCard, Headphones } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import PromoCarousel from '../components/PromoCarousel';
import { useAdminData } from '../context/AdminDataContext';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { products, saleProducts } = useAdminData();

  const popularProducts = products.slice(0, 8);
  // Avval aksiyaga qo'yilganlar, agar yo'q bo'lsa - oldPrice borlar
  const discountProducts = saleProducts.length > 0
    ? saleProducts.slice(0, 8)
    : products.filter(p => p.oldPrice).slice(0, 8);

  const features = [
    { icon: Truck, title: { uz: "Tez yetkazib berish", ru: "Быстрая доставка" }, desc: { uz: "1-3 kun ichida", ru: "За 1-3 дня" } },
    { icon: ShieldCheck, title: { uz: "Rasmiy kafolat", ru: "Официальная гарантия" }, desc: { uz: "Barcha mahsulotlarga", ru: "На все товары" } },
    { icon: CreditCard, title: { uz: "Muddatli to'lov", ru: "Рассрочка" }, desc: { uz: "0% foiz, 12 oygacha", ru: "0%, до 12 месяцев" } },
    { icon: Headphones, title: { uz: "24/7 qo'llab-quvvatlash", ru: "Поддержка 24/7" }, desc: { uz: "Doim aloqadamiz", ru: "Всегда на связи" } },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero karusel - Apple-style */}
      <PromoCarousel />

      {/* Features */}
      <section className="container-custom py-8 md:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {features.map((feature, idx) => (
            <div key={idx} className="card p-3 md:p-4 flex items-start gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-4 h-4 md:w-5 md:h-5 text-primary-600" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-xs md:text-sm text-gray-900 mb-0.5">
                  {feature.title[lang]}
                </h3>
                <p className="text-[11px] md:text-xs text-gray-500">{feature.desc[lang]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular */}
      <section className="container-custom py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{t('products.popular')}</h2>
          <Link to="/catalog" className="text-primary-600 text-sm font-medium hover:underline flex items-center gap-1">
            {t('products.details')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {popularProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Discounts */}
      {discountProducts.length > 0 && (
        <section className="container-custom py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              🔥 {t('products.discount')}
            </h2>
            <Link to="/catalog" className="text-primary-600 text-sm font-medium hover:underline flex items-center gap-1">
              {t('common.showAll')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {discountProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
