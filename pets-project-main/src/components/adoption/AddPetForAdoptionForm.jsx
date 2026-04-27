import React, { useState } from 'react';
import { Upload, X, Camera, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useTheme } from '../../hooks/useTheme';

const AddPetForAdoptionForm = ({ onSubmit, onCancel }) => {
    const theme = useTheme();
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        species: '',
        breed: '',
        age: '',
        gender: '',
        location: '',
        weight: '',
        color: '',
        healthStatus: '',
        vaccinated: false,
        description: '',
        specialConditions: ''
    });

    const [errors, setErrors] = useState({});

    // Handle input changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Handle image upload
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                toast.error('يرجى اختيار ملف صورة صالح');
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
                return;
            }

            setImageFile(file);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);

            // Clear error
            if (errors.image) {
                setErrors(prev => ({ ...prev, image: '' }));
            }
        }
    };

    // Remove image
    const handleRemoveImage = () => {
        setImagePreview(null);
        setImageFile(null);
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'اسم الحيوان مطلوب';
        if (!formData.species) newErrors.species = 'نوع الحيوان مطلوب';
        if (!formData.breed.trim()) newErrors.breed = 'السلالة مطلوبة';
        if (!formData.age || formData.age < 0) newErrors.age = 'العمر مطلوب ويجب أن يكون رقماً موجباً';
        if (!formData.gender) newErrors.gender = 'الجنس مطلوب';
        if (!formData.location) newErrors.location = 'الموقع مطلوب';
        if (!formData.healthStatus) newErrors.healthStatus = 'الحالة الصحية مطلوبة';
        if (!formData.description.trim()) newErrors.description = 'الوصف مطلوب';
        if (!imageFile) newErrors.image = 'صورة الحيوان مطلوبة';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('يرجى تعبئة جميع الحقول المطلوبة');
            return;
        }

        setIsSubmitting(true);

        try {
            // Prepare form data with image
            const submitData = {
                ...formData,
                image: imagePreview, // In real app, upload to server and get URL
                imageFile: imageFile
            };

            // Call parent submit handler
            if (onSubmit) {
                await onSubmit(submitData);
            }

            toast.success('تم إضافة الحيوان للتبني بنجاح!');

            // Reset form
            setFormData({
                name: '',
                species: '',
                breed: '',
                age: '',
                gender: '',
                location: '',
                weight: '',
                color: '',
                healthStatus: '',
                vaccinated: false,
                description: '',
                specialConditions: ''
            });
            setImagePreview(null);
            setImageFile(null);
            setErrors({});

        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error('حدث خطأ أثناء إضافة الحيوان');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8" dir="rtl">
            {/* Header */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <span className={`w-2 h-8 ${theme.bgPrimary} rounded-full`}></span>
                    أضف حيوانك للتبني
                </h2>
                <p className="text-gray-500">
                    املأ المعلومات التالية لإضافة حيوانك الأليف إلى قائمة الحيوانات المتاحة للتبني
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Image Upload Section */}
                <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        صورة الحيوان <span className="text-red-500">*</span>
                    </label>

                    {!imagePreview ? (
                        <div className="relative">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                                id="pet-image-upload"
                            />
                            <label
                                htmlFor="pet-image-upload"
                                className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${errors.image
                                        ? 'border-red-300 bg-red-50 hover:bg-red-100'
                                        : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-green-400'
                                    }`}
                            >
                                <Camera size={48} className={errors.image ? 'text-red-400 mb-3' : 'text-gray-400 mb-3'} />
                                <p className={`text-sm font-medium ${errors.image ? 'text-red-600' : 'text-gray-600'}`}>
                                    انقر لاختيار صورة
                                </p>
                                <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG (حتى 5 ميجابايت)</p>
                            </label>
                            {errors.image && (
                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                    <AlertCircle size={14} />
                                    {errors.image}
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="relative rounded-2xl overflow-hidden border-2 border-green-200 bg-green-50">
                            <img
                                src={imagePreview}
                                alt="Pet preview"
                                className="w-full h-64 object-cover"
                            />
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="absolute top-3 left-3 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg"
                            >
                                <X size={20} />
                            </button>
                            <div className="absolute bottom-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                <CheckCircle2 size={14} />
                                تم الرفع
                            </div>
                        </div>
                    )}
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Name */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2">
                            اسم الحيوان <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                            placeholder="مثال: بندق"
                        />
                        {errors.name && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.name}
                            </p>
                        )}
                    </div>

                    {/* Species */}
                    <div>
                        <label htmlFor="species" className="block text-sm font-bold text-gray-700 mb-2">
                            نوع الحيوان <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="species"
                            name="species"
                            value={formData.species}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.species ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                        >
                            <option value="">اختر النوع</option>
                            <option value="dog">كلب</option>
                            <option value="cat">قطة</option>
                            <option value="bird">طائر</option>
                            <option value="rabbit">أرنب</option>
                            <option value="other">أخرى</option>
                        </select>
                        {errors.species && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.species}
                            </p>
                        )}
                    </div>

                    {/* Breed */}
                    <div>
                        <label htmlFor="breed" className="block text-sm font-bold text-gray-700 mb-2">
                            السلالة / الفصيلة <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="breed"
                            name="breed"
                            value={formData.breed}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.breed ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                            placeholder="مثال: جولدن ريتريفر"
                        />
                        {errors.breed && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.breed}
                            </p>
                        )}
                    </div>

                    {/* Age */}
                    <div>
                        <label htmlFor="age" className="block text-sm font-bold text-gray-700 mb-2">
                            العمر (بالسنوات) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            id="age"
                            name="age"
                            value={formData.age}
                            onChange={handleChange}
                            min="0"
                            step="0.5"
                            className={`w-full px-4 py-3 rounded-xl border ${errors.age ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                            placeholder="مثال: 2"
                        />
                        {errors.age && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.age}
                            </p>
                        )}
                    </div>

                    {/* Gender */}
                    <div>
                        <label htmlFor="gender" className="block text-sm font-bold text-gray-700 mb-2">
                            الجنس <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="gender"
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.gender ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                        >
                            <option value="">اختر الجنس</option>
                            <option value="male">ذكر</option>
                            <option value="female">أنثى</option>
                        </select>
                        {errors.gender && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.gender}
                            </p>
                        )}
                    </div>

                    {/* Location */}
                    <div>
                        <label htmlFor="location" className="block text-sm font-bold text-gray-700 mb-2">
                            الموقع <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.location ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                        >
                            <option value="">اختر المدينة</option>
                            <option value="ramallah">رام الله</option>
                            <option value="nablus">نابلس</option>
                            <option value="hebron">الخليل</option>
                            <option value="jenin">جنين</option>
                            <option value="bethlehem">بيت لحم</option>
                            <option value="tulkarm">طولكرم</option>
                            <option value="qalqilya">قلقيلية</option>
                        </select>
                        {errors.location && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {errors.location}
                            </p>
                        )}
                    </div>

                    {/* Weight */}
                    <div>
                        <label htmlFor="weight" className="block text-sm font-bold text-gray-700 mb-2">
                            الوزن (كجم)
                        </label>
                        <input
                            type="number"
                            id="weight"
                            name="weight"
                            value={formData.weight}
                            onChange={handleChange}
                            min="0"
                            step="0.1"
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                            placeholder="مثال: 25"
                        />
                    </div>

                    {/* Color */}
                    <div>
                        <label htmlFor="color" className="block text-sm font-bold text-gray-700 mb-2">
                            اللون
                        </label>
                        <input
                            type="text"
                            id="color"
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                            placeholder="مثال: ذهبي"
                        />
                    </div>

                </div>

                {/* Health Status */}
                <div>
                    <label htmlFor="healthStatus" className="block text-sm font-bold text-gray-700 mb-2">
                        الحالة الصحية <span className="text-red-500">*</span>
                    </label>
                    <select
                        id="healthStatus"
                        name="healthStatus"
                        value={formData.healthStatus}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border ${errors.healthStatus ? 'border-red-300 bg-red-50' : 'border-gray-300'
                            } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all`}
                    >
                        <option value="">اختر الحالة الصحية</option>
                        <option value="ممتازة">ممتازة</option>
                        <option value="جيدة">جيدة</option>
                        <option value="متوسطة">متوسطة</option>
                        <option value="يحتاج رعاية">يحتاج رعاية طبية</option>
                    </select>
                    {errors.healthStatus && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle size={12} />
                            {errors.healthStatus}
                        </p>
                    )}
                </div>

                {/* Vaccinated Checkbox */}
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <input
                        type="checkbox"
                        id="vaccinated"
                        name="vaccinated"
                        checked={formData.vaccinated}
                        onChange={handleChange}
                        className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <label htmlFor="vaccinated" className="text-sm font-medium text-gray-700 cursor-pointer">
                        الحيوان مطعّم
                    </label>
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-bold text-gray-700 mb-2">
                        وصف الحيوان <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                        className={`w-full px-4 py-3 rounded-xl border ${errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300'
                            } focus:outline-none focus:ring-2 focus:ring-green-500 transition-all resize-none`}
                        placeholder="اكتب وصفاً تفصيلياً عن الحيوان، شخصيته، عاداته، وما يميزه..."
                    ></textarea>
                    {errors.description && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle size={12} />
                            {errors.description}
                        </p>
                    )}
                </div>

                {/* Special Conditions */}
                <div>
                    <label htmlFor="specialConditions" className="block text-sm font-bold text-gray-700 mb-2">
                        شروط أو ملاحظات خاصة للتبني
                    </label>
                    <textarea
                        id="specialConditions"
                        name="specialConditions"
                        value={formData.specialConditions}
                        onChange={handleChange}
                        rows="3"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all resize-none"
                        placeholder="مثال: يحتاج إلى حديقة كبيرة، لا يناسب المنازل التي بها أطفال صغار، يحتاج إلى رعاية خاصة..."
                    ></textarea>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`flex-1 ${theme.bgPrimary} text-white px-6 py-4 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                    >
                        {isSubmitting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                جاري الإضافة...
                            </>
                        ) : (
                            <>
                                <Upload size={20} />
                                إضافة للتبني
                            </>
                        )}
                    </button>

                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSubmitting}
                            className="px-6 py-4 rounded-xl font-bold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            إلغاء
                        </button>
                    )}
                </div>

            </form>
        </div>
    );
};

export default AddPetForAdoptionForm;
