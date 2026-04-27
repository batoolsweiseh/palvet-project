import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, MapPin, Phone, Star, Calendar, ThumbsUp, MessageCircle, Heart } from 'lucide-react';
import ServicesSlider from './ServicesSlider';
import ServiceModal from './ServiceModal';
import ConsultationButton from '../consultation/ConsultationButton';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { enhanceServices } from '../../utils/serviceEnhancer';

import { api } from '../../utils/api';

const ClinicModal = ({ clinic, onClose, onBookAppointment, isFavorite, onToggleFavorite }) => {
  useLockBodyScroll(!!clinic); // Lock scroll if clinic exists (modal is open)
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('services');
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [selectedService, setSelectedService] = useState(null);
  const [showServiceModal, setShowServiceModal] = useState(false);

  const handleAddReview = () => {
    if (newReview.comment.trim()) {
      // هنا سيتم إضافة التقييم - يمكن ربطه بالدالة في المكون الرئيسي
      console.log('New review:', newReview);
      setNewReview({ rating: 5, comment: '' });
    }
  };

  const handleLikeReview = (reviewId) => {
    // هنا سيتم التعامل مع الإعجاب - يمكن ربطه بالدالة في المكون الرئيسي
    console.log('Like review:', reviewId);
  };

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  if (!clinic) return null;

  // Enhance services with additional details
  const enhancedServices = enhanceServices(clinic.services);

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[2000]"
        dir="rtl"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="relative">
            <img
              src={api.getImageUrl(clinic.image || clinic.logo)}
              alt={clinic.name}
              className="w-full h-64 object-cover"
            />
            <button
              onClick={onClose}
              className="absolute top-4 left-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors z-10"
            >
              <X size={20} />
            </button>
            <button
              onClick={() => onToggleFavorite && onToggleFavorite(clinic.id)}
              className="absolute top-4 left-16 bg-white rounded-full p-2 shadow-lg hover:bg-red-50 transition-colors z-10"
            >
              <Heart
                size={20}
                className={isFavorite ? "text-red-500 fill-current" : "text-gray-400"}
              />
            </button>
            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${clinic.isOpen
              ? 'bg-green-500 text-white'
              : 'bg-red-500 text-white'
              }`}>
              {clinic.isOpen ? 'مفتوح الآن' : 'مغلق'}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Clinic Info */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-800 mb-2 hover:text-green-600 cursor-pointer" onClick={() => navigate(`/clinic-profile?id=${clinic.id}`)}>
                  {clinic.name}
                </h1>
                <p className="text-gray-600 mb-2 text-right">{clinic.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                  <div className="flex items-center gap-1">
                    <MapPin size={16} />
                    <span>{clinic.address}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone size={16} />
                    <span>{clinic.phone}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded">
                    <Star size={16} className="text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-green-700">{clinic.rating}</span>
                    <span className="text-xs text-gray-500">({clinic.reviewCount} تقييم)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Link to Full Profile */}
            <div className="mb-6 flex justify-end">
              <button
                onClick={() => navigate(`/clinic-profile?id=${clinic.id}`)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                عرض الملف الكامل للعيادة
                <MessageCircle size={14} className="rotate-180" />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveTab('services')}
                  className={`pb-3 px-2 font-medium transition-colors ${activeTab === 'services'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  الخدمات والأسعار
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-3 px-2 font-medium transition-colors ${activeTab === 'reviews'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  التقييمات والآراء ({clinic.reviews?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('hours')}
                  className={`pb-3 px-2 font-medium transition-colors ${activeTab === 'hours'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  ساعات العمل
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'services' && (
              <div className="mb-8">
                <ServicesSlider
                  services={enhancedServices}
                  onServiceClick={handleServiceClick}
                />
              </div>
            )}

            {activeTab === 'reviews' && (
              <ReviewsTab
                clinic={clinic}
                newReview={newReview}
                setNewReview={setNewReview}
                onAddReview={handleAddReview}
                onLikeReview={handleLikeReview}
              />
            )}

            {activeTab === 'hours' && (
              <WorkingHoursTab workingHours={clinic.hours || clinic.workingHours || []} />
            )}

            {/* Action Button */}
            <div className="flex gap-3">
              <button
                onClick={() => onBookAppointment({ ...clinic, services: enhancedServices })}
                className={`flex-1 py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 font-medium bg-green-500 text-white hover:bg-green-600`
                }
              >
                <Calendar size={20} />
                <span>حجز موعد</span>
              </button>
              <ConsultationButton
                clinicId={clinic.id}
                clinicName={clinic.name}
                className="flex-1 py-3"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Service Modal */}
      <ServiceModal
        service={selectedService}
        isOpen={showServiceModal}
        onClose={() => setShowServiceModal(false)}
      />
    </>
  );
};

// Sub-components for ClinicModal
const ReviewsTab = ({ clinic, newReview, setNewReview, onAddReview, onLikeReview }) => (
  <div className="mb-8">
    {/* Add Review Form */}
    <div className="bg-gray-50 p-4 rounded-lg mb-6">
      <h3 className="font-medium text-gray-800 mb-3 text-right">أضف تقييمك</h3>
      <div className="flex items-center gap-2 mb-3 justify-end">
        <span className="text-sm text-gray-600">التقييم:</span>
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
            className="text-yellow-400 hover:text-yellow-500 transition-colors"
          >
            <Star size={20} className={star <= newReview.rating ? 'fill-current' : ''} />
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={newReview.comment}
          onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
          placeholder="اكتب تعليقك عن العيادة..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500"
        />
        <button
          onClick={onAddReview}
          disabled={!newReview.comment.trim()}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          إضافة
        </button>
      </div>
    </div>

    {/* Reviews List */}
    <div className="space-y-4">
      {clinic.reviews?.map(review => (
        <ReviewItem
          key={review.id}
          review={review}
          onLikeReview={onLikeReview}
        />
      ))}
    </div>
  </div>
);

const ReviewItem = ({ review, onLikeReview }) => (
  <div className="bg-white border border-gray-200 rounded-lg p-4">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
          {review.userName[0]}
        </div>
        <div>
          <div className="font-medium text-gray-800">{review.userName}</div>
          <div className="text-xs text-gray-500">({review.userPet}) - {review.date}</div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
          />
        ))}
      </div>
    </div>
    <p className="text-gray-700 mb-3 text-right leading-relaxed">{review.comment}</p>
    <div className="flex items-center gap-4 justify-end">
      <button
        onClick={() => onLikeReview(review.id)}
        className={`flex items-center gap-1 text-sm ${review.isLiked ? 'text-green-500' : 'text-gray-500'
          }`}
      >
        <ThumbsUp size={16} className={review.isLiked ? 'fill-current' : ''} />
        <span>{review.likes}</span>
      </button>
      <button className="flex items-center gap-1 text-sm text-gray-500">
        <MessageCircle size={16} />
        <span>رد</span>
      </button>
    </div>
  </div>
);

const WorkingHoursTab = ({ workingHours = [] }) => {
  if (!workingHours || workingHours.length === 0) {
    return <div className="text-right p-4 text-gray-500">لا توجد مواعيد عمل مسجلة</div>;
  }

  const formatHours = (schedule) => {
    if (schedule.hours) return schedule.hours;
    if (schedule.is_closed === 1 || schedule.is_open === 0) return 'مغلق';
    if (schedule.open_time && schedule.close_time) {
      // Remove seconds if present (HH:MM:SS -> HH:MM)
      const open = schedule.open_time.split(':').slice(0, 2).join(':');
      const close = schedule.close_time.split(':').slice(0, 2).join(':');
      return `${open} - ${close}`;
    }
    return 'غير محدد';
  };

  const formatDay = (day) => {
    const daysAr = {
      'sunday': 'الأحد',
      'monday': 'الاثنين',
      'tuesday': 'الثلاثاء',
      'wednesday': 'الأربعاء',
      'thursday': 'الخميس',
      'friday': 'الجمعة',
      'saturday': 'السبت'
    };
    return daysAr[day?.toLowerCase()] || day;
  };

  return (
    <div className="mb-8">
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        {workingHours.map((schedule, index) => (
          <div key={index} className="flex justify-between py-3 border-b border-gray-200 last:border-b-0">
            <span className="font-medium text-gray-800">{formatDay(schedule.day || schedule.day_of_week)}</span>
            <span className="text-gray-600 bg-white px-3 py-1 rounded-full border border-gray-300">
              {formatHours(schedule)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClinicModal;
