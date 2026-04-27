import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import adviceCatV2 from '../../assets/images/advice_cat_v2.jpg';

const AdviceSlider = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [translateX, setTranslateX] = useState(0);

    const slides = [
        {
            id: 1,
            image: adviceCatV2,
            title: "راحة وسعادة 💤",
            text: "توفير بيئة مريحة وهادئة لنوم أليفك يساعده على الاسترخاء والنمو بشكل صحي.",
            buttonText: "نصائح لراحة أليفك"
        }
    ];

    const nextSlide = () => {
        if (slides.length <= 1) return;
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
        setTranslateX(0);
    };

    const prevSlide = () => {
        if (slides.length <= 1) return;
        setCurrentIndex((prevIndex) => (prevIndex - 1 + slides.length) % slides.length);
        setTranslateX(0);
    };

    useEffect(() => {
        if (isDragging || slides.length <= 1) return;
        const interval = setInterval(nextSlide, 8000);
        return () => clearInterval(interval);
    }, [slides.length, isDragging]);

    const handleDragStart = (e) => {
        if (slides.length <= 1) return;
        setIsDragging(true);
        const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        setStartX(x);
    };

    const handleDragMove = (e) => {
        if (!isDragging || slides.length <= 1) return;
        const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        const diff = x - startX;
        setTranslateX(diff);
    };

    const handleDragEnd = () => {
        if (!isDragging) return;
        setIsDragging(false);
        const threshold = 50;
        if (translateX < -threshold) {
            nextSlide();
        } else if (translateX > threshold) {
            prevSlide();
        } else {
            setTranslateX(0);
        }
    };

    const currentSlide = slides[currentIndex];
    const slideOffset = currentIndex * 100;

    return (
        <div
            className="relative w-full h-[250px] xs:h-[280px] md:h-[250px] lg:h-[300px] overflow-hidden group select-none"
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            style={{ cursor: slides.length > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
        >
            {/* Slides Container */}
            <div
                className={`flex h-full ${isDragging ? '' : 'transition-transform duration-700 ease-out'}`}
                style={{
                    transform: `translateX(${slideOffset}%) translateX(${translateX}px)`,
                    direction: 'rtl'
                }}
            >
                {slides.map((slide) => (
                    <div key={slide.id} className="w-full h-full flex-shrink-0 relative" style={{ direction: 'ltr' }}>
                        <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-full h-full object-cover pointer-events-none"
                            draggable="false"
                        />
                        {/* Overlay and Content - Gradient from right to left */}
                        <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/40 to-transparent flex items-center px-4 sm:px-12 md:px-16 lg:px-24 text-right" style={{ direction: 'rtl' }}>
                            <div className="max-w-md xs:max-w-xl mr-0">
                                <h3 className="font-bold text-base xs:text-lg sm:text-xl md:text-3xl text-white mb-2 drop-shadow-lg leading-tight">
                                    {slide.title}
                                </h3>
                                <p className="text-white/90 text-[11px] xs:text-xs sm:text-sm md:text-base leading-relaxed mb-4 drop-shadow-md line-clamp-3 md:line-clamp-none">
                                    {slide.text}
                                </p>
                                <button className="bg-green-600 text-white px-5 py-2 md:px-6 md:py-2.5 rounded-full text-[11px] xs:text-xs md:text-sm font-bold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95">
                                    {slide.buttonText}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Navigation Arrows - Only show if more than one slide */}
            {slides.length > 1 && (
                <>
                    <button
                        onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all opacity-0 group-hover:opacity-100"
                    >
                        <ChevronLeft size={24} className="text-white" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all opacity-0 group-hover:opacity-100"
                    >
                        <ChevronRight size={24} className="text-white" />
                    </button>
                </>
            )}

            {/* Dots Indicator - Only show if more than one slide */}
            {slides.length > 1 && (
                <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            onClick={(e) => { e.stopPropagation(); setCurrentIndex(index); }}
                            className={`slider-dot transition-all duration-300 rounded-full h-1.5 sm:h-2 ${index === currentIndex
                                ? 'w-6 sm:w-8 bg-white'
                                : 'w-1.5 sm:w-2 bg-white/40 hover:bg-white/60'
                                }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdviceSlider;
