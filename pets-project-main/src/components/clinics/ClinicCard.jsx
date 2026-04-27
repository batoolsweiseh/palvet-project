// src/components/clinics/ClinicCard.jsx
import React from 'react';
import { MapPin, Clock, Star, Calendar, Heart } from 'lucide-react';
import { api } from '../../utils/api';

const ClinicCard = ({ clinic, onViewClinic, onBookAppointment, onToggleFavorite, isFavorite }) => {
  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={() => onViewClinic(clinic)}
    >
      {/* Clinic Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={api.getImageUrl(clinic.image || clinic.logo)}
          alt={clinic.name}
          className="w-full h-full object-cover"
        />
        {/* Status Badge */}
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium ${clinic.isOpen
          ? 'bg-green-500 text-white'
          : 'bg-red-500 text-white'
          }`}>
          {clinic.isOpen ? 'مفتوح الآن' : 'مغلق'}
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleFavorite) onToggleFavorite(clinic.id);
          }}
          className="absolute top-3 left-3 bg-white/90 hover:bg-white rounded-full p-2 shadow-sm transition-colors"
        >
          <Heart
            size={18}
            className={isFavorite ? "text-red-500 fill-current" : "text-gray-400"}
          />
        </button>
      </div>

      {/* Clinic Info */}
      <div className="p-4 text-right">
        {/* Clinic Name and Rating */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-800 truncate">{clinic.name}</h3>
          <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded">
            <Star size={16} className="text-yellow-400 fill-current" />
            <span className="text-sm font-medium text-green-700">{clinic.rating}</span>
          </div>
        </div>

        {/* Address and Distance */}
        <div className="flex items-center gap-2 text-gray-600 mb-2">
          <MapPin size={16} className="text-gray-400" />
          <span className="text-sm flex-1">{clinic.address}</span>
          <span className="text-xs bg-gray-100 px-2 py-1 rounded">{clinic.distance}</span>
        </div>

        {/* Opening Hours */}
        <div className="flex items-center gap-2 text-gray-600 mb-3">
          <Clock size={16} className="text-gray-400" />
          <span className="text-sm">{clinic.openingHours}</span>
        </div>

        {/* Services */}
        <div className="mb-4">
          <div className="text-xs text-gray-500 mb-2">الخدمات المتاحة:</div>
          <div className="flex flex-wrap gap-1">
            {clinic.services.slice(0, 3).map((service, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
              >
                {service.name}
              </span>
            ))}
            {clinic.services.length > 3 && (
              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                +{clinic.services.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="text-xs text-gray-500 mb-4">
          ({clinic.reviewCount} تقييم)
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={(e) => onBookAppointment(clinic, e)}
            className="flex-1 py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 font-medium bg-green-500 text-white hover:bg-green-600"
          >
            <Calendar size={18} />
            <span>حجز موعد</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClinicCard;
