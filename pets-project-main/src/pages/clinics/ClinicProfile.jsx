import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import {
  MapPin, Phone, Mail, Clock, Globe, Facebook, Instagram, Twitter,
  Edit, Save, Plus, Trash2, Star, Camera, Settings, Calendar,
  BarChart3, Users, FileText, CheckCircle, X, Heart, MessageCircle,
  Upload
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import BookingModal from '../../components/clinics/BookingModal';
import ConsultationButton from '../../components/consultation/ConsultationButton';
import { enhanceServices } from '../../utils/serviceEnhancer';
import ClinicMap from '../../components/clinics/ClinicMap';
import { useFavorites } from '../../hooks/useFavorites';

const ClinicProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const urlParams = new URLSearchParams(window.location.search);
  const clinicIdFromUrl = urlParams.get('id');
  const [showBookingModal, setShowBookingModal] = useState(false);

  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  // isOwner is true if:
  // 1. It's a clinic user viewing their own DASHBOARD (no id in URL)
  // 2. It's a clinic user viewing their own profile via public link (id in URL matches their clinic id)
  const isOwner = user?.type === 'clinic' && (!clinicIdFromUrl || clinicIdFromUrl === user?.relatedId?.toString());

  // Fetch Clinic Profile Data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Check for ID in URL to support public view
        const urlParams = new URLSearchParams(window.location.search);
        const clinicId = urlParams.get('id');
        const endpoint = clinicId ? `/clinic/clinic-profile.php?id=${clinicId}` : '/clinic/clinic-profile.php';

        const result = await api.get(endpoint);
        const data = result.data;

        // Transform backend data to frontend format
        setClinic({
          id: data.id, // CRITICAL: Required for booking API
          name: data.name || 'اسم العيادة',
          description: data.description || 'وصف العيادة...',
          logo: data.logo || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=150&h=150&fit=crop',
          coverImage: data.cover_image || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=1200&h=400&fit=crop',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || (user?.email && isOwner ? user.email : ''),
          website: data.website || '',
          rating: data.rating || 5.0,
          reviewCount: data.stats?.total_reviews || 0,
          latitude: data.latitude ? parseFloat(data.latitude) : 32.2227,
          longitude: data.longitude ? parseFloat(data.longitude) : 35.2621,

          workingHours: (data.hours && data.hours.length > 0) ? data.hours.reduce((acc, hour) => ({
            ...acc,
            [hour.day_of_week]: {
              open: hour.start_time?.substring(0, 5) || '09:00',
              close: hour.end_time?.substring(0, 5) || '17:00',
              closed: hour.is_closed == 1
            }
          }), {}) : {
            saturday: { open: '09:00', close: '20:00', closed: false },
            sunday: { open: '09:00', close: '20:00', closed: false },
            monday: { open: '09:00', close: '20:00', closed: false },
            tuesday: { open: '09:00', close: '20:00', closed: false },
            wednesday: { open: '09:00', close: '20:00', closed: false },
            thursday: { open: '09:00', close: '18:00', closed: false },
            friday: { open: '00:00', close: '00:00', closed: true }
          },

          services: enhanceServices(data.services || []),
          team: data.veterinarians || [],
          gallery: data.gallery || [],
          reviews: data.reviews || []
        });

      } catch (error) {
        console.error('Error loading profile:', error);
        toast.error('فشل تحميل بيانات العيادة');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  if (!clinic) return <div className="min-h-screen flex items-center justify-center">لا توجد بيانات للعيادة</div>;

  const handleSave = async () => {
    try {
      // Frontend Validation
      if (!clinic.name || clinic.name.trim().length < 2) {
        toast.error('الاسم مطلوب ويجب أن يكون حرفين على الأقل');
        return;
      }
      if (!clinic.address || clinic.address.trim().length === 0) {
        toast.error('العنوان مطلوب');
        return;
      }

      setLoading(true);
      const result = await api.put('/clinic/clinic-profile.php', clinic);

      if (result.success) {
        setIsEditing(false);
        toast.success('تم حفظ التغييرات بنجاح');
      } else {
        throw new Error(result.message || 'فشل حفظ البيانات');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'حدث خطأ أثناء حفظ البيانات');
    } finally {
      setLoading(false);
    }
  };

  const addService = () => {
    const newService = {
      id: Date.now(),
      name: 'خدمة جديدة',
      description: 'وصف الخدمة هنا...',
      category: 'عام',
      price: 0,
      image: null
    };
    setClinic({ ...clinic, services: [...(clinic.services || []), newService] });
  };

  const removeService = (id) => {
    setClinic({ ...clinic, services: (clinic.services || []).filter(s => s.id !== id) });
  };

  const updateService = (id, field, value) => {
    setClinic({
      ...clinic,
      services: (clinic.services || []).map(s => s.id === id ? { ...s, [field]: value } : s)
    });
  };


  const addTeamMember = () => {
    const newMember = {
      id: Date.now(),
      name: 'عضو جديد',
      role: 'طبيب بيطري',
      bio: '',
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop'
    };
    setClinic({ ...clinic, team: [...(clinic.team || []), newMember] });
  };


  const handleImageUpload = async (file, type) => {
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('حجم الصورة يجب أن يكون أقل من 5MB');
      return;
    }

    const loadingToast = toast.loading('جاري رفع الصورة...');

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', 'clinics'); // Use the clinics directory

      const result = await api.upload('/shared/upload_image.php', formData);

      if (!result.success) {
        throw new Error(result.message || 'فشل رفع الصورة');
      }

      // Update the clinic state with the new image URL
      if (type === 'logo') {
        setClinic(prev => ({ ...prev, logo: result.url }));
      } else if (type === 'cover') {
        setClinic(prev => ({ ...prev, coverImage: result.url }));
      } else if (type === 'gallery') {
        setClinic(prev => ({ ...prev, gallery: [...(prev.gallery || []), result.url] }));
      }

      toast.dismiss(loadingToast);
      toast.success('تم رفع الصورة بنجاح. لا تنسى حفظ التغييرات.');
    } catch (error) {
      console.error('Upload error:', error);
      toast.dismiss(loadingToast);
      toast.error(error.message || 'حدث خطأ أثناء رفع الصورة');
    }
  };

  const handleGalleryUpload = async (files) => {
    if (!files || files.length === 0) return;

    const loadingToast = toast.loading(`جاري رفع ${files.length} صور...`);
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < files.length; i++) {
      try {
        const formData = new FormData();
        formData.append('image', files[i]);
        formData.append('type', 'clinics');

        const result = await api.upload('/shared/upload_image.php', formData);
        if (result.success) {
          setClinic(prev => ({
            ...prev,
            gallery: [...(prev.gallery || []), result.url]
          }));
          successCount++;
        } else {
          failCount++;
        }
        } catch (_error) {
          failCount++;
        }
    }

    toast.dismiss(loadingToast);
    if (successCount > 0) {
      toast.success(`تم رفع ${successCount} صور بنجاح`);
    }
    if (failCount > 0) {
      toast.error(`فشل رفع ${failCount} صور`);
    }
  };

  const removeGalleryImage = (imageUrl) => {
    setClinic(prev => ({
      ...prev,
      gallery: (prev.gallery || []).filter(url => url !== imageUrl)
    }));
    toast.success('تم إزالة الصورة من المعرض');
  };

  const handleTeamMemberImageUpload = async (memberId, file) => {
    if (!file) return;

    const loadingToast = toast.loading('جاري رفع صورة العضو...');

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', 'clinics');

      const result = await api.upload('/shared/upload_image.php', formData);

      if (!result.success) {
        throw new Error(result.message || 'فشل رفع الصورة');
      }

      setClinic(prev => ({
        ...prev,
        team: prev.team.map(t => t.id === memberId ? { ...t, image: result.url } : t)
      }));

      toast.dismiss(loadingToast);
      toast.success('تم رفع الصورة بنجاح');
    } catch (error) {
      console.error('Upload error:', error);
      toast.dismiss(loadingToast);
      toast.error(error.message || 'حدث خطأ أثناء رفع الصورة');
    }
  };

  const handleServiceImageUpload = async (serviceId, file) => {
    if (!file) return;

    const loadingToast = toast.loading('جاري رفع صورة الخدمة...');

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', 'clinics');

      const result = await api.upload('/shared/upload_image.php', formData);

      if (!result.success) {
        throw new Error(result.message || 'فشل رفع الصورة');
      }

      setClinic(prev => ({
        ...prev,
        services: prev.services.map(s => s.id === serviceId ? { ...s, image: result.url } : s)
      }));

      toast.dismiss(loadingToast);
      toast.success('تم رفع الصورة بنجاح');
    } catch (error) {
      console.error('Upload error:', error);
      toast.dismiss(loadingToast);
      toast.error(error.message || 'حدث خطأ أثناء رفع الصورة');
    }
  };

  const removeTeamMember = (id) => {
    setClinic({ ...clinic, team: (clinic.team || []).filter(t => t.id !== id) });
  };

  const TabButton = ({ id, label, icon: IconComponent }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${activeTab === id
        ? 'border-blue-600 text-blue-600'
        : 'border-transparent text-gray-500 hover:text-gray-700'
        }`}
    >
      <IconComponent size={18} />
      {label}
    </button>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pb-12" dir="rtl">
        {/* Cover Image & Header */}
        <div className="relative h-64 bg-gray-300">
          <img
            src={api.getImageUrl(clinic.coverImage)}
            alt="Cover"
            className="w-full h-full object-cover transition-all duration-300"
            style={{ objectPosition: `center ${clinic.coverPosition}%` }}
          />
          <div className="absolute inset-0 bg-black/30"></div>
          {isEditing && (
            <>
              <button
                onClick={() => coverInputRef.current?.click()}
                className="absolute top-4 left-4 bg-white/90 p-2 rounded-full hover:bg-white transition-colors text-gray-700 z-20"
                title="تغيير غلاف العيادة"
              >
                <Camera size={20} />
              </button>
              <input
                type="file"
                ref={coverInputRef}
                onChange={(e) => handleImageUpload(e.target.files[0], 'cover')}
                accept="image/*"
                className="hidden"
              />
            </>
          )}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Logo */}
              <div className="relative">
                <img
                  src={api.getImageUrl(clinic.logo)}
                  alt="Logo"
                  className="w-32 h-32 rounded-xl border-4 border-white shadow-md object-cover bg-white"
                />
                {isEditing && (
                  <>
                    <button
                      onClick={() => logoInputRef.current?.click()}
                      className="absolute bottom-2 left-2 bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700 shadow-sm z-20"
                      title="تغيير شعار العيادة"
                    >
                      <Camera size={16} />
                    </button>
                    <input
                      type="file"
                      ref={logoInputRef}
                      onChange={(e) => handleImageUpload(e.target.files[0], 'logo')}
                      accept="image/*"
                      className="hidden"
                    />
                  </>
                )}
              </div>

              {/* Clinic Info Header */}
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start">
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={clinic.name}
                        onChange={(e) => setClinic({ ...clinic, name: e.target.value })}
                        className="text-2xl font-bold text-gray-900 border-b border-gray-300 focus:border-blue-500 outline-none px-1"
                      />
                    ) : (
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">{clinic.name}</h1>
                    )}

                    <div className="flex items-center gap-2 text-gray-600 mb-4">
                      <MapPin size={18} />
                      {isEditing ? (
                        <input
                          type="text"
                          value={clinic.address}
                          onChange={(e) => setClinic({ ...clinic, address: e.target.value })}
                          className="border-b border-gray-300 focus:border-blue-500 outline-none px-1 text-sm w-64"
                        />
                      ) : (
                        <span>{clinic.address}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star fill="currentColor" size={16} />
                        <span className="font-bold text-gray-900">{clinic.rating}</span>
                        <span className="text-gray-500">({clinic.reviewCount} تقييم)</span>
                      </div>
                      <span className="text-green-600 font-medium px-2 py-0.5 bg-green-50 rounded-full">مفتوح الآن</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    {isOwner ? (
                      isEditing ? (
                        <>
                          <button
                            onClick={handleSave}
                            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-lg hover:bg-green-700 transition-colors shadow-sm font-medium"
                          >
                            <Save size={18} />
                            حفظ التغييرات
                          </button>
                          <button
                            onClick={() => setIsEditing(false)}
                            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                          >
                            <X size={18} />
                            إلغاء
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
                        >
                          <Edit size={18} />
                          تعديل الملف
                        </button>
                      )
                    ) : (
                      <div className="flex gap-3 w-full md:w-auto">
                        <button
                          onClick={() => setShowBookingModal(true)}
                          className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-500 text-white px-8 py-2.5 rounded-lg hover:bg-green-600 transition-colors shadow-sm font-medium"
                        >
                          <Calendar size={18} />
                          حجز موعد
                        </button>
                        <ConsultationButton
                          clinicId={clinic.id}
                          clinicName={clinic.name}
                          className="flex-1 md:flex-none py-2.5"
                        />
                        {user?.type === 'petOwner' && (
                          <button
                            onClick={() => toggleFavorite(clinic.id, 'clinic')}
                            className={`p-2.5 rounded-lg border transition-all ${isFavorite(clinic.id)
                              ? 'bg-red-50 border-red-200 text-red-500'
                              : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200'
                              }`}
                            title={isFavorite(clinic.id) ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                          >
                            <Heart size={20} className={isFavorite(clinic.id) ? "fill-current" : ""} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Management Quick Links (Visible only to owner) */}
            {isOwner && (
              <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => navigate('/clinic-home')}
                  className="flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Calendar size={20} />
                  <span className="font-medium">إدارة المواعيد</span>
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="flex items-center justify-center gap-2 p-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
                >
                  <Settings size={20} />
                  <span className="font-medium">الإعدادات</span>
                </button>
              </div>
            )}
          </div>

          {/* Main Content Tabs */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden min-h-[500px]">
            <div className="flex border-b border-gray-200 overflow-x-auto">
              <TabButton id="overview" label="نظرة عامة" icon={FileText} />
              <TabButton id="services" label="الخدمات" icon={CheckCircle} />
              <TabButton id="team" label="الطاقم الطبي" icon={Users} />
              <TabButton id="gallery" label="معرض الصور" icon={Camera} />
              <TabButton id="reviews" label="التقييمات" icon={Star} />
            </div>

            <div className="p-6">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <section>
                      <h3 className="text-xl font-bold text-gray-900 mb-4">عن العيادة</h3>
                      {isEditing ? (
                        <textarea
                          value={clinic.description}
                          onChange={(e) => setClinic({ ...clinic, description: e.target.value })}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-[120px]"
                        />
                      ) : (
                        <p className="text-gray-600 leading-relaxed">{clinic.description}</p>
                      )}
                    </section>

                    <section>
                      <h3 className="text-xl font-bold text-gray-900 mb-4">الموقع</h3>
                      <div className="h-80 w-full overflow-hidden rounded-xl border border-gray-200">
                        <ClinicMap
                          lat={clinic.latitude}
                          lng={clinic.longitude}
                          isEditing={isEditing}
                          onLocationChange={(lat, lng) => setClinic({ ...clinic, latitude: lat, longitude: lng })}
                        />
                      </div>
                      <p className="mt-2 text-sm text-gray-500 flex items-center gap-1">
                        <MapPin size={14} />
                        {clinic.address}
                      </p>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                      <h3 className="font-bold text-gray-900 mb-4">معلومات التواصل</h3>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-gray-600">
                          <Phone size={18} />
                          {isEditing ? (
                            <input
                              value={clinic.phone}
                              onChange={(e) => setClinic({ ...clinic, phone: e.target.value })}
                              className="bg-white border border-gray-300 rounded px-2 py-1 text-sm w-full"
                            />
                          ) : (
                            <span dir="ltr">{clinic.phone}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-gray-600">
                          <Mail size={18} />
                          {isEditing ? (
                            <input
                              value={clinic.email}
                              onChange={(e) => setClinic({ ...clinic, email: e.target.value })}
                              className="bg-white border border-gray-300 rounded px-2 py-1 text-sm w-full"
                            />
                          ) : (
                            <span>{clinic.email}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-gray-600">
                          <Globe size={18} />
                          {isEditing ? (
                            <input
                              value={clinic.website}
                              onChange={(e) => setClinic({ ...clinic, website: e.target.value })}
                              className="bg-white border border-gray-300 rounded px-2 py-1 text-sm w-full"
                            />
                          ) : (
                            <span>{clinic.website}</span>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h4 className="font-medium text-gray-900 mb-3">تواصل اجتماعي</h4>
                        <div className="flex gap-4">
                          <a href="#" className="text-blue-600 hover:text-blue-700"><Facebook size={24} /></a>
                          <a href="#" className="text-pink-600 hover:text-pink-700"><Instagram size={24} /></a>
                          <a href="#" className="text-sky-500 hover:text-sky-600"><Twitter size={24} /></a>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                      <h3 className="font-bold text-gray-900 mb-4">ساعات العمل</h3>
                      <div className="space-y-3">
                        {Object.entries(clinic.workingHours).map(([day, hours]) => (
                          <div key={day} className="flex flex-col gap-2 p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-bold">
                                {{
                                  saturday: 'السبت', sunday: 'الأحد', monday: 'الإثنين',
                                  tuesday: 'الثلاثاء', wednesday: 'الأربعاء', thursday: 'الخميس', friday: 'الجمعة'
                                }[day]}
                              </span>
                              {isEditing ? (
                                <button
                                  onClick={() => setClinic({
                                    ...clinic,
                                    workingHours: {
                                      ...clinic.workingHours,
                                      [day]: { ...hours, closed: !hours.closed }
                                    }
                                  })}
                                  className={`text-xs px-2 py-1 rounded-full ${hours.closed ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}
                                >
                                  {hours.closed ? 'مغلق' : 'مفتوح'}
                                </button>
                              ) : (
                                <span className={`text-xs font-bold ${hours.closed ? 'text-red-500' : 'text-green-500'}`}>
                                  {hours.closed ? 'مغلق' : 'مفتوح'}
                                </span>
                              )}
                            </div>

                            {!hours.closed && (
                              <div className="flex items-center gap-2">
                                {isEditing ? (
                                  <div className="flex items-center gap-2 w-full">
                                    <input
                                      type="time"
                                      value={hours.open}
                                      onChange={(e) => setClinic({
                                        ...clinic,
                                        workingHours: {
                                          ...clinic.workingHours,
                                          [day]: { ...hours, open: e.target.value }
                                        }
                                      })}
                                      className="flex-1 text-xs border border-gray-200 rounded p-1"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                      type="time"
                                      value={hours.close}
                                      onChange={(e) => setClinic({
                                        ...clinic,
                                        workingHours: {
                                          ...clinic.workingHours,
                                          [day]: { ...hours, close: e.target.value }
                                        }
                                      })}
                                      className="flex-1 text-xs border border-gray-200 rounded p-1"
                                    />
                                  </div>
                                ) : (
                                  <span className="text-sm text-gray-600">{hours.open} - {hours.close}</span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {isEditing && (
                        <button className="mt-4 w-full py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                          تعديل الساعات
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Services Tab */}
              {activeTab === 'services' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">قائمة الخدمات</h3>
                    {isEditing && (
                      <button
                        onClick={addService}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <Plus size={16} />
                        إضافة خدمة
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-8">
                    {/* Unique Categories */}
                    {[...new Set((clinic.services || []).map(s => s.category || 'عام'))].map(category => (
                      <div key={category} className="space-y-4">
                        <h4 className="text-lg font-bold text-blue-900 border-r-4 border-blue-600 pr-3 py-1">
                          {category}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {(clinic.services || []).filter(s => (s.category || 'عام') === category).map(service => (
                            <div key={service.id} className="border border-gray-100 rounded-2xl p-6 hover:shadow-lg transition-all bg-white relative group flex flex-col md:flex-row gap-6">
                              {/* Service Image */}
                              <div className="w-full md:w-32 h-32 relative shrink-0">
                                {service.image ? (
                                  <img
                                    src={api.getImageUrl(service.image)}
                                    alt={service.name}
                                    className="w-full h-full object-cover rounded-xl border border-gray-100"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gray-50 rounded-xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
                                    <Camera size={24} className="mb-1" />
                                    <span className="text-[10px]">بدون صورة</span>
                                  </div>
                                )}

                                {isEditing && (
                                  <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 cursor-pointer rounded-xl transition-opacity">
                                    {uploadingServiceId === service.id ? (
                                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                      <>
                                        <Upload size={20} className="text-white" />
                                        <span className="text-white text-[10px] mt-1">تغيير</span>
                                      </>
                                    )}
                                    <input
                                      type="file"
                                      className="hidden"
                                      accept="image/*"
                                      onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) handleServiceImageUpload(service.id, file);
                                      }}
                                    />
                                  </label>
                                )}
                              </div>

                              <div className="flex-1 flex justify-between items-start">
                                <div className="flex-1 space-y-2">
                                  {isEditing ? (
                                    <>
                                      <input
                                        value={service.name || ''}
                                        onChange={(e) => updateService(service.id, 'name', e.target.value)}
                                        className="w-full font-bold text-gray-900 border-b border-gray-200 focus:border-blue-500 outline-none"
                                        placeholder="اسم الخدمة"
                                      />
                                      <input
                                        value={service.category || 'عام'}
                                        onChange={(e) => updateService(service.id, 'category', e.target.value)}
                                        className="w-full text-xs text-blue-600 font-bold border-b border-gray-200 focus:border-blue-500 outline-none"
                                        placeholder="التصنيف (مثلاً: جراحة، تطعيم)"
                                      />
                                      <textarea
                                        value={service.description || ''}
                                        onChange={(e) => updateService(service.id, 'description', e.target.value)}
                                        className="w-full text-gray-500 text-sm border-b border-gray-200 focus:border-blue-500 outline-none resize-none"
                                        placeholder="وصف الخدمة"
                                      />
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="number"
                                          value={service.price || 0}
                                          onChange={(e) => updateService(service.id, 'price', e.target.value)}
                                          className="w-24 text-green-600 font-bold border-b border-gray-200 focus:border-blue-500 outline-none"
                                        />
                                        <span className="text-green-600 font-bold text-sm">₪</span>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <h5 className="font-bold text-gray-900 text-lg">{service.name}</h5>
                                      <p className="text-gray-500 text-sm leading-relaxed">{service.description}</p>
                                      <div className="flex items-center justify-between pt-2">
                                        <span className="text-xl font-black text-blue-600">{service.price} <span className="text-xs">₪</span></span>
                                      </div>
                                    </>
                                  )}
                                </div>

                                {/* Service Image */}
                                <div className="mr-4 flex flex-col items-center gap-2">
                                  <div className="relative group/img w-24 h-24 rounded-xl overflow-hidden bg-gray-100 border border-gray-100">
                                    {service.image ? (
                                      <img
                                        src={api.getImageUrl(service.image)}
                                        alt={service.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <Plus size={32} />
                                      </div>
                                    )}
                                    {isEditing && (
                                      <button
                                        onClick={() => {
                                          const input = document.createElement('input');
                                          input.type = 'file';
                                          input.accept = 'image/*';
                                          input.onchange = (e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                              handleServiceImageUpload(service.id, file);
                                            }
                                          };
                                          input.click();
                                        }}
                                        className="absolute inset-0 bg-black/40 text-white opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center"
                                      >
                                        <Camera size={24} />
                                      </button>
                                    )}
                                  </div>
                                  {!isEditing && !service.image && <div className="w-24"></div>}
                                </div>

                                {isEditing && (
                                  <button
                                    onClick={() => removeService(service.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all mr-2"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Team Tab */}
              {activeTab === 'team' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">فريق العمل</h3>
                    {isEditing && (
                      <button
                        onClick={addTeamMember}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <Plus size={16} />
                        إضافة عضو
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {clinic.team?.map(member => (
                      <div key={member.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                        <div className="flex p-4 gap-4">
                          <div className="relative">
                            <img src={api.getImageUrl(member.image)} alt={member.name} className="w-20 h-20 rounded-full object-cover border-2 border-gray-100" />
                            {isEditing && (
                              <button
                                onClick={() => {
                                  const input = document.createElement('input');
                                  input.type = 'file';
                                  input.accept = 'image/*';
                                  input.onchange = (e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      handleTeamMemberImageUpload(member.id, file);
                                    }
                                  };
                                  input.click();
                                }}
                                className="absolute bottom-0 left-0 bg-blue-600 text-white p-1 rounded-full hover:bg-blue-700 shadow-sm"
                              >
                                <Camera size={10} />
                              </button>
                            )}
                          </div>
                          <div className="flex-1">
                            {isEditing ? (
                              <div className="space-y-1">
                                <input
                                  value={member.name}
                                  onChange={(e) => setClinic({
                                    ...clinic,
                                    team: clinic.team.map(t => t.id === member.id ? { ...t, name: e.target.value } : t)
                                  })}
                                  className="w-full font-bold text-gray-900 text-sm border-b border-gray-200 outline-none focus:border-blue-500"
                                />
                                <input
                                  value={member.role}
                                  onChange={(e) => setClinic({
                                    ...clinic,
                                    team: clinic.team.map(t => t.id === member.id ? { ...t, role: e.target.value } : t)
                                  })}
                                  className="w-full text-blue-600 text-xs border-b border-gray-200 outline-none focus:border-blue-500 mb-1"
                                  placeholder="الدور الوظيفي"
                                />
                              </div>
                            ) : (
                              <>
                                <h4 className="font-bold text-gray-900">{member.name}</h4>
                                <p className="text-blue-600 text-sm font-medium">{member.role}</p>
                              </>
                            )}
                            <p className="text-gray-500 text-xs mt-2 line-clamp-2">{member.bio}</p>
                          </div>
                        </div>
                        {isEditing && (
                          <div className="bg-gray-50 px-4 py-2 border-t border-gray-100 flex justify-end gap-2">
                            <button
                              onClick={() => removeTeamMember(member.id)}
                              className="text-sm text-red-600 hover:underline"
                            >
                              حذف
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Gallery Tab */}
              {activeTab === 'gallery' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">معرض الصور</h3>
                    {isEditing && (
                      <>
                        <button
                          onClick={() => galleryInputRef.current?.click()}
                          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          <Plus size={16} />
                          رفع صور
                        </button>
                        <input
                          type="file"
                          ref={galleryInputRef}
                          onChange={(e) => handleGalleryUpload(e.target.files)}
                          accept="image/*"
                          multiple
                          className="hidden"
                        />
                      </>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {clinic.gallery.map((img, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden aspect-video">
                        <img src={api.getImageUrl(img)} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          {isEditing && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeGalleryImage(img);
                              }}
                              className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-md"
                            >
                              <Trash2 size={20} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'reviews' && (
                <div>
                  <div className="flex items-center gap-4 mb-8 bg-gray-50 p-6 rounded-xl">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-900 mb-1">{clinic.rating}</div>
                      <div className="flex text-yellow-500 justify-center mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={16} fill={i < Math.floor(clinic.rating) ? "currentColor" : "none"} />
                        ))}
                      </div>
                      <div className="text-sm text-gray-500">{clinic.reviewCount} تقييم</div>
                    </div>
                    <div className="h-12 w-px bg-gray-300 mx-4"></div>
                    <div className="flex-1">
                      {/* Rating Bars Placeholder */}
                      <div className="space-y-1">
                        {[5, 4, 3, 2, 1].map(star => (
                          <div key={star} className="flex items-center gap-2 text-sm">
                            <span className="w-3">{star}</span>
                            <Star size={12} className="text-gray-400" />
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-400" style={{ width: `${star === 5 ? 70 : star === 4 ? 20 : 5}%` }}></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {clinic.reviews.map(review => (
                      <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
                              {review.user[0]}
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900">{review.user}</h4>
                              <p className="text-xs text-gray-500">{review.date}</p>
                            </div>
                          </div>
                          <div className="flex text-yellow-500">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showBookingModal && (
        <BookingModal
          clinic={clinic}
          onClose={() => setShowBookingModal(false)}
          onConfirm={(bookingData) => {
            setShowBookingModal(false);
          }}
        />
      )}
    </Layout>
  );
};

export default ClinicProfile;
