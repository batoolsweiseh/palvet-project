import React from 'react';
import { Heart, Star, ShoppingCart, X, Sparkles, Info, AlertCircle } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { api } from '../../utils/api';

const ProductCard = React.memo(({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onRemove,
  showRemoveButton = false,
  onClick,
  compact = false // New prop for ultra-compact mode (AI suggestions)
}) => {
  const theme = useTheme() || {};

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    onToggleFavorite(product.id);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    onAddToCart(product, e);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onRemove(product.id);
  };

  return (
    <div
      className={`bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md sm:hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-pointer flex flex-col h-full ${compact ? 'text-xs' : ''}`}
      onClick={onClick}
    >
      {/* Image Container */}
      <div className={`relative bg-gray-50 overflow-hidden ${compact ? 'h-[120px]' : 'aspect-square sm:aspect-[4/3]'}`}>
        <img
          src={api.getImageUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Favorite Button */}
        <div className="absolute top-2 left-2 z-10">
          <button
            onClick={handleFavoriteClick}
            className={`bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 transition-all active:scale-90 ${compact ? 'w-6 h-6' : 'w-8 h-8 sm:w-9 sm:h-9'}`}
          >
            <Heart
              size={compact ? 12 : 16}
              className={`${isFavorite ? "text-red-500 fill-current" : "text-gray-400"}`}
            />
          </button>
        </div>

        {/* Type Badge */}
        {product.animal_type && (
          <div className="absolute top-2 right-2 z-10">
            <span className={`bg-white/90 backdrop-blur-sm shadow-sm rounded-lg font-bold text-gray-700 ${compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-1 text-[9px] sm:text-[10px]'}`}>
              {product.animal_type === 'cat' ? '🐈' : product.animal_type === 'dog' ? '🐕' : product.animal_type === 'bird' ? '🐦' : '🐾'}
            </span>
          </div>
        )}

        {showRemoveButton && (
          <div className="absolute top-2 right-2 z-10">
            <button
              onClick={handleRemove}
              className={`bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 transition-all active:scale-90 text-red-500 ${compact ? 'w-6 h-6' : 'w-8 h-8 sm:w-9 sm:h-9'}`}
            >
              <X size={compact ? 12 : 16} />
            </button>
          </div>
        )}

        {/* Clinic Tag */}
        <div className={`absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm text-white px-2 py-0.5 rounded z-10 ${compact ? 'text-[8px]' : 'text-[8px] sm:text-[10px]'}`}>
          {product.clinicName}
        </div>
      </div>

      {/* Content Area */}
      <div className={`${compact ? 'p-2' : 'p-3 sm:p-2.5'} text-right flex flex-col flex-grow`}>
        {/* Rating */}
        <div className="flex items-center gap-1 mb-1">
          <Star size={compact ? 8 : 10} className="text-yellow-500 fill-current" />
          <span className={`${compact ? 'text-[9px]' : 'text-[9px] sm:text-[10px]'} font-bold text-gray-600`}>{product.rating || '0.0'}</span>
        </div>

        <h3 className={`font-bold text-gray-800 leading-tight line-clamp-2 mb-1 flex-grow ${compact ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
          {product.name}
        </h3>

        {/* Description/AI Reason */}
        {(product.recommendation_reason || product.aiReason) && (
          <div className="mb-2 p-3 rounded-xl bg-blue-50/50 border border-blue-100 flex flex-col gap-2 shadow-sm">
            <div className="flex items-start gap-2">
              <Sparkles size={compact ? 12 : 14} className="text-blue-600 shrink-0 mt-0.5" />
              <p className={`text-blue-900 leading-relaxed font-bold text-right ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
                {product.recommendation_reason || product.aiReason}
              </p>
            </div>

            {product.aiWarnings && (
              <div className="pt-2 border-t border-blue-200/50 flex items-start gap-2">
                <AlertCircle size={compact ? 10 : 12} className="text-red-500 shrink-0 mt-0.5" />
                <p className={`text-red-800 leading-relaxed font-black text-right italic ${compact ? 'text-[8px]' : 'text-[9px]'}`}>
                  <span className="bg-red-100 px-1 rounded ml-1">تنبيه طبي:</span> {product.aiWarnings}
                </p>
              </div>
            )}
          </div>
        )}

        {!product.recommendation_reason && !product.aiReason && (
          <p className={`text-gray-500 line-clamp-2 text-right mb-2 ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
            {product.description || product.short_description || 'انقر لمشاهدة التفاصيل الكاملة'}
          </p>
        )}

        {/* Price & Action */}
        <div className="mt-auto pt-2 border-t border-gray-50">
          <div className="flex items-center justify-between gap-1 mb-2">
            <div className="flex flex-col">
              <span className={`${compact ? 'text-sm' : 'text-base sm:text-lg'} font-bold text-green-600 leading-none`}>{product.price} ₪</span>
              {product.originalPrice && (
                <span className={`${compact ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'} text-gray-400 line-through`}>{product.originalPrice} ₪</span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all active:scale-95 disabled:bg-gray-100 disabled:text-gray-400 flex items-center justify-center gap-2 font-bold shadow-sm ${compact ? 'py-1.5 text-[10px]' : 'py-2.5 sm:py-1.5 text-[11px] sm:text-xs'}`}
          >
            <ShoppingCart size={compact ? 12 : 14} />
            <span>إضافة للسلة</span>
          </button>
        </div>
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
