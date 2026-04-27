import React, { useState } from 'react';
import {
    Info,
    Activity,
    Stethoscope,
    Camera,
    Save,
    Plus,
    Trash2,
    Shield,
    BrainCircuit,
    Sparkles
} from 'lucide-react';
import { supabase } from '../../utils/supabase';

const PetAIProfileForm = ({ onSubmit, initialData = {} }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData.name || '',
        species: initialData.species || 'dog',
        breed: initialData.breed || '',
        age: initialData.age || '',
        gender: initialData.gender || 'male',
        weight: initialData.weight || '',
        color: initialData.color || '',
        status: initialData.status || 'available',
        image: initialData.image || '',
        behavior: initialData.behavior || {
            activity_level: 'medium',
            is_aggressive: false,
            social_behavior: '',
            training_level: 'none',
            notes: ''
        },
        medical: initialData.medical || {
            symptoms: '',
            disease_name: '',
            diagnosis: '',
            treatment: '',
            notes: ''
        },
        ai_images: initialData.ai_images || []
    });

    const handleChange = (e, section = null) => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;

        if (section) {
            setFormData(prev => ({
                ...prev,
                [section]: {
                    ...prev[section],
                    [name]: val
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: val }));
        }
    };

    const handleFileUpload = async (e, type = 'general') => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
            const filePath = `ai_training/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('pet-images')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('pet-images')
                .getPublicUrl(filePath);

            if (type === 'general') {
                setFormData(prev => ({ ...prev, image: publicUrl }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    ai_images: [...prev.ai_images, { path: publicUrl, type: type, label: '' }]
                }));
            }
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setLoading(false);
        }
    };

    const removeAiImage = (index) => {
        setFormData(prev => ({
            ...prev,
            ai_images: prev.ai_images.filter((_, i) => i !== index)
        }));
    };

    const steps = [
        { id: 1, title: 'البيانات الأساسية', icon: Info },
        { id: 2, title: 'الملف السلوكي', icon: Activity },
        { id: 3, title: 'السجل الصحي للـ AI', icon: Stethoscope },
        { id: 4, title: 'مختبر الصور والبيانات', icon: Camera }
    ];

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100" dir="rtl">
            {/* AI Banner */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white relative">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-md">
                        <BrainCircuit size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">منشئ الملف التعريفي للذكاء الاصطناعي</h2>
                        <p className="text-white/80 text-sm">هذه البيانات هي المصدر الرئيسي لتعلم وتطوير الـ AI الخاص بالحيوان</p>
                    </div>
                </div>
                <Sparkles className="absolute left-6 top-6 text-yellow-300 animate-pulse" size={24} />
            </div>

            {/* Steps Progress */}
            <div className="flex border-b border-gray-100">
                {steps.map((s) => (
                    <button
                        key={s.id}
                        onClick={() => setStep(s.id)}
                        className={`flex-1 flex flex-col items-center py-4 px-2 transition-all gap-2
                            ${step === s.id ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <s.icon size={20} />
                        <span className="text-xs font-bold">{s.title}</span>
                    </button>
                ))}
            </div>

            <div className="p-8">
                {/* Step 1: Basic Info */}
                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">اسم الحيوان *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                    placeholder="مثلاً: بوب، لوزة..."
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">النوع (Species) *</label>
                                <select
                                    name="species"
                                    value={formData.species}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                >
                                    <option value="dog">كلب</option>
                                    <option value="cat">قطة</option>
                                    <option value="bird">طائر</option>
                                    <option value="rabbit">أرنب</option>
                                    <option value="hamster">هامستر</option>
                                    <option value="other">آخر</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">السلالة (Breed)</label>
                                <input
                                    type="text"
                                    name="breed"
                                    value={formData.breed}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="مثلاً: هاسكي، شيرازي..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">العمر</label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder="بالسنوات"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">الجنس</label>
                                <div className="flex gap-4">
                                    {['male', 'female'].map(g => (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => setFormData(p => ({ ...p, gender: g }))}
                                            className={`flex-1 py-3 rounded-xl border font-bold transition-all
                                                ${formData.gender === g ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
                                        >
                                            {g === 'male' ? 'ذكر' : 'أنثى'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">اللون المميز (للتعرف البصري)</label>
                                <input
                                    type="text"
                                    name="color"
                                    value={formData.color}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                    placeholder="أبيض مرقط بأسود، ذهبي..."
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Behavior */}
                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3 mb-6 font-medium text-blue-800 text-sm">
                            <Info size={20} className="shrink-0" />
                            <p>تساعد هذه البيانات الـ AI على فهم مزاج الحيوان وتوقع ردود فعله السلوكية.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">مستوى النشاط</label>
                                <select
                                    name="activity_level"
                                    value={formData.behavior.activity_level}
                                    onChange={(e) => handleChange(e, 'behavior')}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                >
                                    <option value="low">منخفض (هادئ جداً)</option>
                                    <option value="medium">متوسط (طبيعي)</option>
                                    <option value="high">عالي (نشيط جداً)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">مستوى التدريب</label>
                                <select
                                    name="training_level"
                                    value={formData.behavior.training_level}
                                    onChange={(e) => handleChange(e, 'behavior')}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                >
                                    <option value="none">غير مدرب</option>
                                    <option value="basic">أساسيات</option>
                                    <option value="advanced">متقدم / احترافي</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="flex items-center gap-2 cursor-pointer mb-4">
                                    <input
                                        type="checkbox"
                                        name="is_aggressive"
                                        checked={formData.behavior.is_aggressive}
                                        onChange={(e) => handleChange(e, 'behavior')}
                                        className="w-5 h-5 rounded border-gray-300 text-indigo-600"
                                    />
                                    <span className="text-sm font-bold text-gray-700">هل يظهر الحيوان ميولاً عدوانية؟</span>
                                </label>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-2">السلوك الاجتماعي (Social Profile)</label>
                                <textarea
                                    name="social_behavior"
                                    value={formData.behavior.social_behavior}
                                    onChange={(e) => handleChange(e, 'behavior')}
                                    rows="3"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                    placeholder="كيف يتفاعل مع الغرباء، الأطفال، الحيوانات الأخرى؟"
                                ></textarea>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Medical Data */}
                {step === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex gap-3 mb-6 font-medium text-red-800 text-sm">
                            <Shield size={20} className="shrink-0" />
                            <p>أدخل الأعراض أو التشخيصات الحالية لتدريب خوارزميات التنبؤ الصحي.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">اسم المرض / الحالة (إن وجد)</label>
                                <input
                                    type="text"
                                    name="disease_name"
                                    value={formData.medical.disease_name}
                                    onChange={(e) => handleChange(e, 'medical')}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                    placeholder="مثلاً: خمول العضلات، حساسية جلدية..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">الأعراض الظاهرة (للـ AI)</label>
                                <input
                                    type="text"
                                    name="symptoms"
                                    value={formData.medical.symptoms}
                                    onChange={(e) => handleChange(e, 'medical')}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                    placeholder="قيء، فقدان شهية، حكة..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-2">ملاحظات طبية مخصصة للذكاء الاصطناعي</label>
                                <textarea
                                    name="notes"
                                    value={formData.medical.notes}
                                    onChange={(e) => handleChange(e, 'medical')}
                                    rows="4"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none"
                                    placeholder="أي تفاصيل طبية دقيقة تفيد في تحليل الحالة برمجياً..."
                                ></textarea>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 4: AI Visual Data (Images) */}
                {step === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex gap-3 mb-6 font-medium text-amber-800 text-sm">
                            <Camera size={20} className="shrink-0" />
                            <p>أضف صوراً من زوايا مختلفة لزيادة دقة التعرف البصري (Computer Vision).</p>
                        </div>

                        {/* Main Image */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-700 mb-2">الصورة التعريفية الرئيسية</label>
                            <div className="flex items-center gap-6">
                                <div className="w-32 h-32 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative group">
                                    {formData.image ? (
                                        <img src={formData.image} alt="Main" className="w-full h-full object-cover" />
                                    ) : (
                                        <Camera className="text-gray-400" size={32} />
                                    )}
                                    <input
                                        type="file"
                                        onChange={(e) => handleFileUpload(e, 'general')}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    {loading && <div className="absolute inset-0 bg-white/60 flex items-center justify-center"><div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>}
                                </div>
                                <div className="text-sm text-gray-500">
                                    <p>يفضل أن تكون صورة واضحة ومباشرة لوجه الحيوان</p>
                                    <ul className="list-disc mr-4 mt-2">
                                        <li>JPG, PNG</li>
                                        <li>حد أقصى 5MB</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Extra AI Training Images */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-gray-800">صور إضافية للتدريب (AI Data Set)</h3>
                                <div className="relative overflow-hidden inline-block">
                                    <button className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-bold hover:bg-indigo-100 transition-colors">
                                        <Plus size={18} />
                                        <span>أضف عينة صور</span>
                                    </button>
                                    <input
                                        type="file"
                                        onChange={(e) => handleFileUpload(e, 'ai_sample')}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {formData.ai_images.map((img, idx) => (
                                    <div key={idx} className="relative aspect-square rounded-xl bg-gray-50 border border-gray-100 overflow-hidden group">
                                        <img src={img.path} alt={`AI Sample ${idx}`} className="w-full h-full object-cover" />
                                        <button
                                            onClick={() => removeAiImage(idx)}
                                            className="absolute top-2 left-2 p-1.5 bg-red-100 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <div className="absolute bottom-0 inset-x-0 bg-black/50 p-1">
                                            <select
                                                className="w-full bg-transparent text-[10px] text-white outline-none border-none"
                                                value={img.type}
                                                onChange={(e) => {
                                                    const newImgs = [...formData.ai_images];
                                                    newImgs[idx].type = e.target.value;
                                                    setFormData(p => ({ ...p, ai_images: newImgs }));
                                                }}
                                            >
                                                <option value="face" className="text-black">وجه (Face)</option>
                                                <option value="body" className="text-black">جسم كامل (Full Body)</option>
                                                <option value="side" className="text-black">جانبي (Side)</option>
                                                <option value="marks" className="text-black">علامات مميزة (Detail)</option>
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Actions Bar */}
            <div className="bg-gray-50 p-8 border-t border-gray-100 flex items-center justify-between gap-4">
                <div className="flex gap-3">
                    {step > 1 && (
                        <button
                            onClick={() => setStep(step - 1)}
                            className="px-6 py-3 rounded-xl border border-gray-200 font-bold hover:bg-white transition-all"
                        >
                            السابق
                        </button>
                    )}
                    {step < 4 ? (
                        <button
                            onClick={() => setStep(step + 1)}
                            className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all hover:-translate-y-0.5"
                        >
                            التالي
                        </button>
                    ) : (
                        <button
                            onClick={() => onSubmit(formData)}
                            disabled={loading}
                            className={`px-10 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold 
                                shadow-lg shadow-green-100 flex items-center gap-2 transition-all hover:-translate-y-0.5
                                ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-110'}`}
                        >
                            {loading ? 'جاري المعالجة...' : <><Save size={20} /> حفظ الملف والرفع للـ AI</>}
                        </button>
                    )}
                </div>

                <div className="hidden sm:flex items-center gap-2 text-gray-400 text-xs font-medium">
                    <Shield size={14} />
                    <span>تشفير البيانات مفعل (SSL)</span>
                </div>
            </div>
        </div>
    );
};

export default PetAIProfileForm;
