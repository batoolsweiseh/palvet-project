import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit2, Save, FileText, Syringe, Pill, Stethoscope, FlaskConical, Calendar, Printer, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMedicalRecord, saveMedicalRecord, createEmptyMedicalRecord } from '../../utils/medicalRecordStorage';
import { generateMedicalRecordPDF, printMedicalRecord } from '../../utils/medicalRecordPrint';

// Modern Add/Edit Item Modal Component
const AddItemModal = ({ isOpen, onClose, onAdd, title, fields, editData = null }) => {
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (isOpen) {
            if (editData) {
                // Editing mode - populate with existing data
                const cleanedData = { ...editData };
                Object.keys(cleanedData).forEach(key => {
                    if (cleanedData[key] === '0000-00-00') {
                        cleanedData[key] = '';
                    }
                });
                setFormData(cleanedData);
            } else {
                // Adding mode - use default values
                const initialData = {};
                fields.forEach(field => {
                    initialData[field.name] = field.defaultValue || '';
                });
                setFormData(initialData);
            }
        }
    }, [isOpen, fields, editData]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd(formData);
        onClose();
    };

    const isEditMode = !!editData;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1200] p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" dir="rtl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {fields.map(field => (
                        <div key={field.name}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {field.label} {field.required && <span className="text-red-500">*</span>}
                            </label>
                            {field.type === 'textarea' ? (
                                <textarea
                                    value={formData[field.name] || ''}
                                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            ) : field.type === 'select' ? (
                                <select
                                    value={formData[field.name] || ''}
                                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                    required={field.required}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                >
                                    <option value="">اختر...</option>
                                    {field.options.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type={field.type || 'text'}
                                    value={formData[field.name] || ''}
                                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            )}
                        </div>
                    ))}

                    <div className="flex gap-2 pt-2">
                        <button
                            type="submit"
                            className="flex-1 bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 font-medium transition-colors"
                        >
                            {isEditMode ? 'حفظ التعديلات' : 'إضافة'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                        >
                            إلغاء
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const MedicalRecordModal = ({ isOpen, onClose, pet, readOnly = false }) => {
    const [activeTab, setActiveTab] = useState('basic');
    const [record, setRecord] = useState(createEmptyMedicalRecord());
    const [isEditing, setIsEditing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [modalConfig, setModalConfig] = useState({ title: '', fields: [], onAdd: null, editData: null });

    useEffect(() => {
        const loadRecord = async () => {
            if (isOpen && pet) {
                const existingRecord = await getMedicalRecord(pet.id);
                setRecord(existingRecord || createEmptyMedicalRecord());
            }
        };
        loadRecord();
    }, [isOpen, pet]);

    const handleSave = async () => {
        if (await saveMedicalRecord(pet.id, record)) {
            toast.success('تم حفظ السجل الطبي بنجاح');
            setIsEditing(false);
        } else {
            toast.error('فشل في حفظ السجل الطبي');
        }
    };


    const handlePrint = () => {
        try {
            printMedicalRecord(pet, record);
            toast.success('جاري فتح نافذة الطباعة...');
        } catch (error) {
            console.error('Print error:', error);
            toast.error('حدث خطأ أثناء الطباعة');
        }
    };

    const handleExportPDF = () => {
        try {
            generateMedicalRecordPDF(pet, record);
            toast.success('تم تصدير PDF بنجاح!');
        } catch (error) {
            console.error('PDF export error:', error);
            toast.error('حدث خطأ أثناء تصدير PDF');
        }
    };

    const openModal = (title, fields, onAdd, editData = null) => {
        setModalConfig({ title, fields, onAdd, editData });
        setShowAddModal(true);
    };

    if (!isOpen || !pet) return null;

    const tabs = [
        { id: 'basic', label: 'المعلومات الأساسية', icon: FileText },
        { id: 'history', label: 'التاريخ الطبي', icon: Stethoscope },
        { id: 'vaccinations', label: 'التطعيمات', icon: Syringe },
        { id: 'medications', label: 'الأدوية', icon: Pill },
        { id: 'visits', label: 'زيارات العيادة', icon: Calendar },
        { id: 'labs', label: 'نتائج المختبر', icon: FlaskConical }
    ];

    return (
        <>
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1150] p-4" onClick={onClose}>
                <div
                    className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                    dir="rtl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">السجل الطبي - {pet.name}</h2>
                            <p className="text-green-100 text-sm mt-1">{pet.breed} • {pet.age} سنة</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handlePrint}
                                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                                title="طباعة"
                            >
                                <Printer size={20} />
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                                title="تصدير PDF"
                            >
                                <Download size={20} />
                            </button>
                            {!isEditing && !readOnly && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                                >
                                    <Edit2 size={20} />
                                </button>
                            )}
                            {isEditing && (
                                <button
                                    onClick={handleSave}
                                    className="bg-white hover:bg-green-50 text-green-600 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 font-medium"
                                >
                                    <Save size={18} />
                                    حفظ
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-gray-200 bg-gray-50 px-6 overflow-x-auto">
                        <div className="flex gap-2 min-w-max">
                            {tabs.map(tab => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`px-4 py-3 font-medium text-sm transition-colors flex items-center gap-2 border-b-2 ${activeTab === tab.id
                                            ? 'border-green-500 text-green-600'
                                            : 'border-transparent text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Icon size={16} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                        {activeTab === 'basic' && (
                            <BasicInfoTab record={record} setRecord={setRecord} isEditing={isEditing} />
                        )}

                        {activeTab === 'history' && (
                            <MedicalHistoryTab
                                record={record}
                                setRecord={setRecord}
                                isEditing={isEditing}
                                openModal={openModal}
                            />
                        )}

                        {activeTab === 'vaccinations' && (
                            <VaccinationsTab
                                record={record}
                                setRecord={setRecord}
                                isEditing={isEditing}
                                openModal={openModal}
                            />
                        )}

                        {activeTab === 'medications' && <div className="text-center py-8 text-gray-500">قريباً...</div>}
                        {activeTab === 'visits' && <div className="text-center py-8 text-gray-500">قريباً...</div>}
                        {activeTab === 'labs' && <div className="text-center py-8 text-gray-500">قريباً...</div>}
                    </div>
                </div>
            </div>

            <AddItemModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title={modalConfig.title}
                fields={modalConfig.fields}
                onAdd={modalConfig.onAdd}
                editData={modalConfig.editData}
            />
        </>
    );
};

// Basic Info Tab
const BasicInfoTab = ({ record, setRecord, isEditing }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">رقم الشريحة الإلكترونية</label>
                <input
                    type="text"
                    value={record.basicInfo.microchipId}
                    onChange={(e) => setRecord({ ...record, basicInfo: { ...record.basicInfo, microchipId: e.target.value } })}
                    disabled={!isEditing}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                    placeholder="مثال: 123456789012345"
                />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">فصيلة الدم</label>
                <input
                    type="text"
                    value={record.basicInfo.bloodType}
                    onChange={(e) => setRecord({ ...record, basicInfo: { ...record.basicInfo, bloodType: e.target.value } })}
                    disabled={!isEditing}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                    placeholder="مثال: DEA 1.1"
                />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">الوزن (كجم)</label>
                <input
                    type="number"
                    value={record.basicInfo.weight}
                    onChange={(e) => setRecord({ ...record, basicInfo: { ...record.basicInfo, weight: e.target.value } })}
                    disabled={!isEditing}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                    placeholder="25"
                />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">اللون</label>
                <input
                    type="text"
                    value={record.basicInfo.color}
                    onChange={(e) => setRecord({ ...record, basicInfo: { ...record.basicInfo, color: e.target.value } })}
                    disabled={!isEditing}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                    placeholder="ذهبي"
                />
            </div>
        </div>
        <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">علامات مميزة</label>
            <textarea
                value={record.basicInfo.distinguishingMarks}
                onChange={(e) => setRecord({ ...record, basicInfo: { ...record.basicInfo, distinguishingMarks: e.target.value } })}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                rows="3"
                placeholder="وصف أي علامات أو ندوب مميزة..."
            />
        </div>
    </div>
);

// Medical History Tab - WITH EDIT BUTTONS
const MedicalHistoryTab = ({ record, setRecord, isEditing, openModal }) => {
    const conditionFields = [
        { name: 'name', label: 'اسم الحالة', type: 'text', required: true, placeholder: 'مثال: التهاب المفاصل' },
        { name: 'diagnosedDate', label: 'تاريخ التشخيص', type: 'date', required: true }
    ];

    const allergyFields = [
        { name: 'name', label: 'نوع الحساسية', type: 'text', required: true, placeholder: 'مثال: حساسية من الدجاج' },
        { name: 'severity', label: 'الشدة', type: 'select', required: true, options: ['خفيفة', 'متوسطة', 'شديدة'] }
    ];

    const surgeryFields = [
        { name: 'name', label: 'نوع العملية', type: 'text', required: true, placeholder: 'مثال: عملية تعقيم' },
        { name: 'date', label: 'التاريخ', type: 'date', required: true },
        { name: 'notes', label: 'ملاحظات', type: 'textarea', placeholder: 'أي ملاحظات إضافية...' }
    ];

    const addOrUpdateCondition = (data) => {
        if (data.id) {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    conditions: prev.medicalHistory.conditions.map(c => c.id === data.id ? data : c)
                }
            }));
            toast.success('تم تحديث الحالة الطبية');
        } else {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    conditions: [...prev.medicalHistory.conditions, { id: Date.now(), ...data }]
                }
            }));
            toast.success('تم إضافة الحالة الطبية');
        }
    };

    const addOrUpdateAllergy = (data) => {
        if (data.id) {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    allergies: prev.medicalHistory.allergies.map(a => a.id === data.id ? data : a)
                }
            }));
            toast.success('تم تحديث الحساسية');
        } else {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    allergies: [...prev.medicalHistory.allergies, { id: Date.now(), ...data }]
                }
            }));
            toast.success('تم إضافة الحساسية');
        }
    };

    const addOrUpdateSurgery = (data) => {
        if (data.id) {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    surgeries: prev.medicalHistory.surgeries.map(s => s.id === data.id ? data : s)
                }
            }));
            toast.success('تم تحديث العملية الجراحية');
        } else {
            setRecord(prev => ({
                ...prev,
                medicalHistory: {
                    ...prev.medicalHistory,
                    surgeries: [...prev.medicalHistory.surgeries, { id: Date.now(), ...data }]
                }
            }));
            toast.success('تم إضافة العملية الجراحية');
        }
    };

    return (
        <div className="space-y-6">
            {/* Conditions */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-gray-900">الحالات الطبية</h3>
                    {isEditing && (
                        <button
                            onClick={() => openModal('إضافة حالة طبية', conditionFields, addOrUpdateCondition)}
                            className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1 font-medium"
                        >
                            <Plus size={16} />
                            إضافة
                        </button>
                    )}
                </div>
                {record.medicalHistory.conditions.length > 0 ? (
                    <div className="space-y-2">
                        {record.medicalHistory.conditions.map(condition => (
                            <div key={condition.id} className="bg-green-50 border border-green-200 p-3 rounded-lg flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-green-900">{condition.name}</p>
                                    <p className="text-sm text-green-700">تاريخ التشخيص: {condition.diagnosedDate}</p>
                                </div>
                                {isEditing && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => openModal('تعديل حالة طبية', conditionFields, addOrUpdateCondition, condition)}
                                            className="text-green-600 hover:text-green-700 p-1"
                                            title="تعديل"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setRecord(prev => ({
                                                ...prev,
                                                medicalHistory: {
                                                    ...prev.medicalHistory,
                                                    conditions: prev.medicalHistory.conditions.filter(c => c.id !== condition.id)
                                                }
                                            }))}
                                            className="text-red-600 hover:text-red-700 p-1"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">لا توجد حالات طبية مسجلة</p>
                )}
            </div>

            {/* Allergies */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-gray-900">الحساسية</h3>
                    {isEditing && (
                        <button
                            onClick={() => openModal('إضافة حساسية', allergyFields, addOrUpdateAllergy)}
                            className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1 font-medium"
                        >
                            <Plus size={16} />
                            إضافة
                        </button>
                    )}
                </div>
                {record.medicalHistory.allergies.length > 0 ? (
                    <div className="space-y-2">
                        {record.medicalHistory.allergies.map(allergy => (
                            <div key={allergy.id} className="bg-red-50 border border-red-200 p-3 rounded-lg flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-red-900">{allergy.name}</p>
                                    <p className="text-sm text-red-700">الشدة: {allergy.severity}</p>
                                </div>
                                {isEditing && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => openModal('تعديل حساسية', allergyFields, addOrUpdateAllergy, allergy)}
                                            className="text-green-600 hover:text-green-700 p-1"
                                            title="تعديل"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setRecord(prev => ({
                                                ...prev,
                                                medicalHistory: {
                                                    ...prev.medicalHistory,
                                                    allergies: prev.medicalHistory.allergies.filter(a => a.id !== allergy.id)
                                                }
                                            }))}
                                            className="text-red-600 hover:text-red-700 p-1"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">لا توجد حساسية مسجلة</p>
                )}
            </div>

            {/* Surgeries */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-gray-900">العمليات الجراحية</h3>
                    {isEditing && (
                        <button
                            onClick={() => openModal('إضافة عملية جراحية', surgeryFields, addOrUpdateSurgery)}
                            className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1 font-medium"
                        >
                            <Plus size={16} />
                            إضافة
                        </button>
                    )}
                </div>
                {record.medicalHistory.surgeries.length > 0 ? (
                    <div className="space-y-2">
                        {record.medicalHistory.surgeries.map(surgery => (
                            <div key={surgery.id} className="bg-green-50 border border-green-200 p-3 rounded-lg flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-green-900">{surgery.name}</p>
                                    <p className="text-sm text-green-700">التاريخ: {surgery.date}</p>
                                    {surgery.notes && <p className="text-sm text-green-600 mt-1">{surgery.notes}</p>}
                                </div>
                                {isEditing && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => openModal('تعديل عملية جراحية', surgeryFields, addOrUpdateSurgery, surgery)}
                                            className="text-green-600 hover:text-green-700 p-1"
                                            title="تعديل"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setRecord(prev => ({
                                                ...prev,
                                                medicalHistory: {
                                                    ...prev.medicalHistory,
                                                    surgeries: prev.medicalHistory.surgeries.filter(s => s.id !== surgery.id)
                                                }
                                            }))}
                                            className="text-red-600 hover:text-red-700 p-1"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">لا توجد عمليات جراحية مسجلة</p>
                )}
            </div>
        </div>
    );
};

// Vaccinations Tab - WITH EDIT BUTTONS
const VaccinationsTab = ({ record, setRecord, isEditing, openModal }) => {
    const vaccinationFields = [
        { name: 'name', label: 'اسم التطعيم', type: 'text', required: true, placeholder: 'مثال: تطعيم السعار' },
        { name: 'date', label: 'تاريخ التطعيم', type: 'date', required: true },
        { name: 'nextDue', label: 'الموعد القادم', type: 'date', placeholder: 'اختياري' },
        { name: 'vet', label: 'اسم الطبيب البيطري', type: 'text', placeholder: 'اختياري' },
        { name: 'notes', label: 'ملاحظات', type: 'textarea', placeholder: 'أي ملاحظات إضافية...' }
    ];

    const addOrUpdateVaccination = (data) => {
        if (data.id) {
            setRecord(prev => ({
                ...prev,
                vaccinations: prev.vaccinations.map(v => v.id === data.id ? data : v)
            }));
            toast.success('تم تحديث التطعيم');
        } else {
            setRecord(prev => ({
                ...prev,
                vaccinations: [...prev.vaccinations, { id: Date.now(), ...data }]
            }));
            toast.success('تم إضافة التطعيم');
        }
    };

    return (
        <div className="space-y-4">
            {isEditing && (
                <button
                    onClick={() => openModal('إضافة تطعيم جديد', vaccinationFields, addOrUpdateVaccination)}
                    className="w-full bg-green-50 text-green-600 py-3 rounded-lg hover:bg-green-100 transition-colors flex items-center justify-center gap-2 font-medium border-2 border-green-200"
                >
                    <Plus size={20} />
                    إضافة تطعيم جديد
                </button>
            )}

            {record.vaccinations.length > 0 ? (
                <div className="space-y-3">
                    {record.vaccinations.map(vaccine => (
                        <div key={vaccine.id} className="bg-white border-2 border-green-200 p-4 rounded-lg hover:border-green-300 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900 text-lg">{vaccine.name}</h4>
                                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                                        <p className="flex items-center gap-2">
                                            <span className="text-green-600">📅</span>
                                            <span>تاريخ التطعيم: <strong>{vaccine.date}</strong></span>
                                        </p>
                                        {vaccine.nextDue && (
                                            <p className="flex items-center gap-2">
                                                <span className="text-green-600">🔔</span>
                                                <span>الموعد القادم: <strong>{vaccine.nextDue}</strong></span>
                                            </p>
                                        )}
                                        {vaccine.vet && (
                                            <p className="flex items-center gap-2">
                                                <span className="text-green-600">👨‍⚕️</span>
                                                <span>الطبيب: {vaccine.vet}</span>
                                            </p>
                                        )}
                                        {vaccine.notes && (
                                            <p className="flex items-start gap-2 text-gray-500 mt-2">
                                                <span className="text-green-600">📝</span>
                                                <span>{vaccine.notes}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {isEditing && (
                                    <div className="flex items-center gap-2 ml-2">
                                        <button
                                            onClick={() => openModal('تعديل تطعيم', vaccinationFields, addOrUpdateVaccination, vaccine)}
                                            className="text-green-600 hover:text-green-700 p-2"
                                            title="تعديل"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setRecord(prev => ({
                                                ...prev,
                                                vaccinations: prev.vaccinations.filter(v => v.id !== vaccine.id)
                                            }))}
                                            className="text-red-600 hover:text-red-700 p-2"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-500 text-center py-8">لا توجد تطعيمات مسجلة</p>
            )}
        </div>
    );
};

export default MedicalRecordModal;
