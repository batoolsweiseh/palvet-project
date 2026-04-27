import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import papadImage from '../../assets/images/papad.jpg';
import royaladImage from '../../assets/images/royalad.jpg';
import { api } from '../../utils/api';

const defaultBanners = [
    {
        id: 1,
        image_url: royaladImage,
        title: 'خصم 20% على جميع منتجات عيادة رويال',
        subtitle: 'لفترة محدودة فقط',
        clinic_name: 'Royal Clinic'
    },
    {
        id: 2,
        image_url: papadImage,
        title: 'أفضل الألعاب لحيوانك الأليف',
        subtitle: 'تشكيلة جديدة وصلت حديثاً',
        clinic_name: 'Pet Shop'
    },
    {
        id: 3,
        image_url: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1200&h=400&fit=crop',
        title: 'رعاية صحية متكاملة',
        subtitle: 'احصل على استشارة مجانية عند شراء منتجات بقيمة 200 شيكل',
        clinic_name: 'Health Care'
    }
];

const AdsBanner = ({ activeSlide, onChangeSlide, onShopNowClick }) => {
    const [currentSlide, setCurrentSlide] = useState(activeSlide || 0);

    // Sync with external activeSlide prop
    useEffect(() => {
        if (activeSlide !== undefined) {
            setCurrentSlide(activeSlide);
        }
    }, [activeSlide]);

    const [banners, setBanners] = useState(defaultBanners);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [translateX, setTranslateX] = useState(0);
    const sliderRef = useRef(null);
    const autoPlayRef = useRef();

    useEffect(() => {
        const fetchAds = async () => {
            try {
                const response = await api.get('/clinic/ads.php');
                const ads = Array.isArray(response.data) ? response.data : (Array.isArray(response) ? response : []);
                if (ads.length > 0) setBanners(ads);
            } catch (error) {
                console.error("Failed to fetch ads, using defaults", error);
            }
        };
        fetchAds();
    }, []);

    const nextSlide = () => {
        if (banners.length === 0) return;
        const newSlide = (currentSlide + 1) % banners.length;
        setCurrentSlide(newSlide);
        if (onChangeSlide) onChangeSlide(newSlide);
        setTranslateX(0);
    };

    const prevSlide = () => {
        if (banners.length === 0) return;
        const newSlide = (currentSlide - 1 + banners.length) % banners.length;
        setCurrentSlide(newSlide);
        if (onChangeSlide) onChangeSlide(newSlide);
        setTranslateX(0);
    };

    useEffect(() => {
        autoPlayRef.current = nextSlide;
    });

    useEffect(() => {
        if (banners.length === 0 || isDragging) return;
        const play = () => {
            autoPlayRef.current();
        };
        const timer = setInterval(play, 8000);
        return () => clearInterval(timer);
    }, [banners.length, isDragging]);

    // Dragging Logic
    const handleDragStart = (e) => {
        setIsDragging(true);
        const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        setStartX(x);
    };

    const handleDragMove = (e) => {
        if (!isDragging) return;
        if (e.cancelable) e.preventDefault();
        const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        const diff = x - startX;
        setTranslateX(diff);
    };

    const handleDragEnd = () => {
        if (!isDragging) return;
        setIsDragging(false);
        const threshold = 50;
        // In RTL context: drag right (positive) = previous, drag left (negative) = next
        if (translateX < -threshold) {
            nextSlide();
        } else if (translateX > threshold) {
            prevSlide();
        } else {
            setTranslateX(0);
        }
    };

    if (banners.length === 0) return null;

    // RTL adjustment: use positive translate to move slides correctly
    const slideOffset = currentSlide * 100;

    return (
        <div
            className="relative w-full h-60 xs:h-72 sm:h-64 md:h-80 lg:h-[400px] overflow-hidden group select-none"
            ref={sliderRef}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            style={{ cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'pan-y' }}
        >
            {/* Slides Container - Using RTL direction for proper alignment */}
            <div
                className={`flex h-full ${isDragging ? '' : 'transition-transform duration-700 ease-out'}`}
                style={{
                    transform: `translateX(${slideOffset}%) translateX(${translateX}px)`,
                    direction: 'rtl'
                }}
            >
                {banners.map((banner) => (
                    <div key={banner.id} className="w-full h-full flex-shrink-0 relative" style={{ direction: 'ltr' }}>
                        <img
                            src={banner.image_url || banner.image}
                            alt={banner.title}
                            className="w-full h-full object-cover pointer-events-none"
                            draggable="false"
                        />
                    </div>
                ))}
            </div>

            {/* Controls */}
            <button
                onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                className="slider-dot absolute left-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 backdrop-blur-md p-3 rounded-full text-white transition-all z-20 opacity-0 group-hover:opacity-100"
            >
                <ChevronLeft size={24} />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                className="slider-dot absolute right-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 backdrop-blur-md p-3 rounded-full text-white transition-all z-20 opacity-0 group-hover:opacity-100"
            >
                <ChevronRight size={24} />
            </button>

            {/* Indicators */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {banners.map((_, index) => (
                    <button
                        key={index}
                        onClick={(e) => {
                            e.stopPropagation();
                            setCurrentSlide(index);
                            if (onChangeSlide) onChangeSlide(index);
                        }}
                        className={`slider-dot transition-all duration-300 rounded-full h-2 ${currentSlide === index ? 'bg-white w-8' : 'bg-white/40 w-2 hover:bg-white/60'
                            }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default AdsBanner;
