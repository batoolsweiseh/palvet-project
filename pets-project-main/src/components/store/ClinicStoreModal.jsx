import React, { useMemo, useState } from 'react';
import { X, MapPin, Star, StoreIcon, Search } from 'lucide-react';
import ProductCard from './ProductCard';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { api } from '../../utils/api';
import PetLoading from '../ui/PetLoading';

const ClinicStoreModal = ({ clinic, isOpen, onClose, onAddToCart, onToggleFavorite, isFavorite }) => {
    useLockBodyScroll(isOpen);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    React.useEffect(() => {
        const fetchClinicProducts = async () => {
            if (!clinic?.id || !isOpen) return;

            setLoading(true);
            setError(null);
            try {
                // Fetch products specifically for this clinic
                const response = await api.get(`/shared/store.php?clinic_id=${clinic.id}`);
                const data = response.data || response;
                const productsArray = data.products || (Array.isArray(data) ? data : []);

                // Transform to match local UI expectations
                const transformed = productsArray.map(p => ({
                    ...p,
                    id: p.id,
                    name: p.name || 'منتج غير معروف',
                    category: p.category_name || 'عام',
                    clinicName: p.clinic_name || clinic.name,
                    originalPrice: p.discount_price ? p.price : null,
                    price: p.discount_price || p.price,
                }));

                setProducts(transformed);
            } catch (err) {
                console.error('[ClinicStoreModal] Error fetching products:', err);
                setError('فشل تحميل منتجات العيادة.');
            } finally {
                setLoading(false);
            }
        };

        fetchClinicProducts();
    }, [clinic?.id, isOpen]);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            // Map our standard category IDs to the standard names used in the dropdown
            const catMap = { '1': 'food', '2': 'toys', '3': 'medicine', '4': 'accessories', '5': 'care', '7': 'shampoo' };
            const productCat = catMap[product.category_id] || product.category_id;
            const matchesCategory = selectedCategory === 'all' || productCat === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, selectedCategory]);

    if (!isOpen || !clinic) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[1100] overflow-y-auto" dir="rtl">
            <div className="min-h-screen px-4 text-center">
                {/* Overlay background */}
                <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={onClose}></div>

                {/* Modal Content */}
                <div className="inline-block w-full max-w-7xl my-8 text-right align-middle transition-all transform bg-gray-50 shadow-xl rounded-2xl overflow-hidden relative">

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors shadow-sm"
                    >
                        <X size={24} className="text-gray-600" />
                    </button>

                    {/* Banner */}
                    <div className="h-64 relative">
                        <img
                            src={api.getImageUrl(clinic.banner || clinic.image || clinic.logo)}
                            alt={clinic.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                            <div className="p-8 w-full flex items-end justify-between">
                                <div className="flex items-end gap-6">
                                    <img
                                        src={api.getImageUrl(clinic.image || clinic.logo)}
                                        alt={clinic.name}
                                        className="w-24 h-24 rounded-xl border-4 border-white shadow-lg object-cover"
                                    />
                                    <div className="text-white mb-2">
                                        <h1 className="text-3xl font-bold mb-2">{clinic.name}</h1>
                                        <div className="flex items-center gap-4 text-sm opacity-90">
                                            <span className="flex items-center gap-1">
                                                <MapPin size={16} />
                                                {clinic.city}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Star size={16} className="text-yellow-400 fill-current" />
                                                {clinic.rating} ({clinic.reviewCount} تقييم)
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${clinic.isOpen ? 'bg-green-500' : 'bg-red-500'}`}>
                                                {clinic.isOpen ? 'مفتوح الآن' : 'مغلق'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {/* Search and Filter */}
                        <div className="flex flex-col md:flex-row gap-4 mb-8">
                            <div className="relative flex-1 group">
                                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                                <input
                                    type="text"
                                    placeholder="ابحث في متجر العيادة..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pr-10 pl-10 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-right"
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm('')}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 transition-colors z-10"
                                        title="مسح البحث"
                                    >
                                        <X size={18} />
                                    </button>
                                )}
                            </div>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold text-sm"
                            >
                                <option value="all">جميع الأقسام</option>
                                <option value="food">طعام</option>
                                <option value="toys">ألعاب</option>
                                <option value="medicine">أدوية</option>
                                <option value="care">عناية</option>
                                <option value="shampoo">شامبوهات</option>
                                <option value="accessories">إكسسوارات</option>
                            </select>
                        </div>

                        {/* Products Grid */}
                        {loading ? (
                            <PetLoading message="جاري تحميل منتجات العيادة..." />
                        ) : error ? (
                            <div className="text-center py-12 bg-red-50 rounded-xl border border-red-100 italic text-red-600 font-bold">
                                {error}
                            </div>
                        ) : filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        isFavorite={isFavorite(product.id)}
                                        onToggleFavorite={onToggleFavorite}
                                        onAddToCart={onAddToCart}
                                        onClick={() => { }} // Prevent opening product modal from clinic modal for now
                                        compact={true}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <StoreIcon size={48} className="mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500 font-bold">لا توجد منتجات متاحة في متجر هذه العيادة حالياً</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClinicStoreModal;
