import React, { useState, useEffect } from 'react';
import { X, Calendar, Check, Search, ChevronDown } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import toast from 'react-hot-toast';
import { saveBooking } from '../../utils/bookingStorage';

import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext'; // Import useAuth to get user token

const BookingModal = ({ clinic, onClose, onConfirm }) => {
  useLockBodyScroll(!!clinic);
  const { user } = useAuth(); // Assuming useAuth provides token too, if not extract from localStorage
  // Ensure we get token for API call
  const token = localStorage.getItem('authToken');

  const [selectedServices, setSelectedServices] = useState([]);
  const [isUrgent, setIsUrgent] = useState(false);
  const [animalCase, setAnimalCase] = useState('');
  const [selectedPets, setSelectedPets] = useState([]);
  const [userPets, setUserPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [isPetDropdownOpen, setIsPetDropdownOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [serviceSearchTerm, setServiceSearchTerm] = useState('');

  // Fetch user pets
  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await api.get('/petOwner/pets.php');
        setUserPets(Array.isArray(response) ? response : response.data || []);
      } catch (error) {
        console.error('Error fetching pets:', error);
      } finally {
        setLoadingPets(false);
      }
    };
    fetchPets();
  }, []);

  const togglePet = (petId) => {
    setSelectedPets(prev => {
      if (prev.includes(petId)) {
        return prev.filter(id => id !== petId);
      } else {
        return [...prev, petId];
      }
    });
  };

  // Reset booking time when date changes
  useEffect(() => {
    setBookingTime('');
  }, [bookingDate]);

  const toggleService = (serviceName) => {
    setSelectedServices(prev => {
      if (prev.includes(serviceName)) {
        return prev.filter(s => s !== serviceName);
      } else {
        return [...prev, serviceName];
      }
    });
  };

  const calculateTotal = () => {
    let total = 0;
    selectedServices.forEach(serviceName => {
      const service = clinic.services.find(s => s.name === serviceName);
      if (service) {
        total += parseFloat(service.price);
      }
    });
    return total;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedServices.length === 0) {
      toast.error('يرجى اختيار خدمة واحدة على الأقل');
      return;
    }

    // Gather detailed info for all selected pets and sort them by name
    const petsDetails = userPets.filter(p => selectedPets.includes(p.id))
      .sort((a, b) => a.name.localeCompare(b.name));
    const petNames = petsDetails.map(p => p.name).join('، ');

    // Species & Gender Translation Map
    const translations = {
      'dog': 'كلب', 'cat': 'قطة', 'bird': 'طائر', 'rabbit': 'أرنب', 'hamster': 'هامستر', 'turtle': 'سلحفاة', 'fish': 'سمكة',
      'male': 'ذكر', 'female': 'أنثى'
    };

    // Construct a structured summary for the clinic owner (Full Pet Profile)
    const petProfilesSummary = petsDetails.map(p => {
      const species = translations[p.species?.toLowerCase()] || p.species || 'غير محدد';
      const gender = translations[p.gender?.toLowerCase()] || p.gender || 'غير محدد';

      return [
        `• [ ${p.name} ]`,
        `  - النوع: ${species}`,
        `  - الفصيلة: ${p.breed || 'غير محدد'}`,
        `  - الجنس: ${gender}`,
        `  - العمر: ${p.age || '0'} سنة`,
        `  - الوزن: ${p.weight || 'غير محدد'} كغ`,
        `  - اللون: ${p.color || 'غير محدد'}`,
        `  - رقم الشريحة: ${p.microchip_id || 'غير متوفر'}`,
        `  - فصيلة الدم: ${p.blood_type || 'غير معروفة'}`,
        `  - حالة التطعيم: ${p.vaccinated ? 'مُطعم' : 'غير مُطعم'}`,
        `  - ملاحظات تميزه: ${p.distinguishing_marks || 'لا يوجد'}`
      ].join('\n');
    }).join('\n\n');

    const bookingData = {
      clinic_id: clinic.id,
      user_id: user?.id || null,
      pet_id: selectedPets.length === 1 ? selectedPets[0] : null,
      services: selectedServices,
      total_price: calculateTotal(),
      is_urgent: isUrgent,
      animal_case: animalCase,
      pet_type: petNames,
      booking_date: bookingDate,
      booking_time: bookingTime,
      notes: petProfilesSummary
    };

    try {
      const data = await api.post('/shared/appointments.php', bookingData);

      if (data.success) {
        // Also save to localStorage for user's bookings page (optional, but good for offline/quick access)
        const localBookingData = {
          ...bookingData,
          clinicName: clinic.name,
          clinicPhone: clinic.phone,
          clinicAddress: clinic.address,
          timestamp: new Date().toISOString(),
          status: 'upcoming',
          userEmail: user?.email || 'guest',
          userName: user?.name || 'Guest'
        };
        saveBooking(localBookingData);

        toast.success('تم إرسال طلبك إلى العيادة وسيتم إعلامك عند الموافقة', {
          duration: 5000,
          position: 'top-center',
        });
        onConfirm(localBookingData);
      } else {
        throw new Error(data.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('حدث خطأ أثناء الحجز. يرجى المحاولة مرة أخرى.');
    }
  };

  // State for booked times
  const [bookedTimes, setBookedTimes] = useState([]);
  const [loadingTimes, setLoadingTimes] = useState(false);

  // Fetch booked times when date changes
  useEffect(() => {
    if (!bookingDate || !clinic.id) return;

    const fetchBookedTimes = async () => {
      setLoadingTimes(true);
      try {
        const data = await api.get(`/shared/get-booked-times.php?clinic_id=${clinic.id}&date=${bookingDate}`);
        if (data.success) {
          setBookedTimes(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch booked times", error);
      } finally {
        setLoadingTimes(false);
      }
    };

    fetchBookedTimes();
  }, [bookingDate, clinic.id]);

  const getAvailableTimes = () => {
    // Generate all possible time slots
    const allTimes = [];
    for (let hour = 8; hour <= 20; hour++) {
      allTimes.push(`${hour}:00`);
      allTimes.push(`${hour}:30`);
    }

    // If no date is selected, return empty or all? Returning all is confusing if generic.
    // Logic: Date must be selected first.
    if (!bookingDate) {
      return [];
    }

    // Filter out booked times
    // Note: API returns "HH:MM", ensure strict matching
    return allTimes.filter(time => !bookedTimes.includes(time));
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const filteredServices = clinic.services.filter(service =>
    service.name.toLowerCase().includes(serviceSearchTerm.toLowerCase())
  );

  const availableTimes = getAvailableTimes();

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[2000]"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Calendar size={24} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">حجز موعد</h3>
                <p className="text-sm text-gray-600">{clinic.name}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Pet Selection Dropdown */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
                اختر الحيوانات الأليفة *
              </label>

              {/* Dropdown Toggle Button */}
              <div
                onClick={() => setIsPetDropdownOpen(!isPetDropdownOpen)}
                className={`w-full border rounded-lg px-4 py-2.5 text-right flex items-center justify-between cursor-pointer transition-all ${isPetDropdownOpen ? 'border-green-500 ring-1 ring-green-500 bg-white' : 'border-gray-300 bg-gray-50 hover:bg-white'
                  }`}
              >
                <ChevronDown
                  size={18}
                  className={`text-gray-400 transition-transform duration-200 ${isPetDropdownOpen ? 'rotate-180' : ''}`}
                />
                <div className="flex-1 truncate text-sm mr-2">
                  {selectedPets.length > 0
                    ? userPets.filter(p => selectedPets.includes(p.id)).map(p => p.name).join('، ')
                    : <span className="text-gray-400">اختر من حيواناتك...</span>
                  }
                </div>
              </div>

              {/* Dropdown Menu Overlay */}
              {isPetDropdownOpen && (
                <>
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[1170] py-1 max-h-48 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-150">
                    {loadingPets ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    ) : userPets.length > 0 ? (
                      userPets.map((pet) => {
                        const isSelected = selectedPets.includes(pet.id);
                        return (
                          <div
                            key={pet.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePet(pet.id);
                            }}
                            className={`flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${isSelected ? 'bg-green-50' : 'hover:bg-gray-50'
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-green-500 border-green-500' : 'border-gray-300'
                                }`}>
                                {isSelected && <Check size={10} className="text-white" />}
                              </div>
                              <span className={`text-sm ${isSelected ? 'text-green-800 font-bold' : 'text-gray-700'}`}>
                                {pet.name}
                              </span>
                            </div>
                            <img
                              src={pet.image || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150"}
                              className="w-8 h-8 rounded-full object-cover border border-gray-100"
                              alt=""
                            />
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-center text-xs text-gray-500 py-4">لا يوجد حيوانات مضافة</p>
                    )}
                  </div>
                  {/* Invisible Backdrop to close dropdown */}
                  <div
                    className="fixed inset-0 z-[1160]"
                    onClick={() => setIsPetDropdownOpen(false)}
                  ></div>
                </>
              )}

              {selectedPets.length === 0 && !isPetDropdownOpen && (
                <p className="text-xs text-red-500 mt-1 mr-1 animate-pulse">يرجى اختيار حيوان واحد على الأقل</p>
              )}
            </div>

            {/* Service Selection */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 text-right">
                  الخدمات المطلوبة *
                </label>
                {/* Mini Search Bar */}
                <div className="relative w-1/2">
                  <input
                    type="text"
                    placeholder="بحث عن خدمة..."
                    value={serviceSearchTerm}
                    onChange={(e) => setServiceSearchTerm(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg pl-2 pr-8 py-1 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  />
                  <Search size={14} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-gray-50" style={{ scrollbarWidth: 'thin', scrollbarColor: '#10B981 #E5E7EB' }}>
                {filteredServices.length > 0 ? (
                  filteredServices.map((service, index) => {
                    const isSelected = selectedServices.includes(service.name);
                    return (
                      <div
                        key={index}
                        onClick={() => toggleService(service.name)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer border transition-all ${isSelected
                          ? 'bg-green-50 border-green-200'
                          : 'bg-white border-gray-100 hover:bg-gray-50'
                          }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0 ${isSelected ? 'bg-green-500 border-green-500' : 'border-gray-300'
                            }`}>
                            {isSelected && <Check size={14} className="text-white" />}
                          </div>

                          {/* Service Image */}
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                            {service.image ? (
                              <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                                🏥
                              </div>
                            )}
                          </div>

                          <span className={`text-sm flex-1 ${isSelected ? 'text-green-800 font-medium' : 'text-gray-700'}`}>
                            {service.name}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-600 mr-2 shrink-0">
                          {service.price} ₪
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-xs text-gray-500 py-4">لا توجد خدمات تطابق بحثك</p>
                )}
              </div>
              {selectedServices.length === 0 && (
                <p className="text-xs text-red-500 mt-1 mr-1">يرجى اختيار خدمة واحدة على الأقل</p>
              )}
            </div>

            {/* Booking Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
                تاريخ الحجز *
              </label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={getTomorrowDate()}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
              />
            </div>

            {/* Booking Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
                وقت الحجز *
              </label>
              <select
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
                required
                disabled={!bookingDate}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">{!bookingDate ? 'اختر التاريخ أولاً' : 'اختر الوقت'}</option>
                {availableTimes.length > 0 ? (
                  availableTimes.map((time, index) => (
                    <option key={index} value={time}>
                      {time}
                    </option>
                  ))
                ) : bookingDate ? (
                  <option value="" disabled>لا توجد أوقات متاحة في هذا التاريخ</option>
                ) : null}
              </select>
              {bookingDate && availableTimes.length === 0 && (
                <p className="text-xs text-orange-600 mt-1 mr-1">⚠️ جميع الأوقات محجوزة في هذا التاريخ. يرجى اختيار تاريخ آخر.</p>
              )}
            </div>

            {/* Animal Case Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
                وصف حالة الحيوان *
              </label>
              <textarea
                value={animalCase}
                onChange={(e) => setAnimalCase(e.target.value)}
                required
                placeholder="صف حالة الحيوان بالتفصيل والأعراض التي يعاني منها..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 resize-none"
                rows="3"
              />
            </div>

            {/* Urgent Case */}
            <div className="flex items-center gap-2 justify-end p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <label htmlFor="urgent" className="text-sm text-yellow-800 cursor-pointer">
                حالة طارئة (تتطلب تدخل فوري)
              </label>
              <input
                type="checkbox"
                id="urgent"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="rounded border-yellow-300 text-yellow-600 focus:ring-yellow-500"
              />
            </div>

            {/* Price Display */}
            {selectedServices.length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200 space-y-2">
                <div className="flex justify-between items-center border-b border-green-200 pb-2">
                  <span className="text-green-800 text-sm">الخدمات المختارة ({selectedServices.length}):</span>
                </div>
                {selectedServices.map(s => {
                  const price = clinic.services.find(ser => ser.name === s)?.price;
                  return (
                    <div key={s} className="flex justify-between items-center text-xs text-green-700">
                      <span>{s}</span>
                      <span>{price} ₪</span>
                    </div>
                  )
                })}
                <div className="flex justify-between items-center pt-2 border-t border-green-200 mt-2">
                  <span className="text-green-800 font-bold">الإجمالي:</span>
                  <span className="bg-green-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-sm">
                    {calculateTotal()} ₪
                  </span>
                </div>
                {isUrgent && (
                  <div className="mt-2 text-xs text-yellow-700 text-right bg-yellow-100 p-2 rounded">
                    ⚠️ سيتم فرض رسوم إضافية للحالات الطارئة عند الوصول
                  </div>
                )}
              </div>
            )}

            {/* Clinic Info */}
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2 text-right">معلومات العيادة:</h4>
              <div className="text-xs text-gray-600 space-y-1 text-right">
                <p>📍 {clinic.address}</p>
                <p>📞 {clinic.phone}</p>
                <p>⏰ {clinic.openingHours}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={selectedServices.length === 0 || selectedPets.length === 0 || (bookingDate && availableTimes.length === 0)}
                className="flex-1 bg-green-500 text-white py-3 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Calendar size={18} />
                تأكيد الحجز
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                إلغاء
              </button>
            </div>

            {/* Additional Info */}
            <div className="text-xs text-gray-500 text-center pt-2">
              <p>سيتم تأكيد الحجز عبر الهاتف خلال 24 ساعة</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
