import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Calendar, Users, AlertTriangle, Brain, ArrowRight, Plus, Clock, MapPin, X, Edit, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ClinicConsultationInbox from '../../components/consultation/ClinicConsultationInbox';
import { useInventory } from '../../context/InventoryContext';
import { useConsultation } from '../../context/ConsultationContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { api } from '../../utils/api';
import PetDetailsPanel from '../../components/clinics/PetDetailsPanel';

const HomeClinic = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [selectedDayAppointments, setSelectedDayAppointments] = useState([]);
  const [selectedPetForProfile, setSelectedPetForProfile] = useState(null);
  const [isFetchingPet, setIsFetchingPet] = useState(false);
  const { getLowStockProducts } = useInventory();
  const { getConsultationsForClinic } = useConsultation();

  // Helper functions for calendar
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getMonthName = (date) => {
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return months[date.getMonth()];
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear();
  };

  const hasAppointment = (day) => {
    if (!calendarAppointments.length) return false;
    return calendarAppointments.some(appt => {
      const apptDate = new Date(appt.booking_date);
      return apptDate.getDate() === day &&
        apptDate.getMonth() === currentDate.getMonth() &&
        apptDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const isSelectedDate = (day) => {
    return day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear();
  };

  const handleDayClick = (day) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(clickedDate);

    // Filter appointments for selected day
    const dayAppts = calendarAppointments.filter(appt => {
      const apptDate = new Date(appt.booking_date);
      return apptDate.getDate() === day &&
        apptDate.getMonth() === currentDate.getMonth() &&
        apptDate.getFullYear() === currentDate.getFullYear();
    });

    setSelectedDayAppointments(dayAppts);
    setShowAppointmentModal(true);
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  };

  // Mock data


  const inventoryAlerts = getLowStockProducts().map(p => ({
    item: p.name,
    quantity: p.quantity,
    threshold: p.minStock,
    status: p.quantity === 0 ? 'منتهي' : 'منخفض'
  }));

  /* API Integration */
  const { user } = useAuth();
  const [statsData, setStatsData] = useState(null);
  const [clinicId, setClinicId] = useState(null);
  const [clinicName, setClinicName] = useState('عيادتي');
  const [todaysAppointments, setTodaysAppointments] = useState([]);
  const [calendarAppointments, setCalendarAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch dashboard data function (defined outside useEffect to be callable from other functions)
  const fetchDashboardData = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      // 1. Fetch Clinic Stats & Info
      const statsData = await api.get('/clinic/clinic-stats.php');
      if (statsData.success) {
        setStatsData(statsData.data);
      }

      // 2. Fetch Clinic Profile to get ID and Name
      const profileData = await api.get('/clinic/clinic-profile.php');
      console.log('[Dashboard] Profile Data:', profileData);

      if (profileData.success && profileData.data.id) {
        setClinicId(profileData.data.id);
        if (profileData.data.name) {
          setClinicName(profileData.data.name);
        }
      } else {
        console.warn('[Dashboard] Could not fetch clinic profile ID');
      }

      const todayStr = new Date().toLocaleDateString('en-CA');
      const apptData = await api.get(`/shared/appointments.php?date=${todayStr}`);
      if (apptData.success) {
        setTodaysAppointments(apptData.data.appointments);
      }

      // 4. Fetch Month Appointments for Calendar
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString().split('T')[0];
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString().split('T')[0];

      const monthData = await api.get(`/shared/appointments.php?from_date=${startOfMonth}&to_date=${endOfMonth}`);
      if (monthData.success) {
        // Filter out cancelled appointments from the calendar
        setCalendarAppointments(monthData.data.appointments.filter(appt => appt.status !== 'cancelled'));
      }

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Listen for updates from other components (like Notifications)
    const handleUpdate = () => fetchDashboardData();
    window.addEventListener('appointment-updated', handleUpdate);
    return () => window.removeEventListener('appointment-updated', handleUpdate);
  }, [user, currentDate]);

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      const result = await api.put('/shared/appointments.php', {
        id: appointmentId,
        status: newStatus
      });

      if (result.success) {
        toast.success(newStatus === 'confirmed' ? 'تم تأكيد الموعد' : 'تم إلغاء الموعد');
        fetchDashboardData();
        // Notify other components
        window.dispatchEvent(new CustomEvent('appointment-updated'));
      } else {
        toast.error(result.message || "فشل في تحديث حالة الموعد");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error.message || "فشل في تحديث حالة الموعد");
    }
  };

  const handleDeleteAppointment = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('هل أنت متأكد من حذف هذا الموعد؟')) return;
    try {
      const result = await api.delete(`/shared/appointments.php?id=${id}`);
      if (result.success) {
        toast.success("تم حذف الموعد");
        fetchDashboardData();
      } else {
        toast.error(result.message || "فشل حذف الموعد");
      }
    } catch (error) {
      console.error("Error deleting appointment:", error);
      toast.error("حدث خطأ أثناء حذف الموعد");
    }
  };

  const handleViewFullProfile = async (petId) => {
    if (!petId) {
      toast.error('لم يتم تحديد حيوان لهذا الموعد');
      return;
    }

    try {
      setIsFetchingPet(true);
      const response = await api.get('/clinic/patients.php');
      if (response.success) {
        const pet = response.data.find(p => p.id == petId);
        if (pet) {
          setSelectedPetForProfile(pet);
        } else {
          toast.error('لم يتم العثور على ملف الحيوان في قاعدة البيانات');
        }
      }
    } catch (error) {
      console.error("Error fetching pet profile:", error);
      toast.error('حدث خطأ أثناء تحميل ملف الحيوان');
    } finally {
      setIsFetchingPet(false);
    }
  };

  const handleShowTodayDetails = () => {
    const today = new Date();
    handleDayClick(today.getDate());
  };

  const stats = [
    {
      label: 'المواعيد اليوم',
      value: todaysAppointments.length || statsData?.appointments?.today || '0',
      change: 'اليوم'
    },
    {
      label: 'الاستشارات',
      value: (clinicId ? getConsultationsForClinic(clinicId).length : 0) || statsData?.consultations?.total || '0',
      change: `${statsData?.consultations?.pending || 0} بانتظار الرد`
    },
    {
      label: 'منتجات منخفضة',
      value: getLowStockProducts().length || '0',
      change: 'تنبيه'
    }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50" dir="rtl">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-6">
              <h1 className="text-2xl font-bold text-gray-900">لوحة تحكم العيادة</h1>
              <p className="text-gray-600 mt-1">مرحباً بعودتك، عيادة {clinicName}</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <span className="text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded">
                    {stat.change}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Main Workflow */}
            <div className="lg:col-span-2 space-y-6">
              {/* Appointments List Section */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <Calendar className="w-5 h-5 ml-2 text-blue-600" />
                    {todaysAppointments.length > 0 ? 'مواعيد اليوم' : 'المواعيد القادمة'}
                  </h2>
                  <Link to="/book-appointment" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                    عرض الكل
                  </Link>
                </div>
                <div className="max-h-[500px] overflow-y-auto space-y-4 pr-2">
                  {(todaysAppointments.length > 0 ? todaysAppointments : (statsData?.upcoming_appointments || [])).length > 0 ? (
                    (todaysAppointments.length > 0 ? todaysAppointments : statsData?.upcoming_appointments).map(appointment => (
                      <div
                        key={appointment.id}
                        onClick={() => handleDayClick(new Date(appointment.booking_date).getDate())}
                        className="p-4 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all cursor-pointer group shadow-sm bg-white"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-4 space-x-reverse">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                              <Users className="w-6 h-6 text-blue-600 group-hover:text-white" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900">{appointment.pet_name || 'حيوان غير مسمى'}</h3>
                              <p className="text-xs text-gray-600 mb-0.5">{appointment.owner_name}</p>
                              <p className="text-[11px] text-blue-600 font-medium">
                                {(() => {
                                  let services = [];
                                  try {
                                    services = typeof appointment.services === 'string'
                                      ? JSON.parse(appointment.services)
                                      : (Array.isArray(appointment.services) ? appointment.services : []);
                                  } catch (e) {
                                    services = [];
                                  }
                                  const mainService = services.length > 0
                                    ? (typeof services[0] === 'string' ? services[0] : services[0].name)
                                    : 'موعد عام';

                                  return (
                                    <>
                                      <span className="font-bold text-gray-800">{mainService}</span>
                                      <span className="mx-1">•</span>
                                      {appointment.pet_type}
                                      <span className="mx-1">•</span>
                                      {appointment.booking_date !== new Date().toISOString().split('T')[0] ? <span className="text-orange-600 font-bold ml-1">{appointment.booking_date}</span> : ''} {appointment.booking_time?.substring(0, 5)}
                                    </>
                                  );
                                })()}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <button
                              onClick={(e) => handleDeleteAppointment(appointment.id, e)}
                              className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all"
                              title="حذف الموعد"
                            >
                              <X size={14} />
                            </button>
                            <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${appointment.status === 'confirmed' || appointment.status === 'مؤكد'
                              ? 'bg-green-100 text-green-800'
                              : appointment.status === 'cancelled' || appointment.status === 'مرفوض'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                              }`}>
                              {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'قيد الانتظار' : appointment.status === 'cancelled' ? 'مرفوض' : appointment.status}
                            </span>
                          </div>
                        </div>

                        {/* Brief Info for Decision Making */}
                        <div className="bg-gray-50 rounded-lg p-2.5 mb-3 border border-gray-100 group-hover:bg-white transition-colors">
                          <div className="flex items-center gap-1 text-[11px] text-gray-500 font-bold mb-1">
                            <AlertTriangle size={12} className="text-orange-500" />
                            وصف حالة الحيوان:
                          </div>
                          <p className="text-[12px] text-gray-700 line-clamp-2 leading-relaxed">
                            {appointment.animal_case || 'لا يوجد وصف مسبق'}
                          </p>
                        </div>

                        {/* Quick Actions for Decision Making */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex gap-2">
                            {appointment.status === 'pending' && (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusUpdate(appointment.id, 'confirmed');
                                  }}
                                  className="px-4 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 font-bold shadow-sm transition-all"
                                >
                                  قبول ✅
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusUpdate(appointment.id, 'cancelled');
                                  }}
                                  className="px-4 py-1.5 bg-white text-red-500 border border-red-200 text-xs rounded-lg hover:bg-red-50 font-medium transition-all"
                                >
                                  رفض ❌
                                </button>
                              </>
                            )}
                          </div>
                          <div className="text-[10px] text-gray-400 group-hover:text-blue-500 flex items-center gap-1 transition-colors">
                            باقي التفاصيل <ArrowRight size={10} />
                          </div>
                        </div>
                      </div>
                    ))) : (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                      <Clock className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">لا توجد مواعيد لليوم أو مواعيد قادمة</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Consultation Requests */}
              <div>
                {clinicId && <ClinicConsultationInbox clinicId={clinicId} />}
              </div>
            </div>

            {/* Right Column - Insights & Alerts */}
            <div className="space-y-6">
              {/* Calendar Component */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Calendar className="w-5 h-5 ml-2 text-blue-600" />
                  التقويم
                </h3>
                <div className="max-h-96 overflow-y-auto">
                  {/* Calendar Grid */}
                  <div className="space-y-4">
                    {/* Month Header */}
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={nextMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <h4 className="font-semibold text-gray-900">
                        {getMonthName(currentDate)} {currentDate.getFullYear()}
                      </h4>
                      <button
                        onClick={previousMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors rotate-180"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Days of Week */}
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-600 mb-2">
                      <div>الأحد</div>
                      <div>الإثنين</div>
                      <div>الثلاثاء</div>
                      <div>الأربعاء</div>
                      <div>الخميس</div>
                      <div>الجمعة</div>
                      <div>السبت</div>
                    </div>

                    {/* Calendar Days */}
                    <div className="grid grid-cols-7 gap-1">
                      {generateCalendarDays().map((day, index) => {
                        if (day === null) {
                          return <div key={`empty-${index}`} className="aspect-square" />;
                        }

                        const todayCheck = isToday(day);
                        const appointmentCheck = hasAppointment(day);
                        const selected = isSelectedDate(day);

                        return (
                          <button
                            key={day}
                            onClick={() => handleDayClick(day)}
                            className={`aspect-square p-0 text-sm rounded-lg transition-all relative flex items-center justify-center group
                              hover:bg-gray-100
                              ${todayCheck ? 'bg-blue-600 text-white hover:bg-blue-700 z-10 shadow-sm' : 'text-gray-700'}
                              ${selected && !todayCheck ? 'ring-2 ring-blue-400 ring-offset-1' : ''}
                            `}
                          >
                            <span className="relative z-10 font-medium">{day}</span>
                            {appointmentCheck && !todayCheck && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="w-8 h-8 bg-red-100 border border-red-200 rounded-full animate-pulse-slow"></span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Inventory Alerts */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <AlertTriangle className="w-5 h-5 ml-2 text-orange-600" />
                  تنبيهات المخزون
                </h3>
                <div className="max-h-64 overflow-y-auto space-y-3 pr-2">
                  {inventoryAlerts.length > 0 ? (
                    inventoryAlerts.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">{item.item}</h4>
                          <p className="text-sm text-gray-600">المتبقي: {item.quantity}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'منتهي'
                          ? 'bg-red-100 text-red-800'
                          : item.status === 'منخفض'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-green-100 text-green-800'
                          }`}>
                          {item.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 text-center">لا توجد تنبيهات مخزون</p>
                  )}
                </div>
                <Link to="/clinic-inventory" className="block text-center mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium">
                  إدارة المخزون
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Appointment Modal */}
        {showAppointmentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" dir="rtl">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900">
                  مواعيد يوم {selectedDate.getDate()} {getMonthName(selectedDate)} {selectedDate.getFullYear()}
                </h2>
                <button
                  onClick={() => setShowAppointmentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                {/* Add New Appointment Button */}
                <button className="w-full mb-4 p-4 border-2 border-dashed border-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors flex items-center justify-center text-blue-600 font-medium">
                  <Plus className="w-5 h-5 ml-2" />
                  إضافة موعد جديد
                </button>

                {/* Appointments List */}
                <div className="space-y-3">
                  {selectedDayAppointments.length > 0 ? (
                    selectedDayAppointments.map(appointment => (
                      <div key={appointment.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 space-x-reverse">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">{appointment.pet_name || 'حيوان غير مسمى'}</h3>
                              <p className="text-sm text-gray-600">{appointment.owner_name}</p>
                              <p className="text-sm text-gray-500">{appointment.pet_type}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <span className="text-sm font-medium text-gray-900">{appointment.booking_time?.substring(0, 5)}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${appointment.status === 'confirmed' || appointment.status === 'مؤكد'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'قيد الانتظار' : appointment.status === 'cancelled' ? 'مرفوض' : appointment.status}
                              </span>
                            </div>

                            {appointment.status === 'pending' && (
                              <div className="flex gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusUpdate(appointment.id, 'confirmed');
                                  }}
                                  className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 shadow-sm transition-all"
                                >
                                  تأكيد
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusUpdate(appointment.id, 'cancelled');
                                  }}
                                  className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 shadow-sm transition-all"
                                >
                                  إلغاء
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Reason and Pet Details Section */}
                        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* User's Input (Reason/Condition) */}
                          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <h4 className="text-xs font-bold text-gray-500 mb-1 flex items-center gap-1">
                              <AlertTriangle size={12} className="text-orange-500" />
                              وصف حالة الحيوان:
                            </h4>
                            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                              {appointment.animal_case || 'لا يوجد وصف'}
                            </p>
                          </div>

                          {/* Auto-filled Pet Stats */}
                          <div className="bg-blue-50/30 p-3 rounded-lg border border-blue-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-1 h-full bg-blue-500"></div>
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="text-xs font-bold text-blue-600 flex items-center gap-1">
                                <Users size={12} />
                                بيانات الحيوانات المسجلة:
                              </h4>
                              {appointment.pet_id && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewFullProfile(appointment.pet_id);
                                  }}
                                  disabled={isFetchingPet}
                                  className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded hover:bg-blue-700 transition-colors flex items-center gap-1"
                                >
                                  {isFetchingPet ? 'جاري التحميل...' : 'الملف الطبي الكامل 🔎'}
                                </button>
                              )}
                            </div>
                            <p className="text-[13px] text-gray-700 leading-relaxed whitespace-pre-line font-mono bg-white/50 p-2 rounded border border-blue-50">
                              {appointment.notes || 'لا يوجد بيانات إضافية'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p>لا توجد مواعيد في هذا اليوم</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t bg-gray-50">
                <button
                  onClick={() => setShowAppointmentModal(false)}
                  className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors font-medium"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Full Pet Profile Modal */}
        {selectedPetForProfile && (
          <PetDetailsPanel
            pet={selectedPetForProfile}
            onClose={() => setSelectedPetForProfile(null)}
          />
        )}
      </div>
    </Layout >
  );
};

export default HomeClinic;
