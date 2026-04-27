import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import {
    FileText,
    Search,
    Filter,
    Plus,
    Download,
    Mail,
    Printer,
    Share2,
    Eye,
    Edit,
    Trash2,
    Calendar,
    User,
    Phone,
    MapPin,
    Clock,
    Syringe,
    Pill,
    Activity,
    AlertCircle,
    ChevronRight,
    Upload,
    X,
    Check,
    PawPrint,
    Stethoscope
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { api } from '../../utils/api';

const MedicalReports = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [selectedAnimal, setSelectedAnimal] = useState(null);
    const [selectedVisit, setSelectedVisit] = useState(null);
    const [showAddReportModal, setShowAddReportModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    const { user } = useAuth();
    const [animals, setAnimals] = useState([]);
    const [reports, setReports] = useState([]); // Selected animal's reports
    const [isLoading, setIsLoading] = useState(false);

    // Fetch Patients (Animals)
    React.useEffect(() => {
        const fetchPatients = async () => {
            if (!user?.id) return;
            try {
                const response = await fetch('/api/clinic/patients.php', {
                    headers: { 'X-User-Id': user.id }
                });
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        setAnimals(result.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching patients:", error);
            }
        };
        fetchPatients();
    }, [user]);

    // Fetch Reports when animal selected
    React.useEffect(() => {
        const fetchReports = async () => {
            if (!selectedAnimal || !user?.id) return;
            try {
                setIsLoading(true);
                const response = await fetch(`/api/clinic/medical_reports.php?pet_id=${selectedAnimal.id}`, {
                    headers: { 'X-User-Id': user.id }
                });
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        // Map API reports to UI format
                        const mappedReports = result.data.map(r => ({
                            id: r.id,
                            date: r.visit_date,
                            veterinarian: r.doctor_name,
                            reason: r.reason,
                            diagnosis: r.diagnosis,
                            treatment: r.treatment,
                            medications: r.medications_list || [],
                            followUp: r.follow_up_date,
                            status: r.follow_up_date ? 'متابعة' : 'مكتمل', // Simple logic
                            attachments: [] // Attachments logic not yet fully backend-supported
                        }));
                        setReports(mappedReports);
                    }
                }
            } catch (error) {
                console.error("Error fetching reports:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchReports();
    }, [selectedAnimal, user]);

    // Handle Add Report
    const handleSaveReport = async (e) => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        const reportData = {
            pet_id: formData.get('pet_id'),
            visit_date: formData.get('visit_date'),
            doctor_name: formData.get('doctor_name'),
            reason: formData.get('reason'),
            diagnosis: formData.get('diagnosis'),
            treatment: formData.get('treatment'),
            medications: formData.get('medications'), // simple string for now
            follow_up_date: formData.get('follow_up_date')
        };

        try {
            const response = await fetch('/api/clinic/medical_reports.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User-Id': user.id
                },
                body: JSON.stringify(reportData)
            });

            if (response.ok) {
                toast.success('تم حفظ التقرير بنجاح');
                setShowAddReportModal(false);
                // Refresh if the edited animal is selected
                if (selectedAnimal && (selectedAnimal.id == reportData.pet_id)) {
                    const fetchReports = async () => {
                        const response = await fetch(`/api/clinic/medical_reports.php?pet_id=${selectedAnimal.id}`, {
                            headers: { 'X-User-Id': user.id }
                        });
                        if (response.ok) {
                            const result = await response.json();
                            if (result.success) {
                                const mappedReports = result.data.map(r => ({
                                    id: r.id,
                                    date: r.visit_date,
                                    veterinarian: r.doctor_name,
                                    reason: r.reason,
                                    diagnosis: r.diagnosis,
                                    treatment: r.treatment,
                                    medications: r.medications_list || [],
                                    followUp: r.follow_up_date,
                                    status: r.follow_up_date ? 'متابعة' : 'مكتمل',
                                    attachments: []
                                }));
                                setReports(mappedReports);
                            }
                        }
                    };
                    fetchReports();
                }
            } else {
                toast.error('فشل حفظ التقرير');
            }
        } catch (error) {
            console.error(error);
            toast.error('حدث خطأ');
        }
    };

    const handleExportPDF = (animal, visit) => {
        console.log('Exporting PDF for:', animal.name, visit);
        // Implement PDF export logic
    };

    const handleSendEmail = (animal, visit) => {
        console.log('Sending email to:', animal.owner.email);
        // Implement email sending logic
    };

    const handlePrint = (animal, visit) => {
        console.log('Printing report for:', animal.name);
        window.print();
    };

    const handleShare = (animal, visit) => {
        setShowExportModal(true);
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50" dir="rtl">
                {/* Header */}
                <div className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="py-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">التقارير الطبية</h1>
                                    <p className="text-gray-600 mt-1">إدارة السجلات الطبية للحيوانات</p>
                                </div>
                                <button
                                    onClick={() => setShowAddReportModal(true)}
                                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    <Plus className="w-5 h-5 ml-2" />
                                    تقرير جديد
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {/* Search and Filter Bar */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="ابحث عن حيوان، مالك، أو تشخيص..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {/* Filter by Type */}
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="all">جميع التقارير</option>
                                <option value="checkup">فحص دوري</option>
                                <option value="emergency">حالة طارئة</option>
                                <option value="surgery">عملية جراحية</option>
                                <option value="vaccination">تطعيم</option>
                                <option value="followup">متابعة</option>
                            </select>

                            {/* Date Filter */}
                            <input
                                type="date"
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Animals List */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                                <div className="p-4 border-b">
                                    <h2 className="text-lg font-semibold text-gray-900">قائمة الحيوانات</h2>
                                    <p className="text-sm text-gray-600">اختر حيوان لعرض سجله الطبي</p>
                                </div>
                                <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
                                    {animals.map((animal) => (
                                        <button
                                            key={animal.id}
                                            onClick={() => {
                                                setSelectedAnimal(animal);
                                                setSelectedVisit(null);
                                            }}
                                            className={`w-full p-4 border-b hover:bg-gray-50 transition-colors text-right ${selectedAnimal?.id === animal.id ? 'bg-blue-50 border-r-4 border-r-blue-600' : ''
                                                }`}
                                        >
                                            <div className="flex items-center space-x-3 space-x-reverse">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                                                    {animal.image ? (
                                                        <img src={api.getImageUrl(animal.image)} alt={animal.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <PawPrint className="w-6 h-6 text-gray-500" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-gray-900">{animal.name}</h3>
                                                    <p className="text-sm text-gray-600">{animal.species} - {animal.breed}</p>
                                                    <p className="text-xs text-gray-500">{animal.owner.name}</p>
                                                </div>
                                                <ChevronRight className="w-5 h-5 text-gray-400" />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Animal Details & Medical History */}
                        <div className="lg:col-span-2">
                            {selectedAnimal ? (
                                <div className="space-y-6">
                                    {/* Animal Profile Card */}
                                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="flex items-start space-x-4 space-x-reverse">
                                                <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                                                    {selectedAnimal.image ? (
                                                        <img src={api.getImageUrl(selectedAnimal.image)} alt={selectedAnimal.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <PawPrint className="w-10 h-10 text-gray-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-gray-900">{selectedAnimal.name}</h2>
                                                    <p className="text-gray-600">{selectedAnimal.species} - {selectedAnimal.breed}</p>
                                                    <div className="flex items-center space-x-4 space-x-reverse mt-2 text-sm text-gray-600">
                                                        <span>العمر: {selectedAnimal.age}</span>
                                                        <span>•</span>
                                                        <span>الجنس: {selectedAnimal.gender}</span>
                                                        <span>•</span>
                                                        <span>الوزن: {selectedAnimal.weight}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-left">
                                                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                                                    {selectedAnimal.medicalId}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Quick Info Grid */}
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <p className="text-xs text-gray-600 mb-1">رقم الشريحة</p>
                                                <p className="font-medium text-gray-900">{selectedAnimal.microchip}</p>
                                            </div>
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <p className="text-xs text-gray-600 mb-1">الحساسية</p>
                                                <p className="font-medium text-gray-900">
                                                    {selectedAnimal.allergies?.length > 0 ? selectedAnimal.allergies.join(', ') : 'لا يوجد'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Owner Information */}
                                        <div className="border-t pt-4">
                                            <h3 className="text-sm font-semibold text-gray-900 mb-3">معلومات المالك</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex items-center space-x-2 space-x-reverse text-sm">
                                                    <User className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900">{selectedAnimal.owner.name}</span>
                                                </div>
                                                <div className="flex items-center space-x-2 space-x-reverse text-sm">
                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900">{selectedAnimal.owner.phone}</span>
                                                </div>
                                                <div className="flex items-center space-x-2 space-x-reverse text-sm">
                                                    <Mail className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900">{selectedAnimal.owner.email}</span>
                                                </div>
                                                <div className="flex items-center space-x-2 space-x-reverse text-sm">
                                                    <MapPin className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900">{selectedAnimal.owner.address}</span>
                                                </div>
                                            </div>
                                            <div className="mt-4 flex space-x-2 space-x-reverse">
                                                <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
                                                    <Phone className="w-4 h-4 ml-2" />
                                                    اتصال
                                                </button>
                                                <button className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center">
                                                    <Mail className="w-4 h-4 ml-2" />
                                                    إرسال بريد
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Vaccinations Card */}
                                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <Syringe className="w-5 h-5 ml-2 text-green-600" />
                                            التطعيمات
                                        </h3>
                                        <div className="space-y-3">
                                            {/* We can fetch vaccinations from pets table if we added that, but for now we use placeholder or data from patient object if available */}
                                            {/* Note: In patients.php we return empty vaccinations array currently. */}
                                            {(!selectedAnimal.vaccinations || selectedAnimal.vaccinations?.length === 0) ? (
                                                <p className="text-sm text-gray-500">لا توجد تطعيمات مسجلة</p>
                                            ) : (
                                                selectedAnimal.vaccinations.map((vaccine, index) => (
                                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                        <div>
                                                            <p className="font-medium text-gray-900">{vaccine.name}</p>
                                                            <p className="text-sm text-gray-600">آخر جرعة: {vaccine.date}</p>
                                                        </div>
                                                        <div className="text-left">
                                                            <p className="text-sm text-gray-600">الجرعة القادمة</p>
                                                            <p className="font-medium text-blue-600">{vaccine.nextDue}</p>
                                                        </div>
                                                    </div>
                                                )))}
                                        </div>
                                    </div>

                                    {/* Medical History Timeline */}
                                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <FileText className="w-5 h-5 ml-2 text-blue-600" />
                                            السجل الطبي
                                        </h3>
                                        <div className="space-y-4">
                                            {reports.length === 0 ? <p className="text-center text-gray-500 py-4">لا توجد سجلات طبية</p> : reports.map((visit) => (
                                                <div
                                                    key={visit.id}
                                                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                                    onClick={() => setSelectedVisit(visit)}
                                                >
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex-1">
                                                            <div className="flex items-center space-x-2 space-x-reverse mb-2">
                                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                                <span className="text-sm font-medium text-gray-900">{visit.date}</span>
                                                                <span className="text-sm text-gray-600">• {visit.veterinarian}</span>
                                                            </div>
                                                            <h4 className="font-semibold text-gray-900 mb-1">{visit.reason}</h4>
                                                            <p className="text-sm text-gray-600 mb-2">التشخيص: {visit.diagnosis}</p>
                                                            <p className="text-sm text-gray-600">العلاج: {visit.treatment}</p>
                                                        </div>
                                                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${visit.status === 'مكتمل' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {visit.status}
                                                        </span>
                                                    </div>

                                                    {/* Medications */}
                                                    {visit.medications?.length > 0 && (
                                                        <div className="mb-3">
                                                            <p className="text-xs text-gray-600 mb-1">الأدوية:</p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {visit.medications.map((med, idx) => (
                                                                    <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                                                                        {med}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Attachments */}
                                                    {visit.attachments?.length > 0 && (
                                                        <div className="flex items-center space-x-2 space-x-reverse text-sm text-gray-600">
                                                            <Upload className="w-4 h-4" />
                                                            <span>{visit.attachments?.length} مرفقات</span>
                                                        </div>
                                                    )}

                                                    {/* Action Buttons */}
                                                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                                                        <div className="flex space-x-2 space-x-reverse">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleExportPDF(selectedAnimal, visit);
                                                                }}
                                                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                                                                title="تصدير PDF"
                                                            >
                                                                <Download className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleSendEmail(selectedAnimal, visit);
                                                                }}
                                                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                                                                title="إرسال بريد"
                                                            >
                                                                <Mail className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handlePrint(selectedAnimal, visit);
                                                                }}
                                                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                                                                title="طباعة"
                                                            >
                                                                <Printer className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleShare(selectedAnimal, visit);
                                                                }}
                                                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                                                                title="مشاركة"
                                                            >
                                                                <Share2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedVisit(visit);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center"
                                                        >
                                                            عرض التفاصيل
                                                            <ChevronRight className="w-4 h-4 mr-1" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                                    <Stethoscope className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">اختر حيوان</h3>
                                    <p className="text-gray-600">اختر حيوان من القائمة لعرض سجله الطبي</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Visit Details Modal */}
                {selectedVisit && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" dir="rtl">
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
                                <h2 className="text-xl font-bold text-gray-900">تفاصيل الزيارة</h2>
                                <button
                                    onClick={() => setSelectedVisit(null)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 space-y-6">
                                {/* Patient & Owner Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-6">
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-blue-800 flex items-center gap-2 border-b pb-2">
                                            <PawPrint size={18} /> تفاصيل الحيوان
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">اسم الحيوان</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.name}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">النوع</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.species}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">العمر</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.age}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">الجنس</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.gender}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-green-800 flex items-center gap-2 border-b pb-2">
                                            <User size={18} /> تفاصيل المالك
                                        </h3>
                                        <div className="grid grid-cols-1 gap-4 text-sm">
                                            <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-gray-100">
                                                <p className="text-gray-500">اسم المالك</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.owner?.name}</p>
                                            </div>
                                            <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-gray-100">
                                                <p className="text-gray-500">رقم الهاتف</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.owner?.phone}</p>
                                            </div>
                                            <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-gray-100">
                                                <p className="text-gray-500">العنوان</p>
                                                <p className="font-bold text-gray-900">{selectedAnimal?.owner?.address}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Visit Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">تاريخ الزيارة</p>
                                        <p className="font-medium text-gray-900">{selectedVisit.date}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">الحالة</p>
                                        <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${selectedVisit.status === 'مكتمل' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {selectedVisit.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Diagnosis */}
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                                        <Activity className="w-5 h-5 ml-2 text-blue-600" />
                                        التشخيص
                                    </h3>
                                    <p className="text-gray-700">{selectedVisit.diagnosis}</p>
                                </div>

                                {/* Treatment Plan */}
                                <div className="p-4 bg-green-50 rounded-lg">
                                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                                        <Stethoscope className="w-5 h-5 ml-2 text-green-600" />
                                        خطة العلاج
                                    </h3>
                                    <p className="text-gray-700">{selectedVisit.treatment}</p>
                                </div>

                                {/* Medications */}
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                                        <Pill className="w-5 h-5 ml-2 text-purple-600" />
                                        الأدوية الموصوفة
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedVisit.medications.map((med, idx) => (
                                            <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                                                <p className="font-medium text-gray-900">{med}</p>
                                                <p className="text-sm text-gray-600 mt-1">الجرعة: حسب إرشادات الطبيب</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Follow-up */}
                                {selectedVisit.followUp && (
                                    <div className="p-4 bg-yellow-50 rounded-lg">
                                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                                            <Calendar className="w-5 h-5 ml-2 text-yellow-600" />
                                            موعد المتابعة
                                        </h3>
                                        <p className="text-gray-700">{selectedVisit.followUp}</p>
                                    </div>
                                )}

                                {/* Attachments */}
                                {selectedVisit.attachments?.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                                            <Upload className="w-5 h-5 ml-2 text-gray-600" />
                                            المرفقات
                                        </h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {selectedVisit.attachments?.map((file, idx) => (
                                                <div key={idx} className="p-3 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50">
                                                    <span className="text-sm text-gray-700">{file}</span>
                                                    <button className="text-blue-600 hover:text-blue-700">
                                                        <Download className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 border-t bg-gray-50 flex justify-between">
                                <div className="flex space-x-2 space-x-reverse">
                                    <button
                                        onClick={() => handleExportPDF(selectedAnimal, selectedVisit)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                                    >
                                        <Download className="w-4 h-4 ml-2" />
                                        تصدير PDF
                                    </button>
                                    <button
                                        onClick={() => handleSendEmail(selectedAnimal, selectedVisit)}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                                    >
                                        <Mail className="w-4 h-4 ml-2" />
                                        إرسال للمالك
                                    </button>
                                    <button
                                        onClick={() => handlePrint(selectedAnimal, selectedVisit)}
                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center"
                                    >
                                        <Printer className="w-4 h-4 ml-2" />
                                        طباعة
                                    </button>
                                </div>
                                <button
                                    onClick={() => setSelectedVisit(null)}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    إغلاق
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add New Report Modal */}
                {showAddReportModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" dir="rtl">
                            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
                                <h2 className="text-xl font-bold text-gray-900">إضافة تقرير طبي جديد</h2>
                                <button
                                    onClick={() => setShowAddReportModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSaveReport}>
                                <div className="p-6 space-y-6">
                                    {/* Animal Selection */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">اختر الحيوان</label>
                                        <select name="pet_id" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                            <option value="">-- اختر حيوان --</option>
                                            {animals.map((animal) => (
                                                <option key={animal.id} value={animal.id}>
                                                    {animal.name} - {animal.owner.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Visit Date & Doctor Name */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">تاريخ الزيارة</label>
                                            <input name="visit_date" required type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">اسم الطبيب</label>
                                            <input name="doctor_name" required type="text" placeholder="اسم الطبيب المسؤول" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                    </div>

                                    {/* Reason */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">سبب الزيارة</label>
                                        <input name="reason" type="text" placeholder="مثال: فحص دوري، تطعيم، حالة طارئة" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                    </div>

                                    {/* Diagnosis */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">التشخيص</label>
                                        <textarea name="diagnosis" rows="3" placeholder="اكتب التشخيص هنا..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
                                    </div>

                                    {/* Treatment */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">خطة العلاج</label>
                                        <textarea name="treatment" rows="3" placeholder="اكتب خطة العلاج هنا..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
                                    </div>

                                    {/* Medications */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">الأدوية</label>
                                        <input name="medications" type="text" placeholder="أدخل الأدوية مفصولة بفاصلة" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                    </div>

                                    {/* File Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">المرفقات</label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer">
                                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-600">اسحب الملفات هنا أو انقر للتحميل</p>
                                            <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG (حتى 10MB)</p>
                                        </div>
                                    </div>

                                    {/* Follow-up Date */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">موعد المتابعة (اختياري)</label>
                                        <input name="follow_up_date" type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                </div>

                                <div className="p-6 border-t bg-gray-50 flex justify-end space-x-3 space-x-reverse">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddReportModal(false)}
                                        className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                    >
                                        إلغاء
                                    </button>
                                    <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                                        <Check className="w-5 h-5 ml-2" />
                                        حفظ التقرير
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Export/Share Modal */}
                {showExportModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full" dir="rtl">
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">خيارات المشاركة</h3>
                                <div className="space-y-3">
                                    <button className="w-full p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Download className="w-5 h-5 ml-3 text-blue-600" />
                                            <span className="font-medium">تصدير كـ PDF</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </button>
                                    <button className="w-full p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Mail className="w-5 h-5 ml-3 text-green-600" />
                                            <span className="font-medium">إرسال بالبريد الإلكتروني</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </button>
                                    <button className="w-full p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Share2 className="w-5 h-5 ml-3 text-purple-600" />
                                            <span className="font-medium">إنشاء رابط مشاركة</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </button>
                                    <button className="w-full p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Printer className="w-5 h-5 ml-3 text-gray-600" />
                                            <span className="font-medium">طباعة</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </button>
                                </div>
                                <button
                                    onClick={() => setShowExportModal(false)}
                                    className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    إغلاق
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default MedicalReports;
