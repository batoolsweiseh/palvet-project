import React, { useRef } from 'react';
import ProductCard from './ProductCard';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const FeaturedProducts = ({ products, onAddToCart, isFavorite, onToggleFavorite, onProductClick }) => {
    const scrollRef = useRef(null);

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = 300;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    if (!products || products.length === 0) return null;

    return (
        <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-xl md:text-2xl font-bold text-[#002744] flex items-center gap-2">
                    <Sparkles className="text-yellow-500 fill-yellow-500" size={24} />
                    <span>منتجات مقترحة لك</span>
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => scroll('right')}
                        className="p-2 rounded-full bg-white shadow-sm border border-gray-100 hover:bg-gray-50 text-gray-600 transition-all active:scale-95"
                    >
                        <ChevronRight size={20} />
                    </button>
                    <button
                        onClick={() => scroll('left')}
                        className="p-2 rounded-full bg-white shadow-sm border border-gray-100 hover:bg-gray-50 text-gray-600 transition-all active:scale-95"
                    >
                        <ChevronLeft size={20} />
                    </button>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto pb-6 px-1 scrollbar-hide snap-x snap-mandatory"
                dir="rtl"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {products.map((product) => (
                    <div key={product.id} className="min-w-[180px] w-[180px] md:min-w-[220px] md:w-[220px] snap-start">
                        <ProductCard
                            product={product}
                            isFavorite={isFavorite ? isFavorite(product.id) : false}
                            onToggleFavorite={(id) => onToggleFavorite && onToggleFavorite(id, 'product')}
                            onAddToCart={onAddToCart}
                            onClick={() => onProductClick && onProductClick(product)}
                            compact={true} // Re-using the compact mode for a sleek look
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FeaturedProducts;
