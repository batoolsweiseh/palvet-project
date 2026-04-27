import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, MapPin, Phone, FileText, Send, CheckCircle, Loader2, Users, ArrowLeft, ChevronDown, AlertCircle, Activity, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Layout from '../components/Layout';
import ImageUploadPreview from '../components/emergency/ImageUploadPreview';
import EmergencyContacts from '../components/emergency/EmergencyContacts';
import CommunityEmergencyFeed from '../components/emergency/CommunityEmergencyFeed';
import { useTheme } from '../hooks/useTheme';
import { supabase } from '../utils/supabase';

const EmergencyReport = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const [activeTab, setActiveTab] = useState('report');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [images, setImages] = useState([]);

    const [formData, setFormData] = useState({
        reporterName: '',
        phoneNumber: '',
        location: '',
        emergencyType: '',
        description: ''
    });

    const [errors, setErrors] = useState({});
    const [locationLoading, setLocationLoading] = useState(false);

    const emergencyTypes = [
        { value: 'injured', label: 'حيوان مصاب' },
        { value: 'lost', label: 'حيوان أليف مفقود' },
        { value: 'attack', label: 'هجوم حيوان' },
        { value: 'abandoned', label: 'حيوان متروك' },
        { value: 'other', label: 'أخرى' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const detectLocation = () => {
        setLocationLoading(true);

        if (!navigator.geolocation) {
            toast.error('المتصفح لا يدعم تحديد الموقع');
            setLocationLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const mockAddress = `الموقع: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                setFormData(prev => ({ ...prev, location: mockAddress }));
                toast.success('تم تحديد موقعك بنجاح');
                setLocationLoading(false);
            },
            (error) => {
                toast.error('فشل تحديد الموقع. يرجى إدخاله يدوياً');
                setLocationLoading(false);
            }
        );
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'رقم الهاتف مطلوب';
        } else if (!/^[0-9]{10,11}$/.test(formData.phoneNumber.replace(/[\s-]/g, ''))) {
            newErrors.phoneNumber = 'رقم الهاتف غير صحيح (10-11 رقم)';
        }

        if (!formData.location.trim()) {
            newErrors.location = 'الموقع مطلوب';
        } else if (formData.location.trim().length < 5) {
            newErrors.location = 'الموقع يجب أن يكون 5 أحرف على الأقل';
        }

        if (!formData.emergencyType) {
            newErrors.emergencyType = 'نوع الطارئ مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('يرجى تصحيح الأخطاء في النموذج');
            return;
        }

        setLoading(true);

        try {
            let imageUrl = null;
            if (images.length > 0) {
                const file = images[0];
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
                const filePath = `emergencies/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('pet-images')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('pet-images')
                    .getPublicUrl(filePath);
                
                imageUrl = publicUrl;
            }

            const { data: result, error: supabaseError } = await supabase
                .from('emergency_reports')
                .insert({
                    reporter_name: formData.reporterName || 'غير محدد',
                    phone_number: formData.phoneNumber,
                    location: formData.location,
                    emergency_type: formData.emergencyType,
                    description: formData.description,
                    image_url: imageUrl,
                    user_id: user?.id || null,
                    status: 'pending',
                    created_at: new Date()
                })
                .select()
                .single();

            if (supabaseError) throw supabaseError;

            setSubmitted(true);
            toast.success('تم إرسال البلاغ بنجاح');

        } catch (error) {
            console.error('Error submitting report:', error);
            toast.error('حدث خطأ أثناء إرسال البلاغ. يرجى المحاولة مرة أخرى');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className={`min-h-screen bg-gradient-to-b ${theme.gradientFrom} to-white flex items-center justify-center px-4`} dir="rtl">
                <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-2xl w-full text-center">
                    <div className={`inline-flex items-center justify-center w-20 h-20 ${theme.bgPrimaryLight} rounded-full mb-6`}>
                        <CheckCircle className={theme.textPrimary} size={48} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        تم استلام بلاغك بنجاح
                    </h1>
                    <p className="text-gray-600 mb-6 leading-relaxed">
                        شكراً لك على الإبلاغ عن هذه الحالة الطارئة. سيتم التواصل معك في أقرب وقت ممكن.
                        فريق الاستجابة السريعة سيصل خلال <span className={`font-bold ${theme.textPrimary}`}>15-30 دقيقة</span>.
                    </p>
                    <div className={`${theme.bgPrimaryLight} ${theme.borderPrimaryLight} border rounded-xl p-4 mb-6`}>
                        <p className={`text-sm ${theme.textPrimaryDark}`}>
                            <strong>رقم البلاغ:</strong> #{Math.random().toString(36).substr(2, 9).toUpperCase()}
                        </p>
                        <p className={`text-xs ${theme.textPrimary} mt-2`}>
                            احتفظ بهذا الرقم للمتابعة
                        </p>
                    </div>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => {
                                const token = localStorage.getItem('authToken');
                                navigate(token ? '/home' : '/');
                            }}
                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                        >
                            العودة للرئيسية
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            className={`px-6 py-3 ${theme.btnPrimary} rounded-xl font-bold transition-colors`}
                        >
                            إبلاغ عن حالة أخرى
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50/50" dir="rtl">
                {/* Sticky Info Bar */}
                <div className="sticky top-20 z-[40] bg-amber-50 border-y border-amber-200/50 py-1.5 px-4 shadow-sm animate-in slide-in-from-top duration-300">
                    <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
                        <AlertCircle className="text-amber-600 shrink-0" size={16} />
                        <p className="text-[10px] md:text-xs font-bold text-amber-900 leading-tight text-center">
                            في حالات الطوارئ الشديدة، يرجى الاتصال برقم الطوارئ مباشرة قبل ملء النموذج.
                        </p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-6">

                    <div className="mb-4 text-center scroll-reveal">
                        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-0.5">
                            حالات الطوارئ
                        </h1>
                        <p className="text-gray-400 text-[10px] md:text-xs">أبلغ عن حالة طارئة بسرعة أو ابحث عن عيادة قريبة</p>
                    </div>

                    {/* Quick Call Section - Pastel Hotlines */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-8">
                        {[
                            { name: 'عيادة رويال البيطرية', phone: '1800', available: '24/7', bg: 'bg-red-50/50', text: 'text-red-700', iconColor: 'text-red-600' },
                            { name: 'جمعية الرفق بالحيوان', phone: '022987654', available: '8 ص - 10 م', bg: 'bg-amber-50/50', text: 'text-amber-800', iconColor: 'text-amber-600' },
                            { name: 'الإسعاف البيطري', phone: '0599123456', available: '24/7', bg: 'bg-rose-50/50', text: 'text-rose-800', iconColor: 'text-rose-600' }
                        ].map((hotline, idx) => (
                            <a
                                key={idx}
                                href={`tel:${hotline.phone}`}
                                className={`${hotline.bg} p-4 md:p-5 rounded-3xl border border-white/50 shadow-sm hover:shadow-md transition-all group flex flex-col items-center text-center h-full min-h-[130px] md:min-h-[150px] justify-center relative backdrop-blur-sm`}
                            >
                                <div className={`p-2 rounded-2xl bg-white/80 ${hotline.iconColor} mb-2 group-hover:scale-110 transition-transform shadow-sm`}>
                                    <Phone size={18} />
                                </div>
                                <h3 className="font-medium text-gray-600 text-[10px] md:text-xs mb-1">{hotline.name}</h3>
                                <span className={`text-xl md:text-2xl font-black ${hotline.text} mb-1 tracking-tight`}>{hotline.phone}</span>
                                <span className="text-[9px] text-gray-400 font-medium uppercase">{hotline.available}</span>
                            </a>
                        ))}
                    </div>

                    <div className="flex justify-center mb-6">
                        <div className="inline-flex p-1 bg-gray-100 rounded-2xl border border-gray-200 shadow-inner">
                            <button
                                onClick={() => setActiveTab('report')}
                                className={`px-6 md:px-10 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'report' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                إرسال بلاغ
                            </button>
                            <button
                                onClick={() => setActiveTab('feed')}
                                className={`px-6 md:px-10 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'feed' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                حالات المجتمع
                            </button>
                        </div>
                    </div>

                    {activeTab === 'report' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100">
                                    <div className="bg-red-600 p-8 text-white relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                                        <div className="relative z-10">
                                            <h2 className="text-2xl font-black mb-2 flex items-center gap-3">
                                                <AlertTriangle size={32} />
                                                تفاصيل البلاغ العاجل
                                            </h2>
                                            <p className="text-red-100 font-bold opacity-80">يرجى تقديم أدق المعلومات الممكنة لسرعة الاستجابة</p>
                                        </div>
                                    </div>

                                    <div className="p-8 space-y-8">
                                        <div>
                                            <label className="block text-sm font-black text-slate-800 mb-4 uppercase tracking-wider">
                                                1. نوع الحالة الطارئة <span className="text-red-600">*</span>
                                            </label>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                                {emergencyTypes.map(type => (
                                                    <button
                                                        key={type.value}
                                                        type="button"
                                                        onClick={() => setFormData(prev => ({ ...prev, emergencyType: type.value }))}
                                                        className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 text-center ${formData.emergencyType === type.value
                                                            ? 'border-red-600 bg-red-50 text-red-600 shadow-lg shadow-red-100'
                                                            : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-red-200'
                                                            }`}
                                                    >
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${formData.emergencyType === type.value ? 'bg-red-600 text-white' : 'bg-white text-slate-400 shadow-sm'}`}>
                                                            {type.value === 'injured' && <Activity size={24} />}
                                                            {type.value === 'attack' && <AlertTriangle size={24} />}
                                                            {type.value === 'lost' && <Search size={24} />}
                                                            {type.value === 'abandoned' && <Users size={24} />}
                                                            {type.value === 'other' && <FileText size={24} />}
                                                        </div>
                                                        <span className="font-black text-xs">{type.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                            {errors.emergencyType && (
                                                <p className="text-red-600 text-sm mt-3 font-bold flex items-center gap-2"><AlertTriangle size={14} /> {errors.emergencyType}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-black text-slate-800 mb-2 uppercase tracking-wider">
                                                    الاسم (اختياري)
                                                </label>
                                                <input
                                                    type="text"
                                                    name="reporterName"
                                                    value={formData.reporterName}
                                                    onChange={handleChange}
                                                    placeholder="أدخل اسمك الكامل"
                                                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100 outline-none transition-all font-bold"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-black text-slate-800 mb-2 uppercase tracking-wider">
                                                    رقم التواصل <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Phone className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                                    <input
                                                        type="tel"
                                                        name="phoneNumber"
                                                        value={formData.phoneNumber}
                                                        onChange={handleChange}
                                                        placeholder="05x xxxx xxx"
                                                        className={`w-full pr-14 pl-5 py-4 bg-slate-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.phoneNumber
                                                            ? 'border-red-600 focus:ring-red-100'
                                                            : 'border-slate-100 focus:border-red-600 focus:bg-white focus:ring-red-100'
                                                            }`}
                                                    />
                                                </div>
                                                {errors.phoneNumber && (
                                                    <p className="text-red-600 text-sm mt-2 font-bold">{errors.phoneNumber}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="block text-sm font-black text-slate-800 uppercase tracking-wider">
                                                    الموقع الدقيق <span className="text-red-600">*</span>
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={detectLocation}
                                                    className="text-xs font-black text-red-600 hover:text-red-700 flex items-center gap-1.5 transition-colors"
                                                >
                                                    <MapPin size={14} />
                                                    تحديد موقعي الآن
                                                </button>
                                            </div>
                                            <div className="relative">
                                                <MapPin className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                                <input
                                                    type="text"
                                                    name="location"
                                                    value={formData.location}
                                                    onChange={handleChange}
                                                    placeholder="أدخل اسم الشارع، الحي، أو وصفاً دقيقاً للمكان"
                                                    className={`w-full pr-14 pl-5 py-4 bg-slate-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.location
                                                        ? 'border-red-600 focus:ring-red-100'
                                                        : 'border-slate-100 focus:border-red-600 focus:bg-white focus:ring-red-100'
                                                        }`}
                                                />
                                            </div>
                                            {errors.location && (
                                                <p className="text-red-600 text-sm mt-2 font-bold">{errors.location}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-black text-slate-800 mb-2 uppercase tracking-wider">
                                                وصف الحالة (هام)
                                            </label>
                                            <div className="relative">
                                                <FileText className="absolute right-5 top-5 text-slate-400" size={20} />
                                                <textarea
                                                    name="description"
                                                    value={formData.description}
                                                    onChange={handleChange}
                                                    placeholder="اشرح طبيعة الحالة، عدد الحيوانات، ومدى خطورة الوضع..."
                                                    rows={4}
                                                    className="w-full pr-14 pl-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100 outline-none transition-all font-bold resize-none"
                                                />
                                            </div>
                                        </div>

                                        <ImageUploadPreview images={images} setImages={setImages} maxImages={1} />

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full relative group overflow-hidden bg-red-600 py-5 rounded-[2rem] font-black text-xl text-white shadow-xl shadow-red-200 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:translate-y-0"
                                        >
                                            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20 group-hover:h-2 transition-all"></div>
                                            {loading ? (
                                                <div className="flex items-center justify-center gap-3">
                                                    <Loader2 className="animate-spin" size={24} />
                                                    جاري معالجة البلاغ...
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center gap-3">
                                                    <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                                    إرسال البلاغ فوراً
                                                </div>
                                            )}
                                        </button>

                                        <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                            بإرسال هذا البلاغ، أنت توافق على مشاركة موقعك وبياناتك مع مختصي الطوارئ بالمنصة لضمان سرعة الاستجابة
                                        </p>
                                    </div>
                                </form>
                            </div>

                            <div className="lg:col-span-1">
                                <div className="sticky top-8">
                                    <EmergencyContacts />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <CommunityEmergencyFeed />
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default EmergencyReport;
