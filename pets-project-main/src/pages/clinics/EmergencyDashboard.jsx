import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertTriangle, Activity, MapPin, Phone, MessageSquare, Clock, ArrowRight, ExternalLink, CheckCircle, Brain, Target, Info, XCircle, EyeOff, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api } from '../../utils/api';
import Layout from '../../components/Layout';

const EmergencyDashboard = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [activeTab, setActiveTab] = useState('active'); // 'active' | 'history'
    const [ignoredReports, setIgnoredReports] = useState(() => {
        const saved = localStorage.getItem('clinic_ignored_reports');
        return saved ? JSON.parse(saved) : [];
    });

    const fetchReports = async () => {
        try {
            const data = await api.get('/shared/emergency.php');
            const reportsData = Array.isArray(data) ? data : (data.data || []);
            setReports(reportsData);
            setLastUpdate(new Date());
        } catch (error) {
            console.error('Error:', error);
            toast.error('فشل تحديث البيانات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
        const interval = setInterval(fetchReports, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        localStorage.setItem('clinic_ignored_reports', JSON.stringify(ignoredReports));
    }, [ignoredReports]);

    const handleIgnore = (reportId) => {
        if (window.confirm('هل تريد إخفاء هذا البلاغ من القائمة؟ (سيظل متاحاً للمستخدمين الآخرين)')) {
            setIgnoredReports(prev => [...prev, reportId]);
            toast.success('تم إخفاء البلاغ من قائمتك');
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            const result = await api.put('/shared/emergency.php', { id, status: newStatus });
            if (result.success) {
                toast.success(`تم تحديث الحالة إلى ${newStatus === 'resolved' ? 'تم الحل' : newStatus}`);
                fetchReports();
            } else {
                toast.error(result.message || "فشل التحديث");
            }
        } catch (err) {
            toast.error("خطأ في تحديث الحالة");
        }
    };

    const deleteReport = async (id) => {
        if (!confirm('هل أنت متأكد من حذف هذا التقرير نهائياً؟')) return;

        try {
            const result = await api.delete(`/shared/emergency.php?id=${id}`);
            if (result.success) {
                toast.success('تم حذف التقرير بنجاح');
                setReports(prev => prev.filter(r => r.id !== id));
            } else {
                toast.error(result.message || "فشل الحذف");
            }
        } catch (err) {
            console.error(err);
            toast.error("خطأ في حذف التقرير");
        }
    };

    const getPriorityColor = (type) => {
        const priorities = {
            'attack': 'bg-red-500',
            'injured': 'bg-orange-500',
            'lost': 'bg-blue-500',
            'abandoned': 'bg-purple-500'
        };
        return priorities[type] || 'bg-gray-500';
    };

    const filteredReports = reports.filter(r => {
        const isIgnored = ignoredReports.includes(r.id);
        const matchesSearch = r.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = activeTab === 'active' ? r.status !== 'resolved' : r.status === 'resolved';
        return !isIgnored && matchesSearch && matchesTab;
    });

    return (
        <Layout>
            <div className="min-h-screen bg-slate-50 pt-20 pb-10" dir="rtl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <AlertTriangle className="text-red-600" size={28} />
                                </div>
                                <h1 className="text-3xl font-bold text-slate-900">مركز عمليات الطوارئ</h1>
                            </div>
                            <div className="flex items-center gap-2 text-slate-500">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-sm">مراقبة مباشرة للحالات الواردة</span>
                                <span className="mx-2">•</span>
                                <span className="text-xs">آخر تحديث: {lastUpdate.toLocaleTimeString('ar-EG')}</span>
                            </div>
                        </div>

                        <div className="flex gap-4 w-full md:w-auto">
                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 flex-1 md:flex-none">
                                <div className="p-3 bg-red-50 rounded-xl">
                                    <Activity className="text-red-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">بلاغات نشطة حالياً</p>
                                    <p className="text-xl font-bold text-red-600">{reports.filter(r => r.status !== 'resolved').length}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs & Search */}
                    <div className="flex flex-col md:flex-row gap-6 mb-8 justify-between items-end">
                        <div className="flex border-b border-gray-200 space-x-4 space-x-reverse w-full md:w-auto">
                            <button
                                onClick={() => setActiveTab('active')}
                                className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'active'
                                    ? 'border-red-600 text-red-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                الحالات النشطة
                                <span className="bg-red-100 text-red-600 text-xs py-0.5 px-2 rounded-full mr-2">
                                    {reports.filter(r => r.status !== 'resolved').length}
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'history'
                                    ? 'border-green-600 text-green-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                السجل (تم الحل)
                                <span className="bg-gray-100 text-gray-600 text-xs py-0.5 px-2 rounded-full mr-2">
                                    {reports.filter(r => r.status === 'resolved').length}
                                </span>
                            </button>
                        </div>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="بحث في الموقع أو الوصف..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-100 outline-none transition-all text-sm font-medium"
                            />
                        </div>
                    </div>

                    {/* Dashboard Grid */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="animate-spin text-red-500 mb-4" size={40} />
                            <p className="text-slate-500 font-medium">جاري تحديث الرادار المباشر...</p>
                        </div>
                    ) : filteredReports.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6">
                            {filteredReports.map((report) => (
                                <div key={report.id} className={`bg-white rounded-3xl shadow-sm border-l-8 ${report.status === 'resolved' ? 'border-green-500' : 'border-red-500'} transition-all hover:shadow-md overflow-hidden`}>
                                    <div className="p-6 md:p-8">
                                        <div className="flex flex-col lg:flex-row gap-8">
                                            {/* Image Column */}
                                            {report.image && (
                                                <div className="w-full lg:w-48 h-48 rounded-2xl overflow-hidden shadow-inner flex-shrink-0">
                                                    <img
                                                        src={api.getImageUrl(report.image)}
                                                        alt="Emergency"
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.target.src = 'https://via.placeholder.com/400?text=No+Image';
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            {/* Info Column */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-3 mb-4">
                                                    <span className={`px-4 py-1.5 rounded-full text-white text-[10px] font-black uppercase tracking-wider ${getPriorityColor(report.emergency_type)}`}>
                                                        {report.emergency_type === 'attack' ? 'هجوم خطير' :
                                                            report.emergency_type === 'injured' ? 'إصابة حرجة' :
                                                                report.emergency_type}
                                                    </span>
                                                    <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-bold">
                                                        <Clock size={14} />
                                                        <span>{new Date(report.created_at).toLocaleString('ar-EG')}</span>
                                                    </div>
                                                </div>

                                                <h3 className="text-xl font-bold text-slate-800 mb-3 leading-tight">
                                                    {report.description || "لا يوجد وصف إضافي"}
                                                </h3>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                        <MapPin className="text-blue-500 mt-1 flex-shrink-0" size={18} />
                                                        <div>
                                                            <p className="text-[10px] text-slate-400 font-black uppercase mb-1">الموقع الجغرافي</p>
                                                            <p className="text-sm font-bold text-slate-700">{report.location}</p>
                                                            <a
                                                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(report.location)}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[10px] text-blue-500 hover:underline flex items-center gap-1 mt-2 font-black"
                                                            >
                                                                فتح في نظام الملاحة <ExternalLink size={10} />
                                                            </a>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                        <Phone className="text-green-500 mt-1 flex-shrink-0" size={18} />
                                                        <div>
                                                            <p className="text-[10px] text-slate-400 font-black uppercase mb-1">بيانات الـمُبلغ</p>
                                                            <p className="text-sm font-bold text-slate-700 mb-1">{report.reporter_name}</p>
                                                            <p className="text-sm font-black text-slate-900 tracking-widest">
                                                                <a href={`tel:${report.phone_number}`}>{report.phone_number}</a>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Column */}
                                            <div className="flex flex-row lg:flex-col justify-center gap-3 w-full lg:w-56 border-t lg:border-t-0 lg:border-r border-slate-100 pt-6 lg:pt-0 lg:pr-6">
                                                {report.status !== 'resolved' ? (
                                                    <button
                                                        onClick={() => updateStatus(report.id, 'resolved')}
                                                        className="flex-[2] py-4 px-6 rounded-2xl bg-green-600 text-white font-black text-sm hover:bg-green-700 shadow-lg shadow-green-100 transition-all flex items-center justify-center gap-3 active:scale-95"
                                                    >
                                                        <CheckCircle size={20} />
                                                        تم التعامل مع الحالة
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => deleteReport(report.id)}
                                                        className="flex-[2] py-4 px-6 rounded-2xl bg-red-50 text-red-600 font-black text-sm hover:bg-red-100 transition-all flex items-center justify-center gap-3"
                                                    >
                                                        <Trash2 size={20} />
                                                        حذف التقرير
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleIgnore(report.id)}
                                                    className="flex-1 py-4 px-6 rounded-2xl bg-white text-slate-400 font-black text-sm hover:text-red-500 hover:bg-red-50 border-2 border-slate-100 hover:border-red-100 transition-all flex items-center justify-center gap-2 group"
                                                >
                                                    <EyeOff size={18} className="group-hover:scale-110 transition-transform" />
                                                    إخفاء من قائمتي
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-20 text-center">
                            <div className="inline-flex p-8 bg-green-50 rounded-full mb-8">
                                <Activity className="text-green-500" size={64} />
                            </div>
                            <h3 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">لا توجد بلاغات في هذا القسم</h3>
                            <p className="text-slate-500 max-w-sm mx-auto font-bold leading-relaxed">
                                سيظهر أي بلاغ جديد هنا فور إرساله من قبل المستخدمين.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default EmergencyDashboard;
