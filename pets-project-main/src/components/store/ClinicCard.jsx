import React from 'react';
import { Star, StoreIcon, MapPin } from 'lucide-react';
import { api } from '../../utils/api';

const ClinicCard = React.memo(({ clinic, onViewClinicStore }) => {
  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col h-full"
      onClick={() => onViewClinicStore(clinic)}
    >
      <div className="relative">
        <img
          src={api.getImageUrl(clinic.image || clinic.logo)}
          alt={clinic.name}
          className="w-full h-32 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Clinic Status */}
        <div className={`absolute top-2 left-2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium z-10 ${clinic.isOpen
          ? 'bg-green-500 text-white'
          : 'bg-red-500 text-white'
          }`}>
          {clinic.isOpen ? 'مفتوح' : 'مغلق'}
        </div>

        {/* Products Count */}
        <div className="absolute top-2 right-2 bg-blue-500/90 backdrop-blur-sm text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold z-10">
          {clinic.productsCount} منتج
        </div>
      </div>

      <div className="p-2 sm:p-4 text-right flex flex-col flex-1">
        <div className="mb-2">
          <div className="flex items-center gap-1 bg-blue-50 px-1.5 py-0.5 rounded w-fit mb-1">
            <Star size={10} className="text-yellow-400 fill-current sm:w-3 sm:h-3" />
            <span className="text-[10px] sm:text-sm font-medium text-blue-700">{clinic.rating}</span>
          </div>
          <h3 className="font-bold text-gray-800 text-xs sm:text-lg leading-tight line-clamp-1 sm:line-clamp-2">{clinic.name}</h3>
        </div>

        <p className="text-gray-600 text-[10px] sm:text-sm mb-1 line-clamp-1">{clinic.specialty}</p>

        <div className="flex items-center gap-1 text-gray-500 mb-2">
          <MapPin size={12} className="sm:w-3.5 sm:h-3.5" />
          <span className="text-[10px] sm:text-sm truncate">{clinic.city}</span>
        </div>

        <p className="hidden md:block text-gray-600 text-sm mb-4 line-clamp-2">{clinic.description}</p>

        <div className="mt-auto pt-2 border-t border-gray-50 flex items-center justify-between">
          <span className="text-blue-600 font-medium text-[11px] sm:text-base">عرض المتجر</span>
          <div className="flex items-center gap-1 text-[10px] text-gray-500">
            <StoreIcon size={12} className="sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">متجر العيادة</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ClinicCard;
