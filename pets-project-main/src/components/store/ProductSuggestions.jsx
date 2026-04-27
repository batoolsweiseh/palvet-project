import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Loader2, Sparkles, ChevronDown, Check, Info, Search, AlertCircle, X } from 'lucide-react';
import { api } from '../../utils/api';
import ProductCard from './ProductCard';
import { useAuth } from '../../context/AuthContext';

const ProductSuggestions = ({ onAddToCart, onToggleFavorite, isFavorite, onProductClick }) => {
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [aiMessage, setAiMessage] = useState('');

    // Pets & Dropdown State
    const [pets, setPets] = useState([]);
    const [selectedPet, setSelectedPet] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [fetchingPets, setFetchingPets] = useState(false);
    const dropdownRef = useRef(null);

    // Fetch Pets
    useEffect(() => {
        const fetchPets = async () => {
            if (!user) return;
            setFetchingPets(true);
            try {
                const response = await api.get('/petOwner/pets.php');
                const petsData = Array.isArray(response) ? response : (response.data || []);
                setPets(petsData);
                if (petsData.length > 0) {
                    setSelectedPet(petsData[0]);
                }
            } catch (error) {
                console.error('Failed to fetch pets:', error);
            } finally {
                setFetchingPets(false);
            }
        };
        fetchPets();
    }, [user]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = useCallback(async () => {
        if (!query.trim() || !selectedPet) return;

        setLoading(true);
        setAiMessage('');
        try {
            const response = await api.post('/ai/recommend.php', {
                pet_id: selectedPet.id,
                user_description: query
            });

            if (response.status === 'success') {
                const productsData = response.data || [];

                // Store the general summary if available
                if (response.summary) {
                    setAiMessage(response.summary);
                } else if (productsData.length === 0 && response.message) {
                    setAiMessage(response.message);
                } else if (productsData.length > 0) {
                    setAiMessage("بناءً على الملف الصحي لأليفك، قمنا بتحليل احتياجاته واختيار أفضل المنتجات الطبية المتوفرة لضمان راحته وسلامته.");
                }

                const transformedProducts = productsData.map(p => ({
                    ...p,
                    id: p.id,
                    name: p.name || 'منتج غير معروف',
                    category: p.category_name || 'عام',
                    clinicName: p.clinic_name || 'متجر Palvet العام',
                    originalPrice: p.discount_price ? p.price : null,
                    price: p.discount_price || p.price,
                    aiReason: p.ai_reason,
                    aiWarnings: p.ai_warnings
                }));
                setProducts(transformedProducts);
            }
            setHasSearched(true);
        } catch (error) {
            console.error('AI Consultation failed:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [query, selectedPet]);

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    return (
        <div className="w-full mb-12 px-2 sm:px-4" style={{ fontFamily: "'Readex Pro', sans-serif" }} dir="rtl">
            {/* Header Section */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full text-green-700 mb-4 border border-green-100">
                    <Sparkles size={16} />
                    <span className="text-xs font-black uppercase tracking-wider">مستشارك الذكي</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-3">
                    كيف يمكننا مساعدة أليفك اليوم؟
                </h2>
                <p className="text-slate-500 text-sm md:text-base font-medium max-w-2xl mx-auto leading-relaxed">
                    اشرح حالة أليفك الصحية أو السلوكية ودع الذكاء الاصطناعي يرشح لك أفضل المنتجات المناسبة لحالته بدقة.
                </p>
            </div>

            {/* Search Bar Container */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-4xl mx-auto bg-white p-2 rounded-[24px] shadow-xl border border-slate-100">
                <div className="relative flex-1 w-full group" ref={dropdownRef}>
                    <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-2xl group-focus-within:border-green-400 group-focus-within:ring-4 group-focus-within:ring-green-50/50 transition-all h-14 overflow-hidden">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="مثال: قطتي تعاني من تساقط الشعر..."
                            className="flex-1 bg-transparent px-6 text-right text-slate-700 outline-none text-sm font-bold h-full placeholder:text-slate-400 placeholder:font-medium"
                            dir="rtl"
                        />

                        {/* Clear Button (X) - Inline in flex for proper RTL flow */}
                        {query && (
                            <button
                                onClick={() => setQuery('')}
                                className="px-3 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                                title="مسح البحث"
                            >
                                <X size={18} />
                            </button>
                        )}

                        {/* Pet Dropdown Toggle */}
                        <div className="h-full px-1 border-r border-slate-200 flex items-center">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-xl transition-all h-[80%] border border-slate-100 shadow-sm"
                            >
                                <ChevronDown size={14} className={`text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                {selectedPet ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-black text-slate-700 hidden sm:block">{selectedPet.name}</span>
                                        <div className="w-8 h-8 rounded-full border border-white overflow-hidden shadow-sm">
                                            <img src={selectedPet.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=100"} alt="" className="w-full h-full object-cover" />
                                        </div>
                                    </div>
                                ) : (
                                    <span className="text-[10px] text-slate-400 font-bold">اختر الأليف</span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute top-[115%] left-0 w-full sm:w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[100] animate-in fade-in slide-in-from-top-2 p-2">
                            <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                {fetchingPets ? (
                                    <div className="p-4 text-center text-xs text-slate-400 font-bold italic">جاري تحميل حيواناتك...</div>
                                ) : pets.length > 0 ? (
                                    pets.map((pet) => (
                                        <button
                                            key={pet.id}
                                            onClick={() => {
                                                setSelectedPet(pet);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-all mb-1 ${selectedPet?.id === pet.id ? 'bg-green-50 text-green-700' : 'text-slate-600'}`}
                                        >
                                            {selectedPet?.id === pet.id && <Check size={14} />}
                                            <div className="flex items-center gap-3 ml-auto">
                                                <div className="text-right">
                                                    <p className="text-xs font-black leading-none">{pet.name}</p>
                                                    <p className="text-[10px] opacity-60 mt-1 font-bold">{pet.species}</p>
                                                </div>
                                                <div className="w-10 h-10 rounded-full border border-white overflow-hidden shadow-sm shrink-0">
                                                    <img src={pet.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=100"} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="p-4 text-center text-xs text-slate-400 font-bold">لا يوجد حيوانات مضافة</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <button
                    onClick={handleSearch}
                    disabled={loading || !query.trim() || !selectedPet}
                    className="bg-[#002744] text-white w-full sm:w-auto px-10 h-14 rounded-2xl hover:bg-slate-800 transition-all font-black flex items-center justify-center gap-2 transform active:scale-95 shadow-lg disabled:opacity-50"
                >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} className="text-green-400" />}
                    <span>استشارة فورية</span>
                </button>
            </div>

            {/* Results Grid below */}
            {hasSearched && (
                <div className="mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                        <div className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-[11px] font-black">
                            {products.length > 0 ? `${products.length} منتجات مقترحة` : 'تنبيه المستشار'}
                        </div>
                        <h3 className="text-xl font-black text-slate-800">
                            {products.length > 0 ? 'بناءً على وصفك، نرشح لك الآتي:' : 'لم نجد منتجات مطابقة تماماً'}
                        </h3>
                    </div>

                    {products.length > 0 ? (
                        <div className="flex flex-col gap-8">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-8">
                                {products.map(product => (
                                    <div key={product.id} className="transition-all hover:-translate-y-2 duration-300">
                                        <ProductCard
                                            product={product}
                                            isFavorite={isFavorite ? isFavorite(product.id) : false}
                                            onToggleFavorite={(id) => onToggleFavorite && onToggleFavorite(id, 'product')}
                                            onAddToCart={onAddToCart}
                                            onClick={() => onProductClick && onProductClick(product)}
                                            compact={true}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-50 rounded-[32px] p-12 lg:p-20 text-center border border-slate-100 shadow-sm flex flex-col items-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mb-6">
                                <AlertCircle className="w-10 h-10 text-amber-500" />
                            </div>
                            <h4 className="text-2xl font-black text-slate-800 mb-4">
                                نصيحة المستشار الذكي
                            </h4>
                            <p className="text-slate-500 max-w-xl mx-auto leading-relaxed font-bold text-lg">
                                {aiMessage || 'عذراً، لم نجد منتجات تطابق هذا الوصف تحديداً في الوقت الحالي. حاول تغيير الكلمات أو استشارة الطبيب في العيادة.'}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProductSuggestions;
