import React, { useState, useEffect } from 'react';
import { X, Upload, Camera, Save, MapPin, Phone, AlertTriangle, FileText, Loader2, Activity, Search, Users } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';

const EditEmergencyReportModal = ({ isOpen, onClose, report, onSave }) => {
    useLockBodyScroll(isOpen);
    const [loading, setLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    const [formData, setFormData] = useState({
        description: '',
        location: '',
        phone_number: '',
        emergency_type: '',
        image: null
    });

    const emergencyTypes = [
        { value: 'injured', label: 'حيوان مصاب' },
        { value: 'lost', label: 'حيوان مفقود' },
        { value: 'attack', label: 'هجوم حيوان' },
        { value: 'abandoned', label: 'حيوان متروك' },
        { value: 'other', label: 'حالة أخرى' }
    ];

    useEffect(() => {
        if (report && isOpen) {
            setFormData({
                description: report.description || '',
                location: report.location || '',
                phone_number: report.phoneNumber || '',
                emergency_type: report.emergencyType || 'injured',
                image: null
            });
            setPreviewImage(report.image ? `http://localhost${report.image}` : null);
        }
    }, [report, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submissionData = new FormData();
            submissionData.append('id', report.id);
            submissionData.append('description', formData.description);
            submissionData.append('location', formData.location);
            submissionData.append('phone_number', formData.phone_number);
            submissionData.append('emergency_type', formData.emergency_type);
            submissionData.append('_method', 'PUT');

            if (formData.image instanceof File) {
                submissionData.append('image', formData.image);
            }

            await onSave(submissionData);
        } catch (error) {
            console.error('Error updating report:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !report) return null;

    return (
        <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999] animate-in fade-in duration-300"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]" dir="rtl">
                {/* Header */}
                <div className="bg-red-600 p-8 text-white relative flex-shrink-0">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-black mb-1 flex items-center gap-3">
                                <AlertTriangle size={28} />
                                تعديل تفاصيل البلاغ
                            </h2>
                            <p className="text-red-100/80 font-bold text-sm">قم بتحديث معلومات الحالة لضمان دقة الاستجابة</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    {/* Emergency Type Selection */}
                    <div>
                        <label className="block text-sm font-black text-slate-800 mb-4 uppercase tracking-wider">
                            نوع الحالة الطارئة
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                            {emergencyTypes.map(type => (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, emergency_type: type.value }))}
                                    className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${formData.emergency_type === type.value
                                        ? 'border-red-600 bg-red-50 text-red-600 shadow-md'
                                        : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-red-200'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${formData.emergency_type === type.value ? 'bg-red-600 text-white' : 'bg-white text-slate-300 shadow-sm'}`}>
                                        {type.value === 'injured' && <Activity size={18} />}
                                        {type.value === 'attack' && <AlertTriangle size={18} />}
                                        {type.value === 'lost' && <Search size={18} />}
                                        {type.value === 'abandoned' && <Users size={18} />}
                                        {type.value === 'other' && <FileText size={18} />}
                                    </div>
                                    <span className="font-black text-[10px] leading-tight">{type.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Image Update */}
                        <div className="space-y-3">
                            <label className="block text-sm font-black text-slate-800 uppercase tracking-wider">الصورة التوضيحية</label>
                            <div className="relative group cursor-pointer rounded-3xl overflow-hidden bg-slate-50 h-[190px] border-2 border-dashed border-slate-200 hover:border-red-300 transition-all">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                />
                                {previewImage ? (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 gap-2">
                                        <Camera size={40} className="mb-1" />
                                        <span className="text-xs font-black">تغيير الصورة</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-red-600/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 backdrop-blur-[2px]">
                                    <Upload className="text-white" size={32} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Phone */}
                            <div className="space-y-2">
                                <label className="block text-sm font-black text-slate-800 uppercase tracking-wider">رقم التواصل</label>
                                <div className="relative">
                                    <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="tel"
                                        name="phone_number"
                                        value={formData.phone_number}
                                        onChange={handleChange}
                                        required
                                        className="w-full pr-12 pl-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-50 outline-none transition-all font-bold"
                                        placeholder="05x xxxx xxx"
                                    />
                                </div>
                            </div>

                            {/* Location */}
                            <div className="space-y-2">
                                <label className="block text-sm font-black text-slate-800 uppercase tracking-wider">الموقع</label>
                                <div className="relative">
                                    <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                        className="w-full pr-12 pl-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-50 outline-none transition-all font-bold"
                                        placeholder="الحي، الشارع..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="block text-sm font-black text-slate-800 uppercase tracking-wider">وصف تفصيلي للحالة</label>
                        <div className="relative">
                            <FileText className="absolute right-4 top-4 text-slate-300" size={20} />
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                required
                                className="w-full pr-12 pl-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-50 outline-none transition-all font-bold resize-none"
                                placeholder="صف ما تراه، الإصابات، السلوك..."
                            />
                        </div>
                    </div>
                </form>

                {/* Footer Actions */}
                <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4 flex-shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-8 py-4 bg-white text-slate-600 rounded-2xl font-black transition-all hover:bg-slate-100 active:scale-95 border-2 border-slate-100 flex-1"
                    >
                        تجاهل
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-8 py-4 bg-red-600 text-white rounded-2xl font-black transition-all hover:bg-red-700 shadow-lg shadow-red-100 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70 flex-[2]"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={24} className="animate-spin" />
                                <span>جاري حفظ التغييرات...</span>
                            </>
                        ) : (
                            <>
                                <Save size={24} />
                                <span>تحديث البلاغ</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditEmergencyReportModal;
