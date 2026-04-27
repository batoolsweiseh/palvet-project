import React from 'react';
import { X, Star, StoreIcon, ShoppingCart, Heart, Info, AlertTriangle, FlaskConical, PawPrint, Clock, ClipboardList, Sparkles } from 'lucide-react';
import { api } from '../../utils/api';

const ProductModal = React.memo(({ product, isOpen, onClose, isFavorite, onToggleFavorite, onAddToCart }) => {
  if (!isOpen || !product) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[1150] animate-in fade-in duration-300"
      dir="rtl"
    >
      <div className="bg-white w-full h-full sm:h-auto sm:max-w-3xl sm:max-h-[85vh] sm:rounded-[40px] overflow-hidden flex flex-col shadow-2xl relative">

        {/* Header - Mobile Only Close & Favorite */}
        <div className="flex sm:hidden items-center justify-between p-4 sticky top-0 bg-white/80 backdrop-blur-md z-30 border-b border-gray-50">
          <button
            onClick={onClose}
            className="p-2 bg-gray-100 rounded-full text-gray-600 active:scale-95 transition-all"
          >
            <X size={20} />
          </button>
          <button
            onClick={() => onToggleFavorite(product.id)}
            className={`p-2 rounded-full active:scale-95 transition-all ${isFavorite ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-400'}`}
          >
            <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Desktop Close Button */}
        <button
          onClick={onClose}
          className="hidden sm:flex absolute top-6 left-6 z-50 p-3 bg-white/95 backdrop-blur shadow-xl hover:bg-gray-100 transition-all border border-gray-100 active:scale-90 rounded-2xl group"
        >
          <X size={24} className="text-gray-900 transition-transform group-hover:rotate-90" />
        </button>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col w-full min-h-full">

            {/* Image Section */}
            <div className="w-full bg-gray-50/50 flex items-center justify-center p-4 md:p-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <img
                src={api.getImageUrl(product.image)}
                alt={product.name}
                className="w-full max-w-[200px] md:max-w-[280px] aspect-square object-contain drop-shadow-xl transition-transform duration-700 group-hover:scale-105"
              />

              {/* Favorite Button on Image */}
              <button
                onClick={() => onToggleFavorite(product.id)}
                className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm shadow-lg rounded-2xl hover:scale-110 active:scale-90 transition-all z-20"
              >
                <Heart
                  size={20}
                  className={`transition-colors ${isFavorite ? "text-red-500 fill-current" : "text-gray-400"}`}
                />
              </button>
            </div>

            {/* Info Section */}
            <div className="w-full flex flex-col p-6 md:p-8 text-right">
              {/* Category & Stats */}
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1.5 bg-green-600 text-white rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest shadow-lg shadow-green-100 text-center">
                  {product.category && !product.category.includes('?') ? product.category : 'منتج حصري'}
                </span>
                <div className="flex items-center gap-1.5 text-yellow-500 bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-100">
                  <Star size={14} className="fill-current" />
                  <span className="text-xs font-black">{product.rating || '5.0'}</span>
                </div>
                <div className="mr-auto flex items-center gap-1.5 text-slate-400 text-[10px] font-bold">
                  <span>SKU: {product.sku || 'PV-921'}</span>
                </div>
              </div>

              {/* Title & Brand */}
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-3 leading-[1.2]">
                {product.name}
              </h2>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 shrink-0">
                  <StoreIcon size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase leading-none mb-1">متوفر في</p>
                  <p className="text-sm font-black text-slate-700">{product.clinicName}</p>
                </div>
              </div>

              {/* Quick Specs Grid */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                <div className="bg-slate-50/80 backdrop-blur p-4 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <PawPrint size={16} />
                    <span className="text-[10px] font-black uppercase">نوع الأليف</span>
                  </div>
                  <span className="text-sm font-black text-slate-700">{product.supportedAnimals || 'الكل'}</span>
                </div>
                <div className="bg-slate-50/80 backdrop-blur p-4 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-orange-600 mb-1">
                    <Clock size={16} />
                    <span className="text-[10px] font-black uppercase">الفئة العمرية</span>
                  </div>
                  <span className="text-sm font-black text-slate-700">{product.ageRange || 'جميع الأعمار'}</span>
                </div>
              </div>

              {/* AI Recommendation Reason */}
              {(product.recommendation_reason || product.aiReason) && (
                <div className="mb-10 p-5 rounded-3xl bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-transparent border border-green-200 relative overflow-hidden group">
                  <Sparkles size={40} className="absolute -top-2 -left-2 text-green-500/10 rotate-12 transition-transform group-hover:rotate-45" />
                  <div className="flex items-start gap-3 relative z-10">
                    <div className="bg-green-500 text-white p-2 rounded-xl shadow-lg shadow-green-200">
                      <Sparkles size={18} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black text-green-700 uppercase tracking-wider mb-1">تحليل الخبير الذكي لك</h4>
                      <p className="text-sm text-green-900 leading-relaxed font-bold">
                        {product.recommendation_reason || product.aiReason}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Details Tabs/Content */}
              <div className="space-y-10">
                <section>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-900">وصف المنتج</h3>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line font-medium pr-4">
                    {product.description || product.longDescription || 'لا يوجد وصف تفصيلي متاح حالياً لهذا المنتج المميز.'}
                  </p>
                </section>

                {/* Medical section if available */}
                {(product.useCase || product.activeIngredients) && (
                  <section className="bg-indigo-50/50 p-6 rounded-[28px] border border-indigo-100 space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                      <FlaskConical className="text-indigo-600" size={20} />
                      <h3 className="text-[15px] font-black text-indigo-900">المواصفات الفنية والطبية</h3>
                    </div>
                    {product.useCase && (
                      <div>
                        <span className="text-[10px] font-black text-indigo-400 uppercase block mb-1">دواعي الاستعمال</span>
                        <p className="text-[13px] text-indigo-800 font-bold leading-relaxed">{product.useCase}</p>
                      </div>
                    )}
                    {product.activeIngredients && (
                      <div>
                        <span className="text-[10px] font-black text-indigo-400 uppercase block mb-1">المكونات الفعالة</span>
                        <p className="text-[13px] text-indigo-800 font-bold leading-relaxed">{product.activeIngredients}</p>
                      </div>
                    )}
                  </section>
                )}

                {/* Warning section */}
                {product.contraindications && (
                  <section className="p-6 rounded-[28px] bg-red-50 border border-red-100 border-dashed">
                    <div className="flex items-center gap-2 text-red-600 mb-3">
                      <AlertTriangle size={20} />
                      <h3 className="text-sm font-black">تحذيرات هامة</h3>
                    </div>
                    <p className="text-[12px] text-red-700 font-bold leading-relaxed">
                      {product.contraindications}
                    </p>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar (Footer) */}
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 p-6 sm:p-8 z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">

            {/* Price section */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-8 order-2 sm:order-1">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">السعر النهائي</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl md:text-5xl font-black text-green-600 tracking-tight leading-none">
                    {product.price}
                    <span className="text-xl font-black mr-1">₪</span>
                  </span>
                  {product.originalPrice && (
                    <span className="text-base text-gray-300 line-through font-bold">{product.originalPrice} ₪</span>
                  )}
                </div>
              </div>

              <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-black flex items-center gap-2 ${product.stock > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                <div className={`w-2 h-2 rounded-full animate-pulse ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                {product.stock > 0 ? 'متوفر للتسليم' : 'غير متوفر مؤقتاً'}
              </div>
            </div>

            {/* Buy button */}
            <button
              onClick={(e) => onAddToCart(product, e)}
              disabled={product.stock === 0}
              className="w-full sm:w-auto min-w-[280px] bg-green-600 hover:bg-green-700 text-white h-14 md:h-18 rounded-[28px] transition-all flex items-center justify-center gap-4 font-black shadow-2xl shadow-green-200 active:scale-95 disabled:grayscale disabled:opacity-50 order-1 sm:order-2"
            >
              <ShoppingCart size={24} />
              <span className="text-base md:text-xl">إضافة للسلة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

ProductModal.displayName = 'ProductModal';
export default ProductModal;
