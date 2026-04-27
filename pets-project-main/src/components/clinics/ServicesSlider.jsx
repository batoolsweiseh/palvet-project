import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../utils/api';

const ServicesSlider = ({ services, onServiceClick }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const sliderRef = useRef(null);

    // Auto-slide every 3 seconds when not hovered
    useEffect(() => {
        if (isHovered || !services || services.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % services.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [isHovered, services]);

    const handlePrevious = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev - 1 + services.length) % services.length);
    };

    const handleNext = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % services.length);
    };

    const handleServiceClick = (e, service) => {
        e.stopPropagation();
        onServiceClick(service);
    };

    if (!services || services.length === 0) return null;

    // Calculate visible services (show 3 at a time on desktop, 2 on tablet, 1 on mobile)
    const getVisibleServices = () => {
        const visibleCount = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 3 : 3;
        const visible = [];

        for (let i = 0; i < visibleCount; i++) {
            const index = (currentIndex + i) % services.length;
            visible.push(services[index]);
        }

        return visible;
    };

    const [visibleServices, setVisibleServices] = useState(getVisibleServices());

    useEffect(() => {
        setVisibleServices(getVisibleServices());
    }, [currentIndex, services]);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            setVisibleServices(getVisibleServices());
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [currentIndex, services]);

    return (
        <div
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            ref={sliderRef}
        >
            <div className="text-[10px] text-gray-400 mb-2 font-medium">الخدمات المتاحة:</div>

            <div className="relative">
                {/* Services Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-1">
                    {visibleServices.map((service, idx) => (
                        <div
                            key={`${service.id}-${idx}`}
                            onClick={(e) => handleServiceClick(e, service)}
                            className="flex flex-col items-center cursor-pointer group transition-transform hover:scale-105"
                        >
                            {/* Circle Image */}
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-green-200 p-0.5 mb-2 group-hover:shadow-lg transition-shadow">
                                <div className="w-full h-full rounded-full overflow-hidden">
                                    {service.image ? (
                                        <img
                                            src={api.getImageUrl(service.image)}
                                            alt={service.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-white flex items-center justify-center">
                                            <span className="text-2xl">🏥</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Service Name */}
                            <span className="text-[11px] text-gray-700 font-bold text-center line-clamp-2 group-hover:text-green-600 transition-colors px-1">
                                {service.name}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Navigation Arrows */}
                {services.length > 3 && (
                    <>
                        <button
                            onClick={handlePrevious}
                            className="absolute -left-3 top-1/2 -translate-y-1/2 bg-white rounded-full p-1.5 shadow-md hover:bg-gray-50 transition-colors z-10"
                        >
                            <ChevronLeft size={16} className="text-gray-600" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="absolute -right-3 top-1/2 -translate-y-1/2 bg-white rounded-full p-1.5 shadow-md hover:bg-gray-50 transition-colors z-10"
                        >
                            <ChevronRight size={16} className="text-gray-600" />
                        </button>
                    </>
                )}
            </div>


        </div>
    );
};

export default ServicesSlider;
