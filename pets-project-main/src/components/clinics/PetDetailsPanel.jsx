// src/components/clinics/PetDetailsPanel.jsx
import React, { useState } from 'react';
import { api } from '../../utils/api';
import {
    X,
    ChevronDown,
    ChevronUp,
    FileText,
    Syringe,
    Calendar,
    Image as ImageIcon,
    StickyNote,
    Download,
    User,
    Phone,
    Mail,
    AlertCircle,
    CheckCircle,
    Clock
} from 'lucide-react';

const PetDetailsPanel = ({ pet, onClose }) => {
    const [expandedSections, setExpandedSections] = useState({
        medicalFiles: true,
        vaccinations: true,
        consultations: true,
        images: false,
        notes: false
    });

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const SectionHeader = ({ title, icon: Icon, section, count }) => (
        <button
            onClick={() => toggleSection(section)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg group"
        >
            <div className="flex items-center gap-2">
                <Icon size={18} className="text-blue-600" />
                <h3 className="font-bold text-gray-800 text-sm">{title}</h3>
                {count !== undefined && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        {count}
                    </span>
                )}
            </div>
            {expandedSections[section] ? (
                <ChevronUp size={18} className="text-gray-400 group-hover:text-gray-600" />
            ) : (
                <ChevronDown size={18} className="text-gray-400 group-hover:text-gray-600" />
            )}
        </button>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" dir="rtl">
            <div className="bg-white w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden m-4">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
                    <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                            <img
                                src={api.getImageUrl(pet.image)}
                                alt={pet.name}
                                className="w-20 h-20 rounded-xl border-4 border-white shadow-lg object-cover"
                            />
                            <div>
                                <h2 className="text-2xl font-bold mb-1">{pet.name}</h2>
                                <p className="text-blue-100 text-sm mb-2">
                                    {pet.species} • {pet.breed} • {pet.age} سنوات • {pet.gender}
                                </p>
                                <div className="flex items-center gap-3 text-xs text-blue-100">
                                    <span className="flex items-center gap-1">
                                        <User size={12} />
                                        {pet.owner.name}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Phone size={12} />
                                        {pet.owner.phone}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {/* Owner Information */}
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200">
                        <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                            <User size={16} className="text-blue-600" />
                            معلومات المالك
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                                <User size={14} className="text-gray-400" />
                                <span>{pet.owner.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                                <Phone size={14} className="text-gray-400" />
                                <span dir="ltr">{pet.owner.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                                <Mail size={14} className="text-gray-400" />
                                <span className="truncate">{pet.owner.email}</span>
                            </div>
                        </div>
                    </div>

                    {/* Medical Files Section */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <SectionHeader
                            title="الملفات الطبية"
                            icon={FileText}
                            section="medicalFiles"
                            count={pet.medicalFiles.length}
                        />
                        {expandedSections.medicalFiles && (
                            <div className="p-4 space-y-3">
                                {pet.medicalFiles.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">لا توجد ملفات طبية</p>
                                ) : (
                                    pet.medicalFiles.map((file) => (
                                        <div
                                            key={file.id}
                                            className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <FileText size={16} className="text-blue-600" />
                                                        <h4 className="font-bold text-gray-800 text-sm">{file.type}</h4>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mb-2">
                                                        <Calendar size={12} className="inline ml-1" />
                                                        {file.date} • {file.doctor}
                                                    </p>
                                                    <p className="text-sm text-gray-600">{file.notes}</p>
                                                </div>
                                                <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600">
                                                    <Download size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Vaccinations Section */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <SectionHeader
                            title="سجل التطعيمات"
                            icon={Syringe}
                            section="vaccinations"
                            count={pet.vaccinations.length}
                        />
                        {expandedSections.vaccinations && (
                            <div className="p-4 space-y-3">
                                {pet.vaccinations.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">لا توجد تطعيمات مسجلة</p>
                                ) : (
                                    pet.vaccinations.map((vaccine) => (
                                        <div
                                            key={vaccine.id}
                                            className={`
                        border rounded-lg p-3 transition-all
                        ${vaccine.status === 'due-soon'
                                                    ? 'bg-orange-50 border-orange-300'
                                                    : 'bg-green-50 border-green-300'
                                                }
                      `}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Syringe size={16} className={vaccine.status === 'due-soon' ? 'text-orange-600' : 'text-green-600'} />
                                                        <h4 className="font-bold text-gray-800 text-sm">{vaccine.name}</h4>
                                                    </div>
                                                    <div className="flex gap-4 text-xs text-gray-600 mb-2">
                                                        <span>
                                                            <Calendar size={12} className="inline ml-1" />
                                                            تاريخ التطعيم: {vaccine.date}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {vaccine.status === 'due-soon' ? (
                                                            <span className="flex items-center gap-1 text-xs text-orange-700 font-medium">
                                                                <AlertCircle size={14} />
                                                                موعد التجديد: {vaccine.nextDue}
                                                            </span>
                                                        ) : (
                                                            <span className="flex items-center gap-1 text-xs text-green-700 font-medium">
                                                                <CheckCircle size={14} />
                                                                التجديد في: {vaccine.nextDue}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Consultation History Section */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <SectionHeader
                            title="سجل الاستشارات"
                            icon={Calendar}
                            section="consultations"
                            count={pet.consultations.length}
                        />
                        {expandedSections.consultations && (
                            <div className="p-4 space-y-3">
                                {pet.consultations.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">لا توجد استشارات سابقة</p>
                                ) : (
                                    pet.consultations.map((consultation) => (
                                        <div
                                            key={consultation.id}
                                            className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <Calendar size={16} className="text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-800 text-sm">{consultation.reason}</h4>
                                                        <p className="text-xs text-gray-500">{consultation.date} • {consultation.doctor}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="pr-10 space-y-1">
                                                <div className="text-sm">
                                                    <span className="text-gray-500 font-medium">التشخيص:</span>{' '}
                                                    <span className="text-gray-700">{consultation.diagnosis}</span>
                                                </div>
                                                <div className="text-sm">
                                                    <span className="text-gray-500 font-medium">العلاج:</span>{' '}
                                                    <span className="text-gray-700">{consultation.treatment}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Images Section */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <SectionHeader
                            title="الصور"
                            icon={ImageIcon}
                            section="images"
                            count={pet.images?.length || 0}
                        />
                        {expandedSections.images && (
                            <div className="p-4">
                                {(!pet.images || pet.images.length === 0) ? (
                                    <p className="text-sm text-gray-500 text-center py-4">لا توجد صور</p>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {pet.images.map((img, idx) => (
                                            <div key={idx} className="relative group rounded-lg overflow-hidden aspect-video">
                                                <img
                                                    src={api.getImageUrl(img)}
                                                    alt={`${pet.name} ${idx + 1}`}
                                                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button className="p-2 bg-white rounded-full">
                                                        <ImageIcon size={20} className="text-gray-800" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Notes Section */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <SectionHeader
                            title="ملاحظات"
                            icon={StickyNote}
                            section="notes"
                        />
                        {expandedSections.notes && (
                            <div className="p-4">
                                {pet.notes ? (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <p className="text-sm text-gray-700 leading-relaxed">{pet.notes}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 text-center py-4">لا توجد ملاحظات</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer - Actions */}
                <div className="p-4 border-t border-gray-200 bg-gray-50 flex gap-3">
                    <button className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
                        إضافة استشارة جديدة
                    </button>
                    <button className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm">
                        إضافة تطعيم
                    </button>
                    <button
                        onClick={onClose}
                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium text-sm"
                    >
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PetDetailsPanel;
