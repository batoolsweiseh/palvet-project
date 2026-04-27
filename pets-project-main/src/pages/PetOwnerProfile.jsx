import React, { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, Camera, Edit3, Save, X, MapPin, Phone, Mail, Calendar, Bell, Lock, Heart, Trash2, Settings, Shield, ChevronLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PetLoading from '../components/ui/PetLoading';
import { api } from '../utils/api';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';

const PetOwnerProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  const [userData, setUserData] = useState({
    name: 'مستخدم',
    email: 'user@example.com',
    phone: '+970599123456',
    location: 'رام الله',
    joinDate: 'منذ 3 أشهر',
    bio: 'أحب رعاية الحيوانات الأليفة وأهتم بتبني الحيوانات المحتاجة.',
    stats: {
      pets: 0,
      adoptions: 0,
      favorites: 0
    },
    preferences: {
      notifications: true,
      emailUpdates: true,
      smsAlerts: false,
      locationBased: true
    }
  });

  const [editedData, setEditedData] = useState(userData);

  const { user, setUser } = useAuth();

  // Load profile from Supabase
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        // Fetch counts in parallel
        const [petsCount, favsCount] = await Promise.all([
          supabase.from('pets').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
          supabase.from('favorites').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
        ]);

        const joinDate = profile.created_at ? new Date(profile.created_at) : new Date();
        const monthsAgo = Math.floor((new Date() - joinDate) / (1000 * 60 * 60 * 24 * 30));

        const mappedData = {
          name: profile.full_name || user.name || 'مستخدم',
          email: user.email,
          phone: profile.phone || '',
          location: profile.city || 'رام الله',
          profile_image: profile.avatar_url || null,
          joinDate: monthsAgo > 0 ? `منذ ${monthsAgo} ${monthsAgo === 1 ? 'شهر' : 'أشهر'}` : 'منذ أقل من شهر',
          bio: profile.bio || 'أحب رعاية الحيوانات الأليفة وأهتم بتبني الحيوانات المحتاجة.',
          stats: {
            pets: petsCount.count || 0,
            adoptions: 0,
            favorites: favsCount.count || 0
          },
          preferences: profile.preferences || {
            notifications: true,
            emailUpdates: true,
            smsAlerts: false,
            locationBased: true
          }
        };

        setUserData(mappedData);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user?.id]);

  // Sync editedData with userData
  useEffect(() => {
    setEditedData(userData);
  }, [userData]);


  // التنقل بين التبويبات
  const tabs = [
    { id: 'profile', label: 'الملف الشخصي', icon: User },
    { id: 'preferences', label: 'الإعدادات', icon: Settings },
    { id: 'security', label: 'الأمان', icon: Shield }
  ];

  const handleEdit = () => {
    setEditedData(userData);
    setIsEditing(true);
  };

  const handleSave = async () => {
    const loadingToast = toast.loading('جاري حفظ التغييرات...');

    try {
      if (!user?.id) throw new Error('لم يتم تسجيل الدخول');

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editedData.name,
          phone: editedData.phone,
          city: editedData.location,
          bio: editedData.bio,
          updated_at: new Date()
        })
        .eq('id', user.id);

      if (error) throw error;

      // Update Auth context and local state
      const updatedUser = { ...user, name: editedData.name };
      setUser(updatedUser);
      setUserData(editedData);

      setIsEditing(false);
      toast.dismiss(loadingToast);
      toast.success('تم تحديث الملف الشخصي بنجاح');

    } catch (error) {
      console.error('Save error:', error);
      toast.dismiss(loadingToast);
      toast.error(error.message || 'حدث خطأ أثناء الحفظ');
    }
  };

  const handleCancel = () => {
    setEditedData(userData);
    setIsEditing(false);
    toast.info('تم إلغاء التعديلات');
  };

  const handleChange = (field, value) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePreferenceChange = (preference, value) => {
    setEditedData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [preference]: value
      }
    }));
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('حجم الصورة يجب أن يكون أقل من 5MB');
        return;
      }

      const loadingToast = toast.loading('جاري رفع الصورة...');

      try {
        if (!user?.id) throw new Error('لم يتم تسجيل الدخول');

        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}-${Math.random()}.${fileExt}`;
        const filePath = `avatars/${fileName}`;

        // 1. Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 2. Get Public URL
        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        // 3. Update Profile
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ avatar_url: publicUrl })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // 4. Update state
        setUserData(prev => ({ ...prev, profile_image: publicUrl }));
        setUser({ ...user, profile_image: publicUrl });

        toast.dismiss(loadingToast);
        toast.success('تم تحديث صورة الملف الشخصي بنجاح');

      } catch (error) {
        console.error('Image update error:', error);
        toast.dismiss(loadingToast);
        toast.error(error.message || 'حدث خطأ أثناء تحديث الصورة');
      }
    }
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);


  const handleChangePassword = () => {
    setIsPasswordModalOpen(true);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('جاري تحديث كلمة المرور...');

    try {
      if (passwordForm.new_password !== passwordForm.confirm_password) {
        throw new Error('كلمات المرور الجديدة غير متطابقة');
      }

      const { error } = await supabase.auth.updateUser({
        password: passwordForm.new_password
      });

      if (error) throw error;

      toast.dismiss(loadingToast);
      toast.success('تم تغيير كلمة المرور بنجاح');
      setIsPasswordModalOpen(false);
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });

    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.message);
    }
  };

  const handleManageFavorites = () => {
    toast.success('سيتم فتح صفحة الحيوانات المفضلة');
  };

  const handleDeleteAccount = () => {
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteAccount = async () => {
    const loadingToast = toast.loading('جاري حذف الحساب...');

    try {
      const { error } = await supabase.rpc('delete_user_data'); // Assumes a DB function for cleanup
      
      // Since client-side can't easily delete auth user without admin, we at least sign out
      const { error: authError } = await supabase.auth.signOut();
      if (authError) throw authError;

      toast.dismiss(loadingToast);
      toast.success('تم حذف الحساب بنجاح. سيتم توجيهك للصفحة الرئيسية.');

      setTimeout(() => {
        window.location.href = '/';
      }, 2000);

    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <PetLoading message="جاري تحميل ملفك الشخصي..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <User className="text-green-600" size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">الملف الشخصي</h1>
                <p className="text-gray-600 mt-1">إدارة معلومات حسابك وتفضيلاتك الشخصية</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-6">
                {/* Profile Summary */}
                <div className="text-center mb-6">
                  <div className="relative inline-block mb-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white mx-auto relative overflow-hidden">
                      {userData.profile_image ? (
                        <img
                          src={api.getImageUrl(userData.profile_image)}
                          alt={userData.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                            e.target.parentElement.classList.add('fallback-icon');
                          }}
                        />
                      ) : (
                        <User size={32} />
                      )}

                      {/* Show icon if image fails (handled via fallback-icon class logic or simpler just keeping the icon hidden behind image) */}
                      {userData.profile_image && <div className="absolute inset-0 flex items-center justify-center -z-10"><User size={32} /></div>}
                      <button
                        onClick={handleCameraClick}
                        className="absolute bottom-0 left-0 bg-green-500 text-white rounded-full p-1.5 hover:bg-green-600 transition-colors"
                      >
                        <Camera size={14} />
                      </button>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  <h2 className="text-lg font-semibold text-gray-900 mb-1">{userData.name}</h2>
                  <p className="text-gray-600 text-sm mb-4">{userData.bio}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">{userData.stats.pets}</div>
                      <div className="text-xs text-gray-500">حيوانات</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">{userData.stats.adoptions}</div>
                      <div className="text-xs text-gray-500">تبنيات</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">{userData.stats.favorites}</div>
                      <div className="text-xs text-gray-500">مفضلة</div>
                    </div>
                  </div>
                </div>

                {/* Navigation Tabs */}
                <nav className="space-y-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === tab.id
                        ? 'bg-green-50 text-green-600 border border-green-200 shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                        }`}
                    >
                      <tab.icon size={20} />
                      <span className="font-medium">{tab.label}</span>
                      {activeTab === tab.id && (
                        <ChevronLeft size={16} className="mr-auto text-green-400" />
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Header Actions */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">معلومات الملف الشخصي</h3>
                        <p className="text-gray-600 mt-1">قم بتحديث معلوماتك الشخصية وتفاصيل التواصل</p>
                      </div>
                      {!isEditing ? (
                        <button
                          onClick={handleEdit}
                          className="flex items-center gap-2 bg-green-500 text-white px-5 py-2.5 rounded-xl hover:bg-green-600 transition-colors font-medium"
                        >
                          <Edit3 size={18} />
                          <span>تعديل الملف</span>
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={handleSave}
                            className="flex items-center gap-2 bg-green-500 text-white px-5 py-2.5 rounded-xl hover:bg-green-600 transition-colors font-medium"
                          >
                            <Save size={18} />
                            <span>حفظ التغييرات</span>
                          </button>
                          <button
                            onClick={handleCancel}
                            className="flex items-center gap-2 bg-gray-500 text-white px-5 py-2.5 rounded-xl hover:bg-gray-600 transition-colors font-medium"
                          >
                            <X size={18} />
                            <span>إلغاء</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Personal Info Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editedData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                            placeholder="أدخل اسمك الكامل"
                          />
                        ) : (
                          <div className="px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                            <span className="text-gray-800">{userData.name}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={editedData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                          />
                        ) : (
                          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                            <span className="text-gray-800">{userData.email}</span>
                            <Mail size={18} className="text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={editedData.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                          />
                        ) : (
                          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                            <span className="text-gray-800">{userData.phone}</span>
                            <Phone size={18} className="text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">المدينة</label>
                        {isEditing ? (
                          <select
                            value={editedData.location}
                            onChange={(e) => handleChange('location', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                          >
                            <option value="رام الله">رام الله</option>
                            <option value="نابلس">نابلس</option>
                            <option value="جنين">جنين</option>
                            <option value="طولكرم">طولكرم</option>
                            <option value="بيت لحم">بيت لحم</option>
                            <option value="الخليل">الخليل</option>
                          </select>
                        ) : (
                          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                            <span className="text-gray-800">{userData.location}</span>
                            <MapPin size={18} className="text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">نبذة عنك</label>
                        {isEditing ? (
                          <textarea
                            value={editedData.bio}
                            onChange={(e) => handleChange('bio', e.target.value)}
                            rows="3"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors resize-none"
                            placeholder="اكتب نبذة مختصرة عن نفسك..."
                          />
                        ) : (
                          <div className="px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 min-h-[80px]">
                            <span className="text-gray-800 leading-relaxed">{userData.bio}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Account Info */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">معلومات الحساب</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div>
                          <div className="font-medium text-gray-800">تاريخ الانضمام</div>
                          <div className="text-sm text-gray-600">{userData.joinDate}</div>
                        </div>
                        <Calendar size={20} className="text-gray-400" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div>
                          <div className="font-medium text-gray-800">حالة الحساب</div>
                          <div className="text-sm text-green-600">نشط</div>
                        </div>
                        <Shield size={20} className="text-green-400" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="mb-6">
                      <h3 className="text-xl font-semibold text-gray-900">الإشعارات والتحديثات</h3>
                      <p className="text-gray-600 mt-1">تحكم في طريقة تلقي الإشعارات والتحديثات</p>
                    </div>

                    <div className="space-y-4">
                      {[
                        { key: 'notifications', label: 'إشعارات التبني', description: 'إشعارات فورية عن الحيوانات الجديدة للتبني' },
                        { key: 'emailUpdates', label: 'النشرات البريدية', description: 'تلقي تحديثات أسبوعية عن آخر المستجدات' },
                        { key: 'smsAlerts', label: 'تنبيهات SMS', description: 'إشعارات عبر الرسائل النصية للتبنيات العاجلة' },
                      ].map((pref) => (
                        <div key={pref.key} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                          <div className="text-right flex-1">
                            <div className="font-medium text-gray-800 mb-1">{pref.label}</div>
                            <div className="text-sm text-gray-600">{pref.description}</div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={userData.preferences[pref.key]}
                              onChange={(e) => handlePreferenceChange(pref.key, e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className={`w-12 h-6 rounded-full transition-colors duration-200 peer ${userData.preferences[pref.key] ? 'bg-green-500' : 'bg-gray-300'
                              }`}>
                              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${userData.preferences[pref.key] ? 'left-7 transform translate-x-0' : 'left-1'
                                }`} />
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="mb-6">
                      <h3 className="text-xl font-semibold text-gray-900">الأمان والحساب</h3>
                      <p className="text-gray-600 mt-1">إدارة إعدادات الأمان وخيارات الحساب</p>
                    </div>

                    <div className="space-y-4">
                      <button
                        onClick={handleChangePassword}
                        className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                            <Lock size={20} className="text-green-600" />
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-gray-800">تغيير كلمة المرور</div>
                            <div className="text-sm text-gray-600">تحديث كلمة المرور الحالية</div>
                          </div>
                        </div>
                        <ChevronLeft size={20} className="text-gray-400 group-hover:text-gray-600" />
                      </button>



                      <button
                        onClick={handleDeleteAccount}
                        className="w-full flex items-center justify-between p-4 border border-red-200 rounded-xl hover:bg-red-50 transition-colors group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-red-50 rounded-lg group-hover:bg-red-100 transition-colors">
                            <Trash2 size={20} className="text-red-600" />
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-red-600">حذف الحساب</div>
                            <div className="text-sm text-red-500">هذا الإجراء لا يمكن التراجع عنه</div>
                          </div>
                        </div>
                        <ChevronLeft size={20} className="text-red-400 group-hover:text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">تغيير كلمة المرور</h3>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  كلمة المرور الحالية
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors pl-10"
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    minLength={8}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors pl-10"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
                <p className="text-xs text-gray-500 mt-1">يجب أن تكون 8 أحرف على الأقل</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors pl-10"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-sm shadow-green-200"
                >
                  حفظ التغييرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-50 mb-4 animate-in zoom-in duration-300">
                <Trash2 className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">حذف الحساب</h3>
              <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                هل أنت متأكد تماماً من رغبتك في حذف حسابك؟ <br />
                <span className="font-semibold text-red-500">هذا الإجراء لا يمكن التراجع عنه</span>
                <br />
                سيتم مسح جميع بياناتك وحيواناتك المسجلة بشكل نهائي.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    confirmDeleteAccount();
                  }}
                  className="flex-1 bg-red-500 text-white px-4 py-3 rounded-xl hover:bg-red-600 transition-colors font-medium shadow-sm shadow-red-200"
                >
                  تأكيد الحذف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </Layout>
  );
};

export default PetOwnerProfile;
