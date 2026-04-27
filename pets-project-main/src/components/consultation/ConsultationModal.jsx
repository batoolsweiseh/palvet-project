import React, { useState, useEffect } from 'react';
import { X, Upload, Send, ChevronDown, ChevronUp, PawPrint } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useConsultation } from '../../context/ConsultationContext';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';

const ConsultationModal = ({ isOpen, onClose, clinicId, clinicName }) => {
    useLockBodyScroll(isOpen);
    const { user } = useAuth();
    const { submitConsultation } = useConsultation();
    // Add API import if not available via context or use global
    // Assuming api is available from context or import. Added import above.
    const [pets, setPets] = useState([]);
    const [selectedPetId, setSelectedPetId] = useState('');
    const [isMyPetsOpen, setIsMyPetsOpen] = useState(true);

    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        // Pet Basic Info
        pet_id: null,
        species: '',
        breed: '',
        age: '',
        sex: '',
        weight: '',

        // Problem Description
        symptoms: '',
        onset: '', // When it started
        progression: '', // How it changed

        // Context
        possibleCauses: '',
        treatmentsTried: '',

        // Behavior
        behaviorChanges: '',

        // History
        medicalHistory: '',

        // Media
        image: null,
        imageFile: null
    });

    // Generic animal types
    const animalTypes = [
        { id: 'cat', name: 'قط' },
        { id: 'dog', name: 'كلب' },
        { id: 'bird', name: 'طائر' },
        { id: 'rabbit', name: 'أرنب' },
        { id: 'hamster', name: 'هامستر' },
        { id: 'other', name: 'حيوان آخر' }
    ];

    useEffect(() => {
        if (isOpen) {
            fetchMyPets();
        }
    }, [isOpen]);

    const fetchMyPets = async () => {
        try {
            const response = await api.get('/petOwner/pets.php');
            // API returns {data: [...pets...], meta: {...}}
            // Extract the pets array from response.data, or fallback to response if it's already an array
            const petsData = response.data || response;
            const petsArray = Array.isArray(petsData) ? petsData : (Array.isArray(petsData.data) ? petsData.data : []);
            console.log('📋 Fetched pets:', petsArray);
            setPets(petsArray);
        } catch (error) {
            console.error('Failed to fetch pets:', error);
            setPets([]);
        }
    };

    const handlePetSelect = (petId) => {
        setSelectedPetId(petId);
        if (petId === 'other') {
            // Reset to manual entry
            setFormData(prev => ({
                ...prev,
                pet_id: null,
                species: '', breed: '', age: '', sex: '', weight: '', image: null
            }));
            return;
        }

        const pet = pets.find(p => p.id === petId);
        if (pet) {
            console.log('🐾 Selected pet data:', {
                id: pet.id,
                name: pet.name,
                species: pet.species,
                pet_type: pet.pet_type,
                breed: pet.breed
            });

            setFormData(prev => ({
                ...prev,
                pet_id: pet.id,
                species: pet.pet_type || pet.species || '',
                breed: pet.breed || '',
                age: pet.age || '',
                sex: pet.gender === 'male' ? 'ذكر' : (pet.gender === 'female' ? 'أنثى' : pet.gender) || '',
                weight: pet.weight || '',
                image: pet.image || null
            }));
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Only require symptoms - species is auto-filled if pet is selected
        if (!formData.symptoms) {
            toast.error('يرجى وصف الأعراض');
            return;
        }

        // If no pet selected, require species manually
        if ((selectedPetId === '' || selectedPetId === 'other') && !formData.species) {
            toast.error('يرجى تحديد نوع الحيوان');
            return;
        }

        setLoading(true);

        try {
            let finalImageUrl = formData.image;

            // Upload image if a new file was selected
            if (formData.imageFile) {
                const uploadData = new FormData();
                uploadData.append('image', formData.imageFile);
                uploadData.append('type', 'pets'); // Store in pets folder for now

                const uploadResponse = await api.upload('shared/upload_image.php', uploadData);
                if (uploadResponse.success) {
                    finalImageUrl = uploadResponse.url;
                }
            }


            const { pet_id: _, ...restFormData } = formData;
            const consultationData = {
                clinicId: clinicId || null,
                clinicName: clinicName || 'عام',
                // Set pet_id before spreading formData to ensure it's not overridden
                pet_id: (selectedPetId && selectedPetId !== 'other' && selectedPetId !== '')
                    ? parseInt(selectedPetId)
                    : null,
                ...restFormData,
                image: finalImageUrl
            };

            // DEBUG: Log what we're sending
            console.log('🔍 Sending consultation data:', JSON.stringify({
                selectedPetId,
                pet_id: consultationData.pet_id,
                species: consultationData.species,
                breed: consultationData.breed,
                hasSymptoms: !!consultationData.symptoms
            }, null, 2));

            await submitConsultation(consultationData);
            toast.success('تم إرسال طلب الاستشارة بنجاح');
            onClose();

            // Reset form
            setFormData({
                species: '', breed: '', age: '', sex: '', weight: '',
                symptoms: '', onset: '', progression: '',
                possibleCauses: '', treatmentsTried: '',
                behaviorChanges: '', medicalHistory: '',
                image: null, imageFile: null
            });
            setSelectedPetId('');
            setCurrentStep(1);
        } catch (error) {
            console.error('Error submitting consultation:', error);
            toast.error('حدث خطأ أثناء إرسال الطلب');
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setFormData({ ...formData, image: imageUrl, imageFile: file });
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div
            className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm"
            dir="rtl"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">طلب استشارة طبية شاملة</h2>
                        <p className="text-sm text-gray-500">يرجى تقديم أكبر قدر من التفاصيل لمساعدة الطبيب</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-8">

                    {/* Section 1: Pet Basic Info */}
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-600 border-b pb-2">1. معلومات الحيوان الأساسية</h3>

                        {/* Pet Selector */}
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100 mb-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <PawPrint size={16} className="text-green-600" />
                                اختر الحيوان الخاص بك
                            </label>
                            <select
                                value={selectedPetId}
                                onChange={(e) => handlePetSelect(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white text-gray-800"
                            >
                                <option value="">-- اختر حيوان --</option>
                                {pets.map(pet => (
                                    <option key={pet.id} value={pet.id}>{pet.name} ({pet.pet_type || pet.species})</option>
                                ))}
                                <option value="other">حيوان آخر / غير مضاف</option>
                            </select>
                        </div>

                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${selectedPetId && selectedPetId !== 'other' ? 'opacity-75 pointer-events-none grayscale-[0.5]' : ''}`}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    نوع الحيوان
                                    {(selectedPetId === '' || selectedPetId === 'other') && <span className="text-red-500">*</span>}
                                </label>
                                <select
                                    value={formData.species}
                                    onChange={(e) => handleChange('species', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    required={selectedPetId === '' || selectedPetId === 'other'}
                                >
                                    <option value="">اختر النوع</option>
                                    {animalTypes.map(type => (
                                        <option key={type.id} value={type.name}>{type.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">السلالة (اختياري)</label>
                                <input
                                    type="text"
                                    value={formData.breed}
                                    onChange={(e) => handleChange('breed', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="مثال: شيرازي، جيرمن..."
                                />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">العمر</label>
                                    <input
                                        type="text"
                                        value={formData.age}
                                        onChange={(e) => handleChange('age', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="مثال: 2 سنة"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">الجنس</label>
                                    <select
                                        value={formData.sex}
                                        onChange={(e) => handleChange('sex', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    >
                                        <option value="">اختر</option>
                                        <option value="ذكر">ذكر</option>
                                        <option value="أنثى">أنثى</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">الوزن (كجم)</label>
                                    <input
                                        type="text"
                                        value={formData.weight}
                                        onChange={(e) => handleChange('weight', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="مثال: 5"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 2: Problem Description */}
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-600 border-b pb-2">2. وصف المشكلة</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ما هي الأعراض؟ <span className="text-red-500">*</span></label>
                            <textarea
                                value={formData.symptoms}
                                onChange={(e) => handleChange('symptoms', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                                rows="3"
                                placeholder="اشرح المشكلة بالتفصيل..."
                                required
                            ></textarea>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">متى بدأت المشكلة؟</label>
                                <input
                                    type="text"
                                    value={formData.onset}
                                    onChange={(e) => handleChange('onset', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="مثال: منذ يومين، صباح اليوم..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">كيف تطورت؟</label>
                                <input
                                    type="text"
                                    value={formData.progression}
                                    onChange={(e) => handleChange('progression', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="مثال: تزداد سوءاً، ثابتة..."
                                />
                            </div>
                        </div>
                    </section>

                    {/* Section 3: Context & Triggers */}
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-600 border-b pb-2">3. الأسباب المحتملة والعلاجات</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">أسباب محتملة / تغييرات حديثة</label>
                            <textarea
                                value={formData.possibleCauses}
                                onChange={(e) => handleChange('possibleCauses', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                                rows="2"
                                placeholder="تغيير في الأكل، إصابة، تعرض لمواد كيميائية، تغيير مكان..."
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">علاجات تم تجربتها</label>
                            <textarea
                                value={formData.treatmentsTried}
                                onChange={(e) => handleChange('treatmentsTried', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                                rows="2"
                                placeholder="أدوية، وصفات منزلية، إجراءات..."
                            ></textarea>
                        </div>
                    </section>

                    {/* Section 4: Behavior & History */}
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-600 border-b pb-2">4. السلوك والتاريخ الطبي</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تغيرات في السلوك اليومي</label>
                            <textarea
                                value={formData.behaviorChanges}
                                onChange={(e) => handleChange('behaviorChanges', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                                rows="2"
                                placeholder="الأكل، الشرب، الإخراج، النشاط، المزاج..."
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ طبي سابق</label>
                            <textarea
                                value={formData.medicalHistory}
                                onChange={(e) => handleChange('medicalHistory', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                                rows="2"
                                placeholder="تطعيمات، عمليات سابقة، أمراض مزمنة، حساسية..."
                            ></textarea>
                        </div>
                    </section>

                    {/* Section 5: Media */}
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-600 border-b pb-2">5. المرفقات</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">صورة أو فيديو للأعراض</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-green-400 transition-colors cursor-pointer relative bg-gray-50">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="space-y-1 text-center">
                                    {formData.image ? (
                                        <div className="relative">
                                            <img
                                                src={formData.image.startsWith('blob:') ? formData.image : api.getImageUrl(formData.image)}
                                                alt="Preview"
                                                className="mx-auto h-32 object-contain rounded-md"
                                            />
                                            <p className="text-xs text-green-600 mt-2">تم اختيار الصورة بنجاح</p>
                                        </div>
                                    ) : (
                                        <>
                                            <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                            <div className="flex text-sm text-gray-600 justify-center">
                                                <span className="font-medium text-green-600 hover:text-green-500">حمل صورة</span>
                                            </div>
                                            <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Submit Button */}
                    <div className="pt-4 sticky bottom-0 bg-white border-t border-gray-100 pb-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed font-bold text-lg shadow-lg hover:shadow-xl"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>جاري الإرسال...</span>
                                </>
                            ) : (
                                <>
                                    <Send size={20} />
                                    <span>إرسال طلب الاستشارة</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ConsultationModal;
