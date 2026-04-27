import React, { useState } from 'react';
import { X, Calendar, Activity, Weight, Heart, FileText } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import MedicalRecordModal from '../medical/MedicalRecordModal';

const PetDetailsModal = ({ pet, isOpen, onClose, onEdit }) => {
    useLockBodyScroll(isOpen);
    const [showMedicalRecord, setShowMedicalRecord] = useState(false);

    if (!isOpen || !pet) return null;

    return (
        <>
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[1100] animate-in fade-in duration-200"
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
            >
                <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" dir="rtl">
                    <div className="relative h-64">
                        <img
                            src={pet.image || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'}
                            alt={pet.name}
                            className="w-full h-full object-cover"
                        />
                        <button
                            onClick={onClose}
                            className="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors text-gray-800"
                        >
                            <X size={20} />
                        </button>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                            <h2 className="text-3xl font-bold text-white mb-1">{pet.name}</h2>
                            <p className="text-white/90 text-lg">{pet.breed} • {pet.species === 'dog' ? 'كلب' : pet.species === 'cat' ? 'قطة' : pet.species}</p>
                        </div>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-green-50 p-4 rounded-2xl text-center">
                                <div className="text-green-600 mb-1 flex justify-center"><Calendar size={24} /></div>
                                <div className="text-sm text-gray-500">العمر</div>
                                <div className="font-bold text-gray-900">
                                    {(() => {
                                        const years = Math.floor(pet.age);
                                        const months = Math.round((pet.age % 1) * 12);

                                        if (years > 0) {
                                            return `${years} ${years === 1 ? 'سنة' : 'سنوات'}`;
                                        } else if (months > 0) {
                                            return `${months} ${months === 1 ? 'شهر' : 'أشهر'}`;
                                        } else {
                                            return 'أقل من شهر';
                                        }
                                    })()}
                                </div>
                            </div>
                            <div className="bg-pink-50 p-4 rounded-2xl text-center">
                                <div className="text-pink-600 mb-1 flex justify-center"><Heart size={24} /></div>
                                <div className="text-sm text-gray-500">الجنس</div>
                                <div className="font-bold text-gray-900">{pet.gender === 'male' ? 'ذكر' : 'أنثى'}</div>
                            </div>
                            <div className="bg-green-50 p-4 rounded-2xl text-center">
                                <div className="text-green-600 mb-1 flex justify-center"><Weight size={24} /></div>
                                <div className="text-sm text-gray-500">الوزن</div>
                                <div className="font-bold text-gray-900">
                                    {pet.weight > 0 ? `${pet.weight} كجم` : '--'}
                                </div>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-2xl text-center">
                                <div className="text-purple-600 mb-1 flex justify-center"><Activity size={24} /></div>
                                <div className="text-sm text-gray-500">الحالة</div>
                                <div className="font-bold text-gray-900">{pet.healthStatusText || 'جيدة'}</div>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3">معلومات إضافية</h3>
                                <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
                                    <div className="flex justify-between border-b border-gray-200 pb-3">
                                        <span className="text-gray-500">اللون</span>
                                        <span className="font-medium text-gray-900">{pet.color || 'غير محدد'}</span>
                                    </div>
                                    <div className="flex justify-between border-b border-gray-200 pb-3">
                                        <span className="text-gray-500">التطعيمات</span>
                                        <span className={`font-medium ${pet.vaccinated ? 'text-green-600' : 'text-red-600'}`}>
                                            {pet.vaccinated ? 'مكتملة' : 'غير مكتملة'}
                                        </span>
                                    </div>
                                    {pet.contact_phone && (
                                        <div className="flex justify-between border-b border-gray-200 pb-3">
                                            <span className="text-gray-500">رقم التواصل</span>
                                            <span className="font-medium text-gray-900" dir="ltr">{pet.contact_phone}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">تاريخ الإضافة</span>
                                        <span className="font-medium text-gray-900">{pet.addedDate || new Date().toLocaleDateString('ar-EG')}</span>
                                    </div>
                                </div>
                            </div>

                            {pet.notes && (
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">ملاحظات</h3>
                                    <div className="bg-yellow-50 rounded-2xl p-5 text-gray-700 leading-relaxed">
                                        {pet.notes}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => setShowMedicalRecord(true)}
                                className="flex-1 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                            >
                                <FileText size={20} />
                                السجل الطبي
                            </button>
                            {onEdit && (
                                <button
                                    onClick={() => { onClose(); onEdit(pet); }}
                                    className="flex-1 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-colors font-medium"
                                >
                                    تعديل البيانات
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                            >
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Medical Record Modal */}
            <MedicalRecordModal
                isOpen={showMedicalRecord}
                onClose={() => setShowMedicalRecord(false)}
                pet={pet}
            />
        </>
    );
};

export default PetDetailsModal;
