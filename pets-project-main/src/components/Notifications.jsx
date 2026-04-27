import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Check, X, Calendar, Syringe, MapPin, ShoppingBag, Heart, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Notifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [appointmentDetailsMap, setAppointmentDetailsMap] = useState({});
  const [hoveredInfoId, setHoveredInfoId] = useState(null);
  const [hoveredTop, setHoveredTop] = useState(0);
  const [activeNotificationId, setActiveNotificationId] = useState(null);
  const notificationsRef = useRef(null);

  // Pre-fetch details on hover if not present
  const prefetchDetails = async (apptId, notificationId) => {
    if (!apptId || appointmentDetailsMap[notificationId]) return;

    try {
      const data = await api.get(`/shared/appointments.php?id=${apptId}`);
      const appointment = data.data?.appointments?.[0] || data.appointments?.[0];
      if (appointment) {
        setAppointmentDetailsMap(prev => ({ ...prev, [notificationId]: appointment }));
      }
    } catch (e) {
      console.error("Silent fetch failed", e);
    }
  };

  // Fetch notifications from API
  // Fetch notifications from API
  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      // Poll for new notifications every 60 seconds
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    if (!user?.id) return;

    try {
      const response = await api.get(`/shared/notifications.php?user_id=${user.id}`);
      const data = response.data || response; // Handle different API response structures if necessary, though api.js usually returns data directly or response
      // api.js usually returns parsed JSON. Assuming response structure: { notifications: [], unread_count: 0 }
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put('/shared/notifications.php', { id });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/shared/notifications.php', {
        mark_all_read: true,
        user_id: user.id
      });
      fetchNotifications();
      setIsNotificationsOpen(false);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await api.delete(`/shared/notifications.php?id=${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (unreadCount > 0) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      toast.success('تم حذف الإشعار');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('فشل حذف الإشعار');
    }
  };

  const handleAppointmentAction = async (appointmentId, status, notificationId) => {
    const loadingToast = toast.loading('جاري تنفيذ الطلب...');
    try {
      const data = await api.put('/shared/appointments.php', { id: appointmentId, status: status });

      if (data.success) {
        toast.dismiss(loadingToast);
        toast.success(status === 'confirmed' ? 'تم تأكيد الموعد' : 'تم تحديث حالة الموعد');

        // Mark notification as read and remove from UI
        const nid = notificationId || activeNotificationId;
        if (nid) {
          await api.put('/shared/notifications.php', { id: nid });
          setNotifications(prev => prev.filter(n => n.id !== nid));
          setUnreadCount(prev => Math.max(0, prev - 1));
        }

        setExpandedId(null);
        setActiveNotificationId(null);
        fetchNotifications();

        // Dispatch global event for other components to refresh (e.g., HomeClinic)
        window.dispatchEvent(new CustomEvent('appointment-updated'));
      } else {
        throw new Error(data.message || "Failed to update status");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Error handling appointment:', error);
      toast.error(error.message || 'حدث خطأ');
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      emergency_alert: AlertTriangle,
      vaccination: Syringe,
      appointment: Calendar,
      reminder: Calendar,
      clinic: MapPin,
      shop: ShoppingBag,
      adoption: Heart
    };

    return icons[type] || Bell;
  };

  const getNotificationColor = (type) => {
    const colors = {
      emergency_alert: 'bg-red-100 text-red-800',
      vaccination: 'bg-blue-100 text-blue-800',
      appointment: 'bg-green-100 text-green-800',
      reminder: 'bg-yellow-100 text-yellow-800',
      clinic: 'bg-purple-100 text-purple-800',
      shop: 'bg-orange-100 text-orange-800',
      adoption: 'bg-pink-100 text-pink-800'
    };

    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return 'الآن';
    if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
    return `منذ ${Math.floor(diff / 86400)} يوم`;
  };

  // Show for all authenticated users
  if (!user) {
    return null;
  }

  return (
    <div className="relative" ref={notificationsRef}>
      {/* Notifications Bell Icon */}
      <button
        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
        className="relative p-2 rounded-lg hover:bg-blue-800 transition-colors duration-200"
      >
        <Bell size={20} className="text-white" />

        {/* Notification Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown - Open to the LEFT (away from sidebar) */}
      {isNotificationsOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          {/* Notifications Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">
              {user.type === 'clinic' ? 'إشعارات العيادة' : 'إشعاراتي'}
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors"
              >
                تعليم الكل كمقروء
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notification) => {
                const IconComponent = getNotificationIcon(notification.type);
                return (
                  <div
                    key={notification.id}
                    className={`flex items-start space-x-3 p-4 border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.is_read ? 'bg-blue-50' : ''
                      }`}
                    onClick={() => {
                      if (!notification.is_read) markAsRead(notification.id);

                      // Handle redirection for consultations and adoption requests
                      if (notification.type === 'consultation_new' || notification.type === 'consultation_reply') {
                        const path = user.type === 'clinic' ? '/clinic-consultations' : '/my-consultations';
                        navigate(path);
                        setIsNotificationsOpen(false);
                      } else if (notification.type === 'adoption_request') {
                        navigate('/adoption-requests');
                        setIsNotificationsOpen(false);
                      }
                    }}
                  >
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)}`}>
                        <IconComponent size={18} />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 text-right">
                      <p className="text-sm font-semibold text-gray-800 leading-tight">
                        {notification.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-xs text-gray-400">
                          {formatTime(notification.created_at)}
                        </p>
                        <button
                          onClick={(e) => deleteNotification(notification.id, e)}
                          className="p-1 hover:bg-red-50 text-gray-300 hover:text-red-500 rounded-full transition-colors"
                          title="حذف"
                        >
                          <X size={12} />
                        </button>
                      </div>

                      {/* Redesigned Appointment Layout: Compact & Hover-friendly */}
                      {(notification.type === 'appointment_new' || notification.type === 'appointment_update' || notification.type === 'appointment_confirmed') && (
                        <div className="mt-2 space-y-2">
                          <div className="flex flex-col gap-1 bg-white border border-gray-100 rounded-lg p-2 relative group-hover:border-blue-200 transition-colors">
                            <div className="flex justify-between items-start">
                              <span className="text-[11px] font-bold text-gray-900">
                                {notification.message.split('موعد جديد')[1]?.split('للحجز')[0]?.trim() || notification.title}
                              </span>
                              <span className="text-[10px] text-blue-600 font-mono" dir="ltr">
                                {formatTime(notification.created_at)}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                              <span className="bg-gray-100 px-1.5 rounded text-gray-700">🐾 {notification.message.split('نوعه:')[1]?.trim() || 'حيوان'}</span>
                              <span className="text-gray-300">|</span>
                              <span className="text-blue-500 font-medium">✨ خدمة طبية</span>
                            </div>

                            <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-50">
                              <div
                                className="relative py-1"
                                onMouseEnter={(e) => {
                                  // Set position and ID for the side-tooltip
                                  setHoveredInfoId(notification.id);
                                  setHoveredTop(e.currentTarget.offsetTop - 20);
                                  prefetchDetails(notification.related_id, notification.id);
                                }}
                                onMouseLeave={() => setHoveredInfoId(null)}
                              >
                                <span className="text-[11px] text-blue-600 font-bold underline cursor-help hover:text-blue-800 transition-colors">
                                  عرض معلومات الحيوان ℹ️
                                </span>
                              </div>

                              {/* Decision Buttons Inline - Compact */}
                              {notification.type === 'appointment_new' && user.type === 'clinic' && !notification.is_read && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleAppointmentAction(notification.related_id, 'confirmed', notification.id); }}
                                    className="bg-green-600 text-white text-[9px] px-2 py-0.5 rounded hover:bg-green-700 font-bold"
                                  >
                                    قبول ✔️
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleAppointmentAction(notification.related_id, 'cancelled', notification.id); }}
                                    className="bg-red-50 text-red-500 text-[9px] px-2 py-0.5 rounded hover:bg-red-100 font-bold border border-red-100"
                                  >
                                    رفض ✖️
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {!notification.is_read && (
                      <div className="flex-shrink-0">
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <Bell size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">لا توجد إشعارات جديدة</p>
              </div>
            )}
          </div>

          {/* Persistent Tooltip (Outside scroll to avoid clipping) */}
          {hoveredInfoId && (
            <div
              className="absolute right-full mr-3 z-[100] w-64 bg-white border border-blue-200 shadow-2xl rounded-2xl p-4 animate-in fade-in slide-in-from-right-2 duration-200"
              style={{ top: hoveredTop }}
            >
              {/* Arrow pointing to the list */}
              <div className="absolute top-4 -right-1.5 w-3 h-3 bg-white border-t border-r border-blue-200 rotate-45"></div>

              <h4 className="text-[11px] font-bold text-blue-600 border-b border-blue-50 pb-2 mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle size={12} className="text-orange-500" />
                  ملف بيانات الحيوان
                </span>
                <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded text-[8px] tracking-widest">DETAILS</span>
              </h4>

              {appointmentDetailsMap[hoveredInfoId] ? (
                <div className="space-y-3">
                  {/* Smart Grid - AI Summary */}
                  <div className="grid grid-cols-2 gap-2">
                    {(() => {
                      const stats = { "العمر": "⏳", "الفصيلة": "🧬", "الوزن": "⚖️", "الجنس": "⚧" };
                      const notes = appointmentDetailsMap[hoveredInfoId].notes || "";
                      return Object.entries(stats).map(([label, icon]) => {
                        const line = notes.split('\n').find(l => l.includes(label));
                        const val = line ? line.split(':')[1]?.trim() : '---';
                        return (
                          <div key={label} className="bg-blue-50/50 p-2 rounded-xl border border-blue-100/50 flex flex-col items-center text-center">
                            <span className="text-lg mb-0.5">{icon}</span>
                            <span className="text-[9px] text-blue-400 font-bold uppercase">{label}</span>
                            <span className="text-[11px] font-bold text-gray-800 truncate w-full px-1">{val}</span>
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* Compact Reason Section */}
                  <div className="bg-orange-50/50 p-2.5 rounded-xl border border-orange-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                      <span className="text-[10px] font-bold text-orange-600">ملخص الزيارة:</span>
                    </div>
                    <p className="text-[11px] text-gray-600 leading-snug line-clamp-3 italic">
                      {appointmentDetailsMap[hoveredInfoId].animal_case || 'لا يوجد وصف مضاف'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-[10px] text-gray-400 mt-3 font-medium">جاري التلخيص...</p>
                </div>
              )}
            </div>
          )}

          {/* Notifications Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-100">
              <button className="w-full text-center text-blue-600 text-sm font-medium py-2 hover:bg-gray-50 rounded-lg transition-colors">
                عرض جميع الإشعارات
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
