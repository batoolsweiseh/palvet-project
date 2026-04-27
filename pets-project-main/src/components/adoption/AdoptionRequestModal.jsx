import React, { useState } from 'react';
import { X, Send, Loader2, CheckCircle } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';

const AdoptionRequestModal = ({ pet, isOpen, onClose, onSubmit }) => {
    useLockBodyScroll(isOpen);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        reason: '',
        hasOtherPets: false
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Call parent handler
        if (onSubmit) {
            await onSubmit(formData);
        }

        setLoading(false);
        setSuccess(true);

        // Auto close after success
        setTimeout(() => {
            setSuccess(false);
            setFormData({ fullName: '', phone: '', address: '', reason: '', hasOtherPets: false });
            onClose();
        }, 2000);
    };

    if (!isOpen || !pet) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[2000] animate-in fade-in duration-200"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden" dir="rtl">
                {success ? (
                    <div className="p-12 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                            <CheckCircle size={40} className="text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">تم إرسال الطلب بنجاح!</h3>
                        <p className="text-gray-500">سنتواصل معك قريباً لمتابعة إجراءات التبني.</p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="bg-green-600 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">طلب تبني: {pet.name}</h2>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="bg-green-50 p-4 rounded-xl text-sm text-green-800 mb-4">
                                يرجى تعبئة النموذج ببيانات صحيحة لضمان التواصل معك.
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    required
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none"
                                    placeholder="الاسم الثلاثي"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none"
                                        placeholder="059xxxxxxx"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                                    <input
                                        type="text"
                                        name="address"
                                        required
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none"
                                        placeholder="المدينة، الحي"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">لماذا ترغب في التبني؟</label>
                                <textarea
                                    name="reason"
                                    required
                                    value={formData.reason}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none resize-none"
                                    placeholder="أخبرنا قليلاً عن سبب رغبتك في تبني هذا الحيوان..."
                                />
                            </div>

                            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                <input
                                    type="checkbox"
                                    name="hasOtherPets"
                                    checked={formData.hasOtherPets}
                                    onChange={handleChange}
                                    className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                                />
                                <span className="text-gray-700">لدي حيوانات أليفة أخرى في المنزل</span>
                            </label>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg shadow-green-200"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        <span>جاري الإرسال...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send size={20} />
                                        <span>تأكيد طلب التبني</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdoptionRequestModal;
