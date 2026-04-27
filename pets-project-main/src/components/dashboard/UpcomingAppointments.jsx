// src/components/dashboard/UpcomingAppointments.jsx
import React, { useState, useEffect, useContext } from 'react';
import { Calendar, Clock, MapPin, X, Edit2, Trash2, Phone, DollarSign } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { getUpcomingBookings, cancelBooking } from '../../utils/bookingStorage';
import toast from 'react-hot-toast';

const UpcomingAppointments = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Load appointments on mount and when user changes
  useEffect(() => {
    if (user?.email) {
      loadAppointments();
    }
  }, [user]);

  const loadAppointments = () => {
    if (!user?.email) return;
    const userAppointments = getUpcomingBookings(user.email);
    setAppointments(userAppointments);
  };

  const handleCancelClick = (appointment) => {
    setSelectedAppointment(appointment);
    setShowCancelDialog(true);
  };

  const confirmCancel = () => {
    if (!selectedAppointment) return;

    const success = cancelBooking(selectedAppointment.id);

    if (success) {
      toast.success('تم إلغاء الموعد بنجاح');
      loadAppointments(); // Reload appointments
      setShowCancelDialog(false);
      setSelectedAppointment(null);
    } else {
      toast.error('حدث خطأ أثناء إلغاء الموعد');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-PS', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      upcoming: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-gray-100 text-gray-800'
    };

    const labels = {
      upcoming: 'قادم',
      cancelled: 'ملغي',
      completed: 'مكتمل'
    };

    return (
      <span className={`${badges[status] || badges.upcoming} px-2 py-0.5 rounded text-xs font-medium`}>
        {labels[status] || labels.upcoming}
      </span>
    );
  };

  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 text-center">
        <p className="text-gray-600">يرجى تسجيل الدخول لعرض مواعيدك</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">المواعيد القادمة</h3>
        <Calendar size={20} className="text-green-500" />
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">لا توجد مواعيد قادمة</p>
          <p className="text-gray-400 text-xs mt-1">احجز موعدك الأول مع عيادة بيطرية</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
            >
              {/* Header with clinic name and status */}
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-800 text-sm">{appointment.clinicName}</h4>
                {getStatusBadge(appointment.status)}
              </div>

              {/* Date and Time */}
              <div className="flex items-center gap-2 text-gray-600 text-xs mb-2">
                <Calendar size={14} />
                <span>{formatDate(appointment.bookingDate)}</span>
                <Clock size={14} className="mr-2" />
                <span>{appointment.bookingTime}</span>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 text-gray-600 text-xs mb-2">
                <MapPin size={14} />
                <span>{appointment.clinicAddress}</span>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-2 text-gray-600 text-xs mb-2">
                <Phone size={14} />
                <span>{appointment.clinicPhone}</span>
              </div>

              {/* Services */}
              <div className="mb-2">
                <p className="text-xs text-gray-500 mb-1">الخدمات:</p>
                <div className="flex flex-wrap gap-1">
                  {appointment.services.map((service, idx) => (
                    <span
                      key={idx}
                      className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>

              {/* Total Price */}
              <div className="flex items-center gap-2 text-gray-700 text-sm font-semibold mb-3">
                <DollarSign size={14} />
                <span>الإجمالي: {appointment.totalPrice} ₪</span>
              </div>

              {/* Pet Type and Case */}
              <div className="bg-gray-50 p-2 rounded text-xs mb-3">
                <p className="text-gray-600">
                  <span className="font-medium">نوع الحيوان:</span> {appointment.petType}
                </p>
                <p className="text-gray-600 mt-1">
                  <span className="font-medium">الحالة:</span> {appointment.animalCase}
                </p>
                {appointment.isUrgent && (
                  <p className="text-orange-600 mt-1 font-medium">⚠️ حالة طارئة</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleCancelClick(appointment)}
                  className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded text-xs font-medium transition-colors"
                >
                  <Trash2 size={14} />
                  إلغاء الموعد
                </button>
                <button
                  className="flex-1 flex items-center justify-center gap-1 bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-2 rounded text-xs font-medium transition-colors"
                  onClick={() => toast.info('ميزة التعديل قيد التطوير')}
                >
                  <Edit2 size={14} />
                  تعديل
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      {showCancelDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" dir="rtl">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">تأكيد الإلغاء</h3>
              <button
                onClick={() => setShowCancelDialog(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-gray-600 mb-6 text-sm">
              هل أنت متأكد من إلغاء موعدك في <span className="font-semibold">{selectedAppointment?.clinicName}</span>؟
            </p>

            <div className="flex gap-3">
              <button
                onClick={confirmCancel}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors font-medium"
              >
                نعم، إلغاء
              </button>
              <button
                onClick={() => setShowCancelDialog(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointments;
