import React, { useState } from 'react';
import { User, Calendar, MessageSquare, ChevronDown, ChevronUp, Send, Activity, FileText, AlertCircle, Clock, Trash2, PawPrint } from 'lucide-react';
import { useConsultation } from '../../context/ConsultationContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

import { api } from '../../utils/api';

const ConsultationCard = ({ consultation, clinicId }) => {
    const { user } = useAuth();
    const [isExpanded, setIsExpanded] = useState(false);
    const [replyText, setReplyText] = useState('');
    const { replyToConsultation, deleteConsultation } = useConsultation();

    const handleDelete = async (e) => {
        e.stopPropagation();
        if (!window.confirm('هل أنت متأكد من حذف هذه الاستشارة؟')) return;

        try {
            await deleteConsultation(consultation.id);
            toast.success('تم حذف الاستشارة');
        } catch (error) {
            toast.error('حدث خطأ أثناء الحذف');
        }
    };

    const handleReply = async (e) => {
        e.preventDefault();
        console.log('[ConsultationCard] Sending reply with ClinicID:', clinicId);
        if (!replyText.trim()) return;

        try {
            if (user?.type === 'clinic' && !clinicId) {
                console.warn('[ConsultationCard] clinicId is missing for clinic user');
            }
            await replyToConsultation(consultation.id, replyText, clinicId);
            setReplyText('');
            toast.success('تم إرسال الرد بنجاح');
        } catch (error) {
            toast.error('حدث خطأ أثناء إرسال الرد');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric'
        }).format(date);
    };

    const InfoSection = ({ title, icon: Icon, children, className = "" }) => (
        <div className={`bg-white p-4 rounded-lg border border-gray-100 ${className}`}>
            <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2 border-b border-gray-50 pb-2">
                <Icon size={16} className="text-green-500" />
                {title}
            </h4>
            <div className="text-sm text-gray-600 space-y-2">
                {children}
            </div>
        </div>
    );

    const InfoRow = ({ label, value }) => {
        if (!value) return null;
        return (
            <div className="flex items-start gap-2">
                <span className="font-medium text-gray-700 min-w-[80px]">{label}:</span>
                <span className="text-gray-600">{value}</span>
            </div>
        );
    };

    return (
        <div className={`bg-white border rounded-xl overflow-hidden transition-all duration-200 ${isExpanded ? 'shadow-lg ring-1 ring-green-100' : 'border-gray-200 hover:border-green-300'}`}>
            {/* Header Summary */}
            <div
                className="p-4 cursor-pointer flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-lg overflow-hidden border border-green-200">
                        {consultation.pet_image ? (
                            <img src={api.getImageUrl(consultation.pet_image)} alt={consultation.pet_name} className="w-full h-full object-cover" />
                        ) : (
                            consultation.species === 'قط' || consultation.species === 'Cat' ? '🐱' : (consultation.species === 'كلب' || consultation.species === 'Dog') ? '🐶' : <PawPrint size={24} />
                        )}
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                            {consultation.pet_name ? (
                                <>
                                    <span>{consultation.pet_name}</span>
                                    <span className="text-sm font-normal text-gray-500">({consultation.species})</span>
                                </>
                            ) : (
                                consultation.species
                            )}

                            {consultation.breed && !consultation.pet_name && <span className="text-sm font-normal text-gray-500">({consultation.breed})</span>}

                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full hidden sm:inline-block">
                                {consultation.user_name || consultation.userName}
                            </span>
                        </h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                            <Clock size={12} />
                            {formatDate(consultation.created_at || consultation.timestamp)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${consultation.status === 'replied'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                        }`}>
                        {consultation.status === 'replied' ? 'تم الرد' : 'بانتظار الرد'}
                    </span>

                    {/* Delete Action - Only for pending or own consultations */}
                    {user?.type === 'petowner' && (
                        <button
                            onClick={handleDelete}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                            title="حذف الاستشارة"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}

                    {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                </div>
            </div>

            {/* Expanded Details */}
            {isExpanded && (
                <div className="px-4 pb-6 pt-2 bg-gray-50/50 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

                        {/* 1. Pet Info */}
                        <InfoSection title="معلومات الحيوان" icon={User}>
                            <InfoRow label="النوع" value={consultation.species} />
                            <InfoRow label="السلالة" value={consultation.breed} />
                            <InfoRow label="العمر" value={consultation.age} />
                            <InfoRow label="الجنس" value={consultation.sex} />
                            <InfoRow label="الوزن" value={consultation.weight ? `${consultation.weight} كجم` : null} />
                        </InfoSection>

                        {/* 2. Problem Description */}
                        <InfoSection title="وصف المشكلة" icon={AlertCircle}>
                            <div className="mb-2">
                                <span className="font-medium text-gray-700 block mb-1">الأعراض:</span>
                                <p className="bg-red-50 p-2 rounded text-gray-700 border border-red-100">{consultation.symptoms}</p>
                            </div>
                            <InfoRow label="بداية المشكلة" value={consultation.onset} />
                            <InfoRow label="تطور الحالة" value={consultation.progression} />
                        </InfoSection>

                        {/* 3. Context & History */}
                        <InfoSection title="السياق والتاريخ الطبي" icon={FileText}>
                            <InfoRow label="أسباب محتملة" value={consultation.possible_causes || consultation.possibleCauses} />
                            <InfoRow label="علاجات سابقة" value={consultation.treatments_tried || consultation.treatmentsTried} />
                            <InfoRow label="تاريخ طبي" value={consultation.medical_history || consultation.medicalHistory} />
                        </InfoSection>

                        {/* 4. Behavior */}
                        <InfoSection title="السلوك والمرفقات" icon={Activity}>
                            <InfoRow label="تغيرات سلوكية" value={consultation.behavior_changes || consultation.behaviorChanges} />
                            {consultation.image && (
                                <div className="mt-3">
                                    <span className="font-medium text-gray-700 block mb-2">صورة مرفقة:</span>
                                    <img
                                        src={api.getImageUrl(consultation.image)}
                                        alt="Pet Issue"
                                        className="w-full h-32 object-cover rounded-lg border border-gray-200 hover:opacity-90 cursor-pointer"
                                        onClick={() => window.open(api.getImageUrl(consultation.image), '_blank')}
                                    />
                                </div>
                            )}
                        </InfoSection>
                    </div>

                    {/* Pet Details Section - Only for Clinics with linked pets */}
                    {user?.type === 'clinic' && consultation.pet_id && (
                        <div className="mt-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-5 border border-green-200">
                            <h4 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2 border-b border-green-200 pb-2">
                                <PawPrint size={18} className="text-green-600" />
                                معلومات الحيوان المسجل
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Pet Photo and Basic Info */}
                                <div className="bg-white p-4 rounded-lg border border-gray-100">
                                    <div className="flex items-start gap-4">
                                        {consultation.pet_image && (
                                            <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-green-200 flex-shrink-0">
                                                <img
                                                    src={api.getImageUrl(consultation.pet_image)}
                                                    alt={consultation.pet_name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <h5 className="font-bold text-lg text-gray-900">{consultation.pet_name}</h5>
                                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs mt-2">
                                                {consultation.pet_species && (
                                                    <div>
                                                        <span className="text-gray-500">النوع:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_species}</span>
                                                    </div>
                                                )}
                                                {consultation.pet_breed && (
                                                    <div>
                                                        <span className="text-gray-500">السلالة:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_breed}</span>
                                                    </div>
                                                )}
                                                {consultation.pet_age && (
                                                    <div>
                                                        <span className="text-gray-500">العمر:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_age} سنة</span>
                                                    </div>
                                                )}
                                                {consultation.pet_gender && (
                                                    <div>
                                                        <span className="text-gray-500">الجنس:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                                                    </div>
                                                )}
                                                {consultation.pet_weight && (
                                                    <div>
                                                        <span className="text-gray-500">الوزن:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_weight} كجم</span>
                                                    </div>
                                                )}
                                                {consultation.pet_color && (
                                                    <div>
                                                        <span className="text-gray-500">اللون:</span>
                                                        <span className="text-gray-700 font-medium mr-1">{consultation.pet_color}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Health Badges */}
                                            <div className="flex gap-2 mt-3 flex-wrap">
                                                {consultation.pet_vaccinated !== undefined && (
                                                    <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${consultation.pet_vaccinated ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                        }`}>
                                                        {consultation.pet_vaccinated ? '✓ محصن' : '✗ غير محصن'}
                                                    </span>
                                                )}
                                                {consultation.pet_health_status && (
                                                    <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-blue-100 text-blue-700">
                                                        {consultation.pet_health_status}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Medical History Summary */}
                                <div className="bg-white p-4 rounded-lg border border-gray-100">
                                    <h6 className="font-bold text-sm text-gray-800 mb-2 flex items-center gap-1">
                                        <FileText size={14} className="text-blue-500" />
                                        السجل الطبي ({consultation.medical_records?.length || 0} زيارات)
                                    </h6>
                                    {consultation.medical_records && consultation.medical_records.length > 0 ? (
                                        <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
                                            {consultation.medical_records.map((record, idx) => (
                                                <div key={record.id} className="text-xs bg-gray-50 p-2 rounded border border-gray-100">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="font-medium text-gray-700">{record.reason_for_visit}</span>
                                                        <span className="text-[10px] text-gray-400">{new Date(record.visit_date).toLocaleDateString('ar-EG')}</span>
                                                    </div>
                                                    {record.diagnosis && (
                                                        <p className="text-gray-600 text-[10px] leading-relaxed">
                                                            <span className="font-medium">التشخيص:</span> {record.diagnosis}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic text-center py-4">لا توجد سجلات طبية سابقة</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Replies Section */}
                    <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4">
                        <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <MessageSquare size={16} className="text-green-500" />
                            المحادثة والردود
                        </h4>

                        {consultation.replies && consultation.replies.length > 0 ? (
                            <div className="space-y-4 mb-6">
                                {consultation.replies.map(reply => (
                                    <div key={reply.id} className="bg-green-50 p-4 rounded-xl border border-green-100 mr-8 relative">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm font-bold text-green-800">{reply.clinic_name || reply.clinicName || reply.sender}</span>
                                            <span className="text-xs text-green-400" dir="ltr">{formatDate(reply.created_at || reply.createdAt)}</span>
                                        </div>
                                        <p className="text-gray-700 leading-relaxed">{reply.reply_text || reply.text}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6 text-gray-400 bg-gray-50 rounded-lg mb-4 border border-dashed border-gray-200">
                                لا توجد ردود حتى الآن
                            </div>
                        )}

                        {/* Reply Form - Only for Clinics */}
                        {user?.type === 'clinic' && (
                            <form onSubmit={handleReply} className="mt-4 pt-4 border-t border-gray-100">
                                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                                    إضافة رد طبي جديد:
                                </label>
                                <div className="flex gap-3 items-start">
                                    <div className="flex-1">
                                        <textarea
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            placeholder="اكتب التشخيص أو التوصيات الطبية هنا..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm resize-none bg-gray-50 hover:bg-white transition-all"
                                            rows="2"
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={!replyText.trim()}
                                        className="bg-green-600 text-white p-3 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm self-end"
                                        title="إرسال الرد"
                                    >
                                        <Send size={20} />
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-2 italic">
                                    * سيصل تنبيه فوري لصاحب الحيوان عند إرسال الرد
                                </p>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConsultationCard;
