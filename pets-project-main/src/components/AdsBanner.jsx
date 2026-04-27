import React, { useState, useEffect } from 'react';

const AdsBanner = () => {
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  // Array of ad images - you can modify these paths
  const ads = [
    {
      id: 1,
      image: '/assets/images/royalad.jpg', // Change this path to your image
      title: 'خصم 20% على جميع المنتجات',
      description: 'عروض خاصة لموسم الربيع'
    },
    {
      id: 2,
      image: '/assets/images/papad.jpg', // Change this path to your image
      title: 'طعام قطط بجودة عالية',
      description: 'احصل على أفضل الأنواع'
    }
   
  ];

  // Auto-rotate ads every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAdIndex((prevIndex) => 
        prevIndex === ads.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [ads.length]);

  // Manual navigation
  const goToNext = () => {
    setCurrentAdIndex((prevIndex) => 
      prevIndex === ads.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToPrev = () => {
    setCurrentAdIndex((prevIndex) => 
      prevIndex === 0 ? ads.length - 1 : prevIndex - 1
    );
  };

  const goToSlide = (index) => {
    setCurrentAdIndex(index);
  };

  const currentAd = ads[currentAdIndex];

  return (
    <div className="relative w-50 h-50 md:h-80 lg:h-96 bg-gray-200 rounded-xl overflow-hidden shadow-lg" dir="rtl">
      {/* Main Ad Image */}
      <div className="relative w-full h-full">
        <img 
          src={currentAd.image} 
          alt={currentAd.title}
          className="w-full h-full object-cover transition-opacity duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=400&fit=crop';
          }}
        />
        
        {/* Overlay with Text */}
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center">
          <div className="text-right text-white p-6 md:p-8 max-w-2xl">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2">
              {currentAd.title}
            </h2>
            <p className="text-lg md:text-xl lg:text-2xl mb-4">
              {currentAd.description}
            </p>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">
              تسوق الآن
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={goToPrev}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 transition-all"
      >
        <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      
      <button 
        onClick={goToNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 transition-all"
      >
        <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {ads.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentAdIndex 
                ? 'bg-white' 
                : 'bg-white bg-opacity-50'
            }`}
          />
        ))}
      </div>

      {/* Timer Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white bg-opacity-30">
        <div 
          className="h-full bg-blue-500 transition-all duration-100 ease-linear"
          style={{ 
            width: `${((currentAdIndex + 1) / ads.length) * 100}%` 
          }}
        />
      </div>
    </div>
  );
};

export default AdsBanner;
