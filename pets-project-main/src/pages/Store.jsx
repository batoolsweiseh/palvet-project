import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Store as StoreIcon, ShoppingCart, Search, Filter, X, Heart, Star, MapPin, Phone, Clock, ArrowRight, Facebook, Instagram, Twitter, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Layout from '../components/Layout';
import { useFavorites } from '../hooks/useFavorites';
import { useCart } from '../context/CartContext';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Top Imports
import FeaturedProducts from '../components/store/FeaturedProducts';
import ProductCard from '../components/store/ProductCard';

import ClinicCard from '../components/store/ClinicCard';
import Filters from '../components/store/Filters';
import CartSidebar from '../components/store/CartSidebar';
import ProductModal from '../components/store/ProductModal';
import ClinicStoreModal from '../components/store/ClinicStoreModal';
import AdsBanner from '../components/store/AdsBanner';
import MidPageBanner from '../components/store/MidPageBanner';
import AddToCartAnimation from '../components/store/AddToCartAnimation';
import ProductSuggestions from '../components/store/ProductSuggestions';
import PetLoading from '../components/ui/PetLoading';
import ErrorMessage from '../components/ui/ErrorMessage';
import useScrollReveal from '../hooks/useScrollReveal';

const Store = () => {
  const [activeView, setActiveView] = useState('products');
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAnimal, setSelectedAnimal] = useState('all');
  const [selectedClinic, setSelectedClinic] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [activeSlide, setActiveSlide] = useState(0);
  const [openDropdown, setOpenDropdown] = useState(null); // 'animal', 'category', or null
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedClinicStore, setSelectedClinicStore] = useState(null);
  const [showClinicModal, setShowClinicModal] = useState(false);
  const [loading, setLoading] = useState(true); // Start as true since we fetch immediately
  const [clinicsLoading, setClinicsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [animationItems, setAnimationItems] = useState([]);

  // API State
  const [products, setProducts] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [categories, setCategories] = useState([
    { id: 'all', name: 'جميع الفئات' },
    { id: '1', name: 'طعام' },
    { id: '2', name: 'ألعاب' },
    { id: '3', name: 'أدوية' },
    { id: '4', name: 'إكسسوارات' },
    { id: '5', name: 'مستلزمات عناية' },
    { id: '6', name: 'عطور' },
    { id: '7', name: 'شامبوهات' },
    { id: '8', name: 'ملابس' }
  ]);
  const [animalTypes, setAnimalTypes] = useState([
    { id: 'all', name: 'جميع الحيوانات' },
    { id: 'dog', name: 'كلاب' },
    { id: 'cat', name: 'قطط' },
    { id: 'hamster', name: 'همستر' },
    { id: 'bird', name: 'عصافير' },
    { id: 'chameleon', name: 'كاميليون' },
    { id: 'reptile', name: 'زواحف' },
    { id: 'turtle', name: 'سلحفاة' },
    { id: 'rabbit', name: 'أرانب' },
    { id: 'fish', name: 'أسماك' }
  ]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const productsPerPage = 12;

  // Custom Hooks
  const {
    toggleFavorite,
    removeFavorite,
    isFavorite,
    favoritesCount
  } = useFavorites();

  useScrollReveal();

  const { user } = useAuth();

  const {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal: totalPrice,
    cartItemsCount: totalItems
  } = useCart();

  // Fetch clinics and categories on mount
  useEffect(() => {
    fetchClinics();
    fetchCategories();
  }, []);

  // Reset to page 1 when filters or view changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedAnimal, selectedClinic, searchTerm, sortBy, activeView, activeTab]);

  // State for AI recommendations
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(false);

  // Fetch products from API
  useEffect(() => {
    if (activeView === 'products') {
      fetchProducts();
      // Fetch recommendations if not already loaded (for both guests and users)
      if (featuredProducts.length === 0) {
        fetchFeaturedProducts();
      }
    }
  }, [currentPage, selectedCategory, selectedAnimal, selectedClinic, sortBy, searchTerm, activeView, activeTab, !!user]);

  const fetchFeaturedProducts = async () => {
    setFeaturedLoading(true);
    try {
      // Pass User ID in header
      const data = await api.get('/ai/featured_recommendations.php', {
        headers: { 'X-User-Id': user?.id || localStorage.getItem('userId') }
      });
      console.log('Featured Recommendations:', data);

      const mapped = (data.data || []).map(p => ({
        ...p,
        id: p.id,
        name: p.name,
        price: p.discount_price || p.price,
        originalPrice: p.discount_price ? p.price : null,
        image: p.image,
        rating: p.rating || '0.0',
        clinicName: p.clinic_name || 'متجر Palvet العام',
        recommendation_reason: p.recommendation_reason // Capture the AI reason
      }));

      setFeaturedProducts(mapped);
    } catch (err) {
      console.error("Error fetching featured recommendations:", err);
    } finally {
      setFeaturedLoading(false);
    }
  };

  const fetchClinics = async () => {
    setClinicsLoading(true);
    try {
      const data = await api.get('/shared/clinics.php');
      const clinicsArray = data.data || data.clinics || (Array.isArray(data) ? data : []);
      setClinics(clinicsArray);
    } catch (err) {
      console.error('[Store] Error fetching clinics:', err);
    } finally {
      setClinicsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await api.get('/shared/categories.php');

      // Check if response has error
      if (data.error || data.message) {
        throw new Error(data.message || 'API Error');
      }

      // Transform categories to match expected format
      if (data.categories && data.categories.length > 0) {
        const transformedCategories = [
          { id: 'all', name: 'جميع المنتجات' },
          ...data.categories.map(cat => ({
            id: cat.id.toString(),
            name: cat.name
          }))
        ];
        setCategories(transformedCategories);
      } else {
        // No categories returned, use fallback
        throw new Error('No categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      // Fallback to default categories
      setCategories([
        { id: 'all', name: 'جميع المنتجات' },
        { id: '1', name: 'طعام' },
        { id: '2', name: 'ألعاب' },
        { id: '3', name: 'أدوية' },
        { id: '4', name: 'إكسسوارات' },
        { id: '5', name: 'مستلزمات عناية' },
        { id: '6', name: 'عطور' },
        { id: '7', name: 'شامبوهات' },
        { id: '8', name: 'ملابس' }
      ]);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: productsPerPage,
        sort: sortBy
      });

      // Category is already an ID, use it directly
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }

      if (selectedAnimal !== 'all') {
        params.append('animal_type', selectedAnimal);
      }

      if (selectedClinic !== 'all') params.append('clinic_id', selectedClinic);
      if (searchTerm) params.append('search', searchTerm);

      const isFavoritesTab = activeTab === 'favorites';
      const endpoint = isFavoritesTab
        ? `/petOwner/favorites.php?${params}&type=product`
        : `/shared/store.php?${params}`;

      const data = await api.get(endpoint);
      console.log(`[Store] ${isFavoritesTab ? 'Favorites' : 'Products'} API Response:`, data);

      // Response::success returns { success: true, data: { products: [...], pagination: {...} } }
      const productsData = data.data || data; // Handle both wrapped and unwrapped
      const productsArray = isFavoritesTab
        ? (productsData.favorites || [])
        : (productsData.products || []);
      console.log('[Store] Products count:', productsArray.length);

      // Transform products to match expected format
      const transformedProducts = productsArray.map(p => ({
        ...p,
        id: (isFavoritesTab ? p.favoritable_id : p.id),
        name: p.name || 'منتج غير معروف',
        category: p.category_name || 'عام',
        clinicName: p.clinic_name || 'متجر Palvet العام',
        originalPrice: p.discount_price ? p.price : null,
        price: p.discount_price || p.price,
        longDescription: p.description || 'لا يوجد وصف متاح لهذا المنتج.',
        useCase: p.use_case || null,
        activeIngredients: p.active_ingredients || null,
        contraindications: p.contraindications || null,
        supportedAnimals: (p.animal_type === 'dogs' || p.animal_type === 'dog') ? 'كلاب' :
          (p.animal_type === 'cats' || p.animal_type === 'cat') ? 'قطط' :
            (p.animal_type === 'both') ? 'كلاب وقطط' :
              (p.supported_animals || p.animal_type || 'جميع الحيوانات'),
        ageRange: (!p.min_age && (!p.max_age || p.max_age >= 240)) ? 'جميع الأعمار' :
          (p.min_age && (!p.max_age || p.max_age >= 240)) ? `من ${p.min_age} شهور فأكثر` :
            `من ${p.min_age} إلى ${p.max_age} شهور`,
        tags: p.tags ? p.tags.split(',').map(t => t.trim()) : [],
        features: [
          p.use_case ? `الغرض: ${p.use_case}` : 'جودة عالية ومضمونة',
          'متوفر في المخزون',
          'شحن سريع وآمن'
        ],
        reviewCount: p.reviews_count || 0,
        reviews: []
      }));

      console.log('[Store] Transformed products:', transformedProducts.length);
      setProducts(transformedProducts);
      setTotalPages(productsData.pagination?.pages || 1);
      setTotalProducts(productsData.pagination?.total || transformedProducts.length);
    } catch (err) {
      console.error('[Store] Error fetching products:', err);
      setError('فشل تحميل المنتجات. جرب إعادة تحميل الصفحة.');
      setProducts([]);
      setTotalPages(1);
      setTotalProducts(0);
    } finally {
      setLoading(false);
    }
  };

  // استخدام useMemo للبيانات المحسوبة
  const filteredClinics = useMemo(() => {
    if (!searchTerm) return clinics;

    return clinics.filter(clinic =>
      clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (clinic.description && clinic.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (clinic.specialty && clinic.specialty.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (clinic.city && clinic.city.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm, clinics]);

  const displayedProducts = useMemo(() => {
    return products;
  }, [products]);

  const favoriteProducts = useMemo(() =>
    products.filter(product => isFavorite(product.id)),
    [isFavorite, products]
  );

  // Event Handlers
  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  const handleOpenProductModal = useCallback((product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  }, []);

  const handleCloseProductModal = useCallback(() => {
    setShowProductModal(false);
    setSelectedProduct(null);
  }, []);

  const handleViewClinicStore = useCallback((clinic) => {
    setSelectedClinicStore(clinic);
    setShowClinicModal(true);
  }, []);

  const handleCloseClinicModal = useCallback(() => {
    setShowClinicModal(false);
    setSelectedClinicStore(null);
  }, []);

  const handleAddToCartWithFeedback = useCallback((product, e) => {
    addToCart(product);

    // Animation Logic
    if (e && e.target) {
      const cartBtn = document.getElementById('cart-btn');
      let img = null;
      try {
        // First try finding in a standard card (group)
        const container = e.target.closest('.group') || e.target.closest('.inline-block') || e.target.closest('.fixed');
        if (container) {
          img = container.querySelector('img');
        }
      } catch (err) {
        console.warn("Could not find product image for animation", err);
      }

      if (cartBtn && img) {
        const startRect = img.getBoundingClientRect();
        const endRect = cartBtn.getBoundingClientRect();

        const newItem = {
          id: Date.now(),
          image: product.image,
          startRect: {
            left: startRect.left,
            top: startRect.top,
            width: startRect.width,
            height: startRect.height
          },
          endRect: {
            left: endRect.left,
            top: endRect.top,
            width: endRect.width,
            height: endRect.height
          }
        };
        setAnimationItems(prev => [...prev, newItem]);
      }
    }

    toast.success(`تم إضافة ${product.name} إلى السلة`, {
      position: 'top-center'
    });
  }, [addToCart]);

  const handleAnimationComplete = (id) => {
    setAnimationItems(prev => prev.filter(item => item.id !== id));
  };

  const handleToggleFavoriteWithFeedback = useCallback(async (productId, type) => {
    const currentlyAFavorite = isFavorite(productId);
    const product = products.find(p => p.id === productId);
    const productName = product ? product.name : 'المنتج';

    if (activeTab === 'favorites' || currentlyAFavorite) {
      // Removing logic
      if (activeTab === 'favorites') {
        setProducts(prev => prev.filter(p => p.id !== productId));
      }

      await toggleFavorite(productId, type);

      toast.success(`تمت إزالة ${productName} من المفضلة`, {
        position: 'top-center',
        icon: '🗑️'
      });

      if (activeTab === 'favorites') {
        fetchProducts();
      }
    } else {
      // Adding logic
      await toggleFavorite(productId, type);
      toast.success(`تم إضافة ${productName} إلى المفضلة`, {
        position: 'top-center',
        icon: '❤️'
      });
    }
  }, [toggleFavorite, activeTab, fetchProducts, isFavorite, products]);

  const handleRemoveFavoriteWithFeedback = useCallback(async (productId, type) => {
    const product = products.find(p => p.id === productId);
    const productName = product ? product.name : 'المنتج';

    // Optimistic removal
    setProducts(prev => prev.filter(p => p.id !== productId));

    await removeFavorite(productId, type);

    toast.success(`تمت إزالة ${productName} من المفضلة`, {
      position: 'top-center',
      icon: '🗑️'
    });

    // Re-fetch to keep pagination in sync
    if (activeTab === 'favorites') {
      fetchProducts();
    }
  }, [removeFavorite, products, activeTab, fetchProducts]);

  // Reset filters
  const handleResetFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedAnimal('all');
    setSelectedClinic('all');
    setSortBy('default');
    setActiveTab('all');
  }, []);

  // Scroll to products handler
  const productsRef = useRef(null);
  const scrollToProducts = () => {
    if (productsRef.current) {
      const yOffset = -100; // Offset for sticky header if any
      const element = productsRef.current;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.nav-dropdown-trigger')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Moved loading check inside the main return to prevent scroll reset

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <ErrorMessage
            message={error}
            onRetry={() => setError(null)}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout fullWidth>
      <div className="min-h-screen bg-gray-50" dir="rtl">





        {/* Premium Store Header & Navigation */}
        <div className="bg-white shadow-sm border-b border-gray-100 sticky top-20 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Top Row: Title, Search, and Action Icons */}
            <div className="flex flex-col py-2 md:py-4 gap-2 md:gap-4">

              {/* Row 1: Title and Actions */}
              <div className="flex items-center justify-between w-full">
                {/* Title / Back Button */}
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                  {(activeView === 'clinics' || activeTab === 'favorites') && (
                    <button
                      onClick={() => {
                        setActiveView('products');
                        setActiveTab('all');
                        handleResetFilters();
                      }}
                      className="p-1.5 md:p-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors shrink-0"
                    >
                      <ArrowRight size={18} />
                    </button>
                  )}
                  <h1 className="text-sm sm:text-lg md:text-2xl font-black text-[#002744] truncate">
                    {activeView === 'clinics' ? 'متاجر العيادات' : (activeTab === 'favorites' ? 'منتجاتي المفضلة' : 'متجر الحيوانات الأليفة')}
                  </h1>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 md:gap-4 shrink-0">
                  <button
                    onClick={() => setActiveTab('favorites')}
                    className={`p-2 md:p-2.5 rounded-full relative transition-all duration-300 ${activeTab === 'favorites' ? 'bg-red-50 text-red-500' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    <Heart size={20} className={activeTab === 'favorites' ? 'fill-current' : ''} />
                    {favoritesCount > 0 && (
                      <span className="absolute top-0 -left-1 bg-red-500 text-white text-[9px] md:text-[10px] w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center border-2 border-white">
                        {favoritesCount}
                      </span>
                    )}
                  </button>

                  <button
                    id="cart-btn"
                    onClick={() => setShowCart(true)}
                    className="p-2 md:p-2.5 rounded-full relative text-gray-500 hover:bg-gray-50 transition-all duration-300"
                  >
                    <ShoppingCart size={20} />
                    {totalItems > 0 && (
                      <span className="absolute top-0 -left-1 bg-green-500 text-white text-[9px] md:text-[10px] w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center border-2 border-white">
                        {totalItems}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Row 2: Search Bar - Center */}
              <div className="relative w-full group">
                <input
                  type="text"
                  placeholder="ابحث عن منتج، عيادة أو ماركة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-10 md:h-12 pr-4 pl-20 bg-gray-50 border border-gray-100 rounded-full text-right focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 shadow-inner transition-all duration-300 text-sm"
                />

                {/* Clear Button (X) - Positioned at the end of the input (left) */}
                {searchTerm && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute left-10 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-red-500 transition-colors z-50 rounded-full hover:bg-gray-100"
                    title="مسح البحث"
                  >
                    <X size={18} />
                  </button>
                )}

                <button
                  className="absolute left-1 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 bg-green-600 text-white rounded-full flex items-center justify-center hover:bg-green-700 transition-colors shadow-sm"
                  onClick={() => scrollToProducts()}
                >
                  <Search size={16} className="md:w-4.5 md:h-4.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Banner - Light Theme - Fixed Overflow */}
          <div className="bg-slate-50 border-y border-slate-200 text-slate-800 relative z-10">
            <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-auto md:h-14 gap-2 py-2 md:py-0">
                {/* Right Side (Links in RTL) */}
                <div className="flex items-center gap-1.5 xs:gap-2 md:gap-8 h-full min-w-0 flex-nowrap py-1 md:py-0 overflow-visible">
                  {/* Shop by Animal */}
                  <div className="relative h-full flex items-center nav-dropdown-trigger">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenDropdown(openDropdown === 'shop' ? null : 'shop');
                      }}
                      className={`flex items-center justify-between w-[100px] xs:w-[125px] md:w-[280px] h-9 md:h-[56px] px-1.5 md:px-6 ${openDropdown === 'shop' ? 'bg-white border-x border-t border-slate-200 shadow-sm' : 'bg-slate-100'} text-slate-800 rounded-t-lg md:rounded-t-2xl transition-all duration-300 font-bold text-[8.5px] xs:text-[9px] md:text-sm uppercase tracking-wider relative z-[61] shrink-0`}
                    >
                      <div className="flex items-center gap-1.5 md:gap-4 truncate">
                        <div className="hidden xs:flex flex-col gap-1 md:gap-1.5 shrink-0">
                          <div className="w-4 md:w-5 h-[2px] bg-slate-800"></div>
                          <div className="w-4 md:w-5 h-[2px] bg-slate-800"></div>
                          <div className="w-4 md:w-5 h-[2px] bg-slate-800"></div>
                        </div>
                        <span className="truncate">تسوق حسب الصنف</span>
                      </div>
                      <ChevronRight size={14} className={`transition-transform duration-300 shrink-0 ${openDropdown === 'shop' ? 'rotate-[-90deg]' : 'rotate-90'}`} />
                    </button>

                    {/* The Dropdown Menu */}
                    <div className={`absolute top-[56px] right-0 w-[200px] md:w-[320px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-b-xl md:rounded-b-2xl overflow-hidden transition-all duration-300 z-[100] border border-slate-100 ${openDropdown === 'shop' ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-4 invisible'}`}>
                      <div className="max-h-[350px] overflow-y-auto custom-scrollbar pt-2">
                        {/* Animal Types Section */}
                        {animalTypes.map(type => (
                          <button
                            key={type.id}
                            onClick={() => {
                              setSelectedAnimal(type.id);

                              setOpenDropdown(null);
                            }}
                            className={`w-full text-right px-4 md:px-8 py-2.5 md:py-4 text-xs md:text-sm font-bold border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors ${selectedAnimal === type.id ? 'text-blue-600 bg-blue-50' : 'text-gray-800'}`}
                          >
                            {type.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Product Categories Dropdown */}
                  <div className="relative h-full flex items-center nav-dropdown-trigger px-1 md:px-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenDropdown(openDropdown === 'category' ? null : 'category');
                      }}
                      className={`flex items-center gap-1 md:gap-2 px-1 md:px-4 py-1.5 md:py-2 rounded-lg transition-all duration-300 font-bold text-[8.5px] xs:text-[9px] md:text-sm uppercase whitespace-nowrap shrink-0 ${openDropdown === 'category' ? 'text-blue-600 bg-white shadow-sm' : 'text-slate-600 hover:text-blue-600'}`}
                    >
                      <Filter size={16} className={openDropdown === 'category' ? 'text-blue-600' : 'text-slate-400'} />
                      <span className="truncate">فئات المنتج</span>
                      <ChevronRight size={12} className={`transition-transform duration-150 shrink-0 ${openDropdown === 'category' ? 'rotate-[-90deg]' : 'rotate-90'}`} />
                    </button>

                    {/* Category Dropdown Content */}
                    <div className={`absolute top-full right-0 w-48 md:w-64 bg-white shadow-2xl py-2 mt-2 rounded-xl transition-all duration-300 z-[100] border-t-4 border-green-500 ${openDropdown === 'category' ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-4 invisible'}`}>
                      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {categories.map(cat => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setSelectedCategory(cat.id);

                              setOpenDropdown(null);
                            }}
                            className={`w-full text-right px-4 md:px-6 py-2 md:py-3 text-xs md:text-sm font-bold hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors ${selectedCategory === cat.id ? 'text-green-600 bg-green-50' : 'text-gray-700'}`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Main Links */}
                  <nav className="flex items-center gap-2 xs:gap-3 md:gap-8 h-full text-[9px] xs:text-[10px] md:text-sm font-medium shrink-0 ml-auto md:ml-0 px-1 md:px-2">
                    <button
                      onClick={() => {
                        setActiveView('products');
                        setActiveTab('all');
                        handleResetFilters();
                        setActiveSlide(0);
                      }}
                      className={`hover:text-blue-600 transition-colors uppercase whitespace-nowrap shrink-0 ${activeView === 'products' && activeTab === 'all' && selectedCategory === 'all' && selectedAnimal === 'all' && selectedClinic === 'all' && activeSlide === 0 ? 'text-blue-600 font-bold' : 'text-slate-600'}`}
                    >
                      الرئيسية
                    </button>


                    <button
                      onClick={() => {
                        setActiveView('clinics');
                        setSearchTerm('');
                      }}
                      className={`hover:text-blue-600 transition-colors uppercase whitespace-nowrap shrink-0 ${activeView === 'clinics' ? 'text-blue-600 font-bold' : 'text-slate-600'}`}
                    >
                      تصفح العيادات
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>




        {/* Ads Banner - Now below the sticky header and classifications */}
        {
          activeView === 'products' && activeTab === 'all' && !searchTerm && (selectedCategory === 'all' || selectedCategory === null) && (selectedAnimal === 'all' || selectedAnimal === null) && selectedClinic === 'all' && (
            <div className="scroll-reveal reveal-zoom">
              <AdsBanner activeSlide={activeSlide} onChangeSlide={setActiveSlide} />
            </div>
          )
        }

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-4 sm:py-8" ref={productsRef}>

          {/* Old Filters component removed and replaced by the Navy Banner as requested */}

          {/* Featured Products Slider - New addition */}
          {activeView === 'products' && activeTab === 'all' && !searchTerm && featuredProducts.length > 0 && (
            <div className="scroll-reveal reveal-right">
              <FeaturedProducts
                products={featuredProducts} // Use AI Fetched Products
                onAddToCart={handleAddToCartWithFeedback}
                onToggleFavorite={handleToggleFavoriteWithFeedback}
                isFavorite={isFavorite}
                onProductClick={handleOpenProductModal}
              />
            </div>
          )}

          {/* Product Suggestions Section - Only show on products view, all tab */}
          {activeView === 'products' && activeTab === 'all' && (
            <div className="scroll-reveal reveal-right delay-200 relative z-30">
              <ProductSuggestions
                onAddToCart={handleAddToCartWithFeedback}
                onToggleFavorite={handleToggleFavoriteWithFeedback}
                isFavorite={isFavorite}
                onProductClick={handleOpenProductModal}
              />
            </div>
          )}

          {/* Content */}
          {
            activeView === 'clinics' ? (
              /* عرض متاجر العيادات */
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">متاجر العيادات البيطرية</h2>
                  <span className="text-gray-600">{filteredClinics.length} عيادة</span>
                </div>

                {clinicsLoading && clinics.length === 0 ? (
                  <PetLoading message="جاري تحميل المتاجر..." />
                ) : filteredClinics.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6 relative">
                    {clinicsLoading && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-50/10 backdrop-blur-[1px]">
                        <PetLoading size={160} message="جاري تحديث العيادات..." />
                      </div>
                    )}
                    {filteredClinics.map((clinic, index) => (
                      <div
                        key={clinic.id}
                        className="scroll-reveal reveal-zoom"
                        style={{ transitionDelay: `${index * 50}ms` }}
                      >
                        <ClinicCard
                          clinic={clinic}
                          onViewClinicStore={handleViewClinicStore}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                    <StoreIcon size={64} className="text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">لا توجد عيادات</h3>
                    <p className="text-gray-500">لم نتمكن من العثور على عيادات تطابق بحثك</p>
                    <button
                      onClick={handleClearSearch}
                      className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      مسح البحث
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* عرض المنتجات */
              <div>

                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {activeTab === 'all'
                      ? (selectedCategory === 'all' ? 'جميع المنتجات' : categories.find(c => c.id === selectedCategory)?.name)
                      : 'منتجاتك المفضلة'
                    }
                  </h2>
                  <span className="text-gray-600">{displayedProducts.length} منتج</span>
                </div>

                {loading && products.length === 0 ? (
                  <PetLoading message="جاري تجهيز المتجر..." />
                ) : displayedProducts.length > 0 ? (
                  <div className="relative min-h-[400px]">
                    {loading && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-50/10 backdrop-blur-[1px]">
                        <PetLoading size={160} message="جاري تحديث القائمة..." />
                      </div>
                    )}
                    <div className={`transition-opacity duration-300 ${loading ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6 scroll-reveal">
                        {displayedProducts.map((product, index) => (
                          <React.Fragment key={product.id}>
                            <ProductCard
                              product={product}
                              isFavorite={isFavorite(product.id)}
                              onToggleFavorite={(id) => handleToggleFavoriteWithFeedback(id, 'product')}
                              onAddToCart={handleAddToCartWithFeedback}
                              onRemove={(id) => handleRemoveFavoriteWithFeedback(id, 'product')}
                              showRemoveButton={activeTab === 'favorites'}
                              onClick={() => handleOpenProductModal(product)}
                            />
                            {/* Insert Banner after 8th product (2 rows of 4) */}
                            {index === 7 && activeTab === 'all' && !searchTerm && (
                              <div className="col-span-2 md:col-span-3 lg:col-span-4">
                                <MidPageBanner onShopNow={() => scrollToProducts()} />
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Only show empty state if NOT loading */
                  !loading ? (
                    <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                      <ShoppingCart size={64} className="text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">
                        {activeTab === 'favorites' ? 'لا توجد منتجات مفضلة' : 'لا توجد منتجات'}
                      </h3>
                      <p className="text-gray-500">
                        {activeTab === 'favorites'
                          ? 'اضغط على ♡ لإضافة منتجات إلى المفضلة'
                          : 'لم نتمكن من العثور على منتجات تطابق بحثك'
                        }
                      </p>
                      <button
                        onClick={handleResetFilters}
                        className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        {activeTab === 'favorites' ? 'تصفح المنتجات' : 'عرض جميع المنتجات'}
                      </button>
                    </div>
                  ) : (
                    <PetLoading message="جاري البحث..." />
                  )
                )}

                {/* Pagination */}
                {displayedProducts.length > 0 && totalPages > 1 && (
                  <div className="mt-8 flex justify-center items-center gap-1.5 md:gap-4">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1 || loading}
                      className="px-2.5 py-1.5 md:px-6 md:py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium text-xs md:text-sm shadow-sm disabled:opacity-40 disabled:grayscale cursor-pointer"
                    >
                      السابق
                    </button>

                    <div className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
                      <span className="text-gray-400 text-[10px] md:text-xs">صفحة</span>
                      <span className="font-bold text-gray-900 text-sm md:text-base">{currentPage}</span>
                      <span className="text-gray-400 text-sm md:text-base">/</span>
                      <span className="text-gray-600 text-sm md:text-base">{totalPages}</span>
                    </div>

                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages || loading}
                      className="px-2.5 py-1.5 md:px-6 md:py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium text-xs md:text-sm shadow-sm disabled:opacity-40 disabled:grayscale cursor-pointer"
                    >
                      التالي
                    </button>
                  </div>
                )}
              </div>
            )
          }
        </div >

        {/* Cart Sidebar */}
        <CartSidebar
          isOpen={showCart}
          cart={cart}
          onClose={() => setShowCart(false)}
          onUpdateQuantity={updateQuantity}
          onRemoveFromCart={removeFromCart}
          onClearCart={clearCart}
          totalPrice={totalPrice}
          totalItems={totalItems}
        />

        {/* Product Modal */}
        <ProductModal
          product={selectedProduct}
          isOpen={showProductModal}
          onClose={handleCloseProductModal}
          isFavorite={selectedProduct ? isFavorite(selectedProduct.id) : false}
          onToggleFavorite={handleToggleFavoriteWithFeedback}
          onAddToCart={handleAddToCartWithFeedback}
        />

        {/* Clinic Store Modal */}
        <ClinicStoreModal
          clinic={selectedClinicStore}
          isOpen={showClinicModal}
          onClose={handleCloseClinicModal}
          onAddToCart={handleAddToCartWithFeedback}
          onToggleFavorite={handleToggleFavoriteWithFeedback}
          isFavorite={isFavorite}
        />

        {/* Overlay for Cart */}
        {
          showCart && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
              onClick={() => setShowCart(false)}
            ></div>
          )
        }

        {/* Flying Animations */}
        {animationItems.map(item => (
          <AddToCartAnimation
            key={item.id}
            item={item}
            onComplete={() => handleAnimationComplete(item.id)}
          />
        ))}
      </div >
    </Layout >
  );
};

export default Store;
