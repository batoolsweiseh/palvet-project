import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Camera, Save, Loader2 } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { api } from '../../utils/api';
import { supabase } from '../../utils/supabase';

const AddPetModal = ({ isOpen, onClose, onSave, initialData = null, isEditing = false }) => {
    useLockBodyScroll(isOpen);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '',
        species: 'dog',
        breed: '',
        gender: 'male',
        age: 0,
        color: '',
        weight: 0,
        notes: '',
        image: null,
        vaccinated: false,
        healthStatus: 'healthy',
        is_for_adoption: false,
        adoption_status: null,
        last_checkup_date: ''
    });

    const [previewImage, setPreviewImage] = useState(null);
    const [weightUnit, setWeightUnit] = useState('kg');

    useEffect(() => {
        if (initialData && isEditing) {
            setFormData({
                name: initialData.name || '',
                species: initialData.species || 'dog',
                breed: initialData.breed || '',
                gender: initialData.gender || 'male',
                age: initialData.age || 0,
                color: initialData.color || '',
                weight: initialData.weight || 0,
                notes: initialData.notes || '',
                image: null,
                vaccinated: !!initialData.vaccinated,
                healthStatus: initialData.healthStatus || 'healthy',
                is_for_adoption: !!initialData.is_for_adoption,
                adoption_status: initialData.adoption_status || 'available',
                last_checkup_date: (initialData.last_checkup_date === '0000-00-00' ? '' : initialData.last_checkup_date) || '',
                contact_phone: initialData.contact_phone || ''
            });
            setPreviewImage(api.getImageUrl(initialData.image));
            setWeightUnit('kg');
        } else {
            setFormData({
                name: '',
                species: 'dog',
                breed: '',
                gender: 'male',
                age: 0,
                color: '',
                weight: 0,
                notes: '',
                image: null,
                vaccinated: false,
                healthStatus: 'healthy',
                is_for_adoption: false,
                adoption_status: 'available',
                last_checkup_date: '',
                contact_phone: ''
            });
            setPreviewImage(null);
            setWeightUnit('kg');
        }
    }, [initialData, isEditing, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === 'is_for_adoption') {
            setFormData(prev => ({
                ...prev,
                is_for_adoption: checked,
                adoption_status: checked ? 'available' : null
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            }));
        }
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
            let imageUrl = previewImage;
            if (formData.image instanceof File) {
                const file = formData.image;
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
                const filePath = `pets/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('pet-images')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('pet-images')
                    .getPublicUrl(filePath);

                imageUrl = publicUrl;
            }

            const dataToSubmit = {
                ...formData,
                image: imageUrl
            };

            onSave(dataToSubmit);
            setLoading(false);
            onClose();
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('حدث خطأ أثناء رفع الصورة: ' + error.message);
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[1100] animate-in fade-in duration-200"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" dir="rtl">
                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                    <h2 className="text-xl font-bold text-gray-900">
                        {isEditing ? 'تعديل بيانات الحيوان' : 'إضافة حيوان جديد'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="flex justify-center">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className={`w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg ${!previewImage ? 'bg-gray-100 flex items-center justify-center' : ''}`}>
                                {previewImage ? (
                                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <Camera size={40} className="text-gray-400" />
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Upload className="text-white" size={24} />
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">اسم الحيوان</label>
                                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder="مثال: سيمبا" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">النوع</label>
                                <select name="species" value={formData.species} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none">
                                    <option value="dog">كلب</option>
                                    <option value="cat">قطة</option>
                                    <option value="bird">طائر</option>
                                    <option value="other">حيوان آخر</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الفصيلة</label>
                                <input type="text" name="breed" value={formData.breed} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder="مثال: شيرازي" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">العمر</label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <input type="number" min="0" value={Math.floor(formData.age || 0)} onChange={(e) => {
                                            const years = Math.max(0, parseInt(e.target.value) || 0);
                                            const currentMonths = Math.round(((formData.age || 0) % 1) * 12);
                                            setFormData(prev => ({ ...prev, age: years + (currentMonths / 12) }));
                                        }} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder="سنوات" />
                                        <span className="text-xs text-gray-500 mt-1 block mr-1">سنوات</span>
                                    </div>
                                    <div className="flex-1">
                                        <input type="number" min="0" max="11" value={Math.round(((formData.age || 0) % 1) * 12)} onChange={(e) => {
                                            let months = Math.max(0, parseInt(e.target.value) || 0);
                                            if (months > 11) months = 11;
                                            const currentYears = Math.floor(formData.age || 0);
                                            setFormData(prev => ({ ...prev, age: currentYears + (months / 12) }));
                                        }} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder="أشهر" />
                                        <span className="text-xs text-gray-500 mt-1 block mr-1">أشهر</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الوزن</label>
                                <div className="flex gap-2">
                                    <input type="number" min="0" step="0.001" value={weightUnit === 'g' ? (formData.weight * 1000) : formData.weight} onChange={(e) => {
                                        const val = Math.max(0, parseFloat(e.target.value) || 0);
                                        const weightInKg = weightUnit === 'g' ? val / 1000 : val;
                                        setFormData(prev => ({ ...prev, weight: weightInKg }));
                                    }} className="w-full px-4 py-2.5 rounded-l-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder={weightUnit === 'g' ? "0" : "0.0"} />
                                    <select value={weightUnit} onChange={(e) => setWeightUnit(e.target.value)} className="px-2 py-2.5 rounded-r-xl border-y border-r border-gray-200 bg-gray-50 text-gray-600 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none" dir="ltr">
                                        <option value="kg">Kg</option>
                                        <option value="g">Gram</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الجنس</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="gender" value="male" checked={formData.gender === 'male'} onChange={handleChange} className="w-4 h-4 text-green-600" />
                                        <span>ذكر</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="gender" value="female" checked={formData.gender === 'female'} onChange={handleChange} className="w-4 h-4 text-pink-600" />
                                        <span>أنثى</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">اللون</label>
                                <input type="text" name="color" value={formData.color} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" placeholder="مثال: أبيض" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                        <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                            <input type="checkbox" name="vaccinated" checked={formData.vaccinated} onChange={handleChange} className="w-5 h-5 text-green-600 rounded focus:ring-green-500" />
                            <div>
                                <div className="font-medium text-gray-900">حاصل على التطعيمات</div>
                                <div className="text-xs text-gray-500">هل أخذ الحيوان جميع تطعيماته الأساسية؟</div>
                            </div>
                        </label>

                        <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                            <input type="checkbox" name="is_for_adoption" checked={formData.is_for_adoption} onChange={handleChange} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                            <div>
                                <div className="font-medium text-gray-900">متاح للتبني</div>
                                <div className="text-xs text-gray-500">هل هذا الحيوان متاح للتبني؟</div>
                            </div>
                        </label>

                        {formData.is_for_adoption && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                                {!isEditing ? (
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                        <p className="text-sm text-blue-800">✓ تم تعيين حالة التبني تلقائياً إلى <strong>"متاح"</strong></p>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">حالة التبني</label>
                                        <select name="adoption_status" value={formData.adoption_status || 'available'} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none">
                                            <option value="available">متاح</option>
                                            <option value="pending">قيد الانتظار</option>
                                            <option value="adopted">تم التبني</option>
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">رقم للتواصل (مطلوب)</label>
                                    <input type="tel" name="contact_phone" value={formData.contact_phone} onChange={handleChange} required={formData.is_for_adoption} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none" placeholder="05xxxxxxxx" />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ آخر فحص</label>
                            <input type="date" name="last_checkup_date" value={formData.last_checkup_date} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات إضافية</label>
                            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none resize-none" placeholder="أي تفاصيل صحية أو سلوكية مهمة..." />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors">إلغاء</button>
                        <button type="submit" disabled={loading} className="flex-1 px-6 py-3 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                            {loading ? (
                                <><Loader2 size={20} className="animate-spin" /><span>جاري الحفظ...</span></>
                            ) : (
                                <><Save size={20} /><span>{isEditing ? 'حفظ التغييرات' : 'إضافة الحيوان'}</span></>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddPetModal;
