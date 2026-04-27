// src/pages/PetProfile.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Calendar, MapPin, Clock, Edit, Save, Printer, Download, ArrowRight, Heart, Syringe, Pill, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PetLoading from '../components/ui/PetLoading';
import toast from 'react-hot-toast';

import { api } from '../utils/api';

const PetProfile = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [healthAlerts, setHealthAlerts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !id) return;

      try {
        setLoading(true);
        const headers = { 'X-User-Id': user.id };

        // 1. Fetch Pet Details
        const petRes = await fetch(`/api/petOwner/pets.php?id=${id}`, { headers });
        if (petRes.ok) {
          const petData = await petRes.json();
          // Sanitize dates
          if (petData.birthDate === '0000-00-00') petData.birthDate = '';
          if (petData.last_checkup_date === '0000-00-00') petData.last_checkup_date = '';

          setPet(petData);
        } else {
          toast.error('لم يتم العثور على الحيوان');
          navigate('/my-animals');
          return;
        }

        // 2. Fetch Medical Reports
        const reportRes = await fetch(`/api/clinic/medical_reports.php?pet_id=${id}`, { headers });
        if (reportRes.ok) {
          const reportData = await reportRes.json();
          if (reportData.success) {
            const mappedReports = reportData.data.map(r => ({
              id: r.id,
              date: r.visit_date,
              type: r.reason || 'زيارة',
              clinic: r.clinic_name || 'عيادة غير محددة',
              doctor: r.doctor_name,
              notes: `${r.diagnosis || ''} \n ${r.treatment || ''}`,
              medications: r.medications_list || []
            }));
            setMedicalRecords(mappedReports);
          }
        }

        // 3. Fetch Upcoming Appointments
        const apptRes = await fetch(`/api/shared/appointments.php?pet_id=${id}&status=confirmed&from_date=${new Date().toISOString().split('T')[0]}`, { headers });
        if (apptRes.ok) {
          const apptResult = await apptRes.json();
          if (apptResult.success) {
            const mappedAppts = apptResult.data.appointments.map(a => ({
              id: a.id,
              date: a.booking_date,
              time: a.booking_time,
              type: a.services || 'زيارة عامة',
              clinic: a.clinic_name,
              doctor: 'د. مناوب' // Doctor name typically not in booking unless specific feature added
            }));
            setUpcomingAppointments(mappedAppts);
          }
        }

        // 4. Fetch Health Alerts (AI Expert System)
        const alertsRes = await fetch(`/api/petOwner/get_pet_alerts.php?pet_id=${id}`, { headers });
        if (alertsRes.ok) {
          const alertsData = await alertsRes.json();
          if (alertsData.success) {
            setHealthAlerts(alertsData.data.alerts || []);
          }
        }

      } catch (error) {
        console.error("Error fetching pet profile:", error);
        toast.error("حدث خطأ أثناء تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user, navigate]);

  const handleInputChange = (field, value) => {
    setPet(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    console.log('Saving pet:', pet);
    setIsEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    console.log('Exporting medical records...');
  };

  const getHealthStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'needs-care':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getHealthStatusText = (status) => {
    switch (status) {
      case 'healthy':
        return 'صحته سليمة';
      case 'needs-care':
        return 'يحتاج رعاية';
      case 'critical':
        return 'حالة خطرة';
      default:
        return 'غير محدد';
    }
  };

  if (loading) {
    return (
      <Layout>
        <PetLoading message="جاري تحميل ملف صديقك الأليف..." />
      </Layout>
    );
  }

  if (!pet) return null;

  return (
    <Layout>
      <div className="min-h-screen mt-4">
        {/* Header */}
        <div className="mb-6 text-right">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">الملف الشخصي للحيوان</h1>
              <p className="text-gray-600">عرض وتعديل معلومات الحيوان الأليف</p>
            </div>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Save size={18} />
                  <span>حفظ التغييرات</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Edit size={18} />
                  <span>تعديل الملف</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Pet Info */}
          <div className="lg:col-span-1">
            {/* Pet Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-right">
              <div className="text-center mb-4">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-blue-100">
                  <img
                    src={api.getImageUrl(pet.image) || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{pet.name}</h2>
                <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium border ${getHealthStatusColor(pet.health_status || 'healthy')}`}>
                  {pet.health_status_text || getHealthStatusText(pet.health_status || 'healthy')}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{pet.age || 'غير محدد'}</div>
                  <div className="text-sm text-gray-600">العمر</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">{pet.weight || 'غير محدد'}</div>
                  <div className="text-sm text-gray-600">الوزن</div>
                </div>
              </div>
            </div>

            {/* Health Metrics */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6 text-right">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Heart size={20} className="text-red-500" />
                <span>المقاييس الصحية</span>
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">درجة النشاط</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div key={star} className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">الشهية</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((star) => (
                      <div key={star} className="w-3 h-3 bg-green-400 rounded-full"></div>
                    ))}
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">النوم</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div key={star} className="w-3 h-3 bg-blue-400 rounded-full"></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Details & Records */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Health Advisory */}
            {healthAlerts.length > 0 && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-r-4 border-blue-500 rounded-xl p-6 mb-6 text-right shadow-sm" dir="rtl">
                <div className="flex items-center gap-2 mb-4 text-blue-800">
                  <Sparkles size={20} className="text-blue-500 animate-pulse" />
                  <h3 className="text-lg font-bold">توصيات الخبير الذكي (PalVet AI)</h3>
                </div>
                <div className="space-y-4">
                  {healthAlerts.map((alert, index) => (
                    <div key={index} className={`bg-white/60 rounded-lg p-4 border transition-all hover:bg-white/80 ${alert.type === 'warning' ? 'border-orange-200' :
                      alert.type === 'tip' ? 'border-green-200' : 'border-blue-100'
                      }`}>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle size={16} className={
                          alert.type === 'warning' ? 'text-orange-600' :
                            alert.type === 'tip' ? 'text-green-600' : 'text-blue-600'
                        } />
                        <span className={`font-bold ${alert.type === 'warning' ? 'text-orange-900' :
                          alert.type === 'tip' ? 'text-green-900' : 'text-blue-900'
                          }`}>
                          {alert.title || `تنبيه: ${alert.condition}`}
                        </span>
                      </div>
                      <p className="text-gray-700 leading-relaxed text-sm md:text-base">{alert.advice}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Basic Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-right">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">المعلومات الأساسية</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">النوع</label>
                  {isEditing ? (
                    <select
                      value={pet.species || ''}
                      onChange={(e) => handleInputChange('species', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    >
                      <option value="كلب">كلب</option>
                      <option value="قطة">قطة</option>
                      <option value="طائر">طائر</option>
                      <option value="أرنب">أرنب</option>
                    </select>
                  ) : (
                    <p className="text-gray-800">{pet.species || 'غير محدد'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">السلالة</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={pet.breed || pet.type || ''}
                      onChange={(e) => handleInputChange('breed', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    />
                  ) : (
                    <p className="text-gray-800">{pet.breed || pet.type || 'غير محدد'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">الجنس</label>
                  {isEditing ? (
                    <select
                      value={pet.gender || ''}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    >
                      <option value="ذكر">ذكر</option>
                      <option value="أنثى">أنثى</option>
                    </select>
                  ) : (
                    <p className="text-gray-800">{pet.gender || 'غير محدد'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">تاريخ الميلاد</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={pet.birthDate || ''}
                      onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    />
                  ) : (
                    <p className="text-gray-800">{pet.birthDate || 'غير محدد'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">اللون</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={pet.color || ''}
                      onChange={(e) => handleInputChange('color', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    />
                  ) : (
                    <p className="text-gray-800">{pet.color || 'غير محدد'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">رقم الشريحة</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={pet.microchip || ''}
                      onChange={(e) => handleInputChange('microchip', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right"
                    />
                  ) : (
                    <p className="text-gray-800">{pet.microchip || 'غير محدد'}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-right">ملاحظات</label>
                  {isEditing ? (
                    <textarea
                      value={pet.notes || ''}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right resize-none"
                      rows="3"
                    />
                  ) : (
                    <p className="text-gray-800">{pet.notes || 'لا توجد ملاحظات'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Medical Records */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-right">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Syringe size={20} className="text-blue-500" />
                  <span>السجل الطبي</span>
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    <Printer size={16} />
                    <span>طباعة</span>
                  </button>
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-1 bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
                  >
                    <Download size={16} />
                    <span>تصدير PDF</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {medicalRecords.map((record) => (
                  <div key={record.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">{record.date}</span>
                      </div>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                        {record.type}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">العيادة:</span>
                        <span className="font-medium">{record.clinic}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الطبيب:</span>
                        <span className="font-medium">{record.doctor}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">الملاحظات:</span>
                        <p className="font-medium mt-1">{record.notes}</p>
                      </div>
                      {record.medications.length > 0 && (
                        <div>
                          <span className="text-gray-600">الأدوية:</span>
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {record.medications.map((med, index) => (
                              <span key={index} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                                {med}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Appointments */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-right">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Clock size={20} className="text-green-500" />
                <span>المواعيد القادمة</span>
              </h3>

              <div className="space-y-3">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-500" />
                        <span className="font-medium">{appointment.date}</span>
                      </div>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                        {appointment.time}
                      </span>
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">نوع الزيارة:</span>
                        <span className="font-medium">{appointment.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">العيادة:</span>
                        <span className="font-medium">{appointment.clinic}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الطبيب:</span>
                        <span className="font-medium">{appointment.doctor}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 bg-blue-500 text-white py-2 px-3 rounded text-sm hover:bg-blue-600 transition-colors">
                        تأكيد الحضور
                      </button>
                      <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-3 rounded text-sm hover:bg-gray-50 transition-colors">
                        إعادة الجدولة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PetProfile;
