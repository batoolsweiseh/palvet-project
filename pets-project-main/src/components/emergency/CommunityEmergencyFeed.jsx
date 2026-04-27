import React, { useState, useEffect } from 'react';
import {
    Search,
    Filter,
    AlertTriangle,
    Loader2,
    Activity,
    Clock,
    ArrowUpRight,
    MessageCircle,
    Calendar
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import EmergencyReportCard from './EmergencyReportCard';
import EditEmergencyReportModal from './EditEmergencyReportModal';

const CommunityEmergencyFeed = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [editingReport, setEditingReport] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);

    useEffect(() => {
        const userData = localStorage.getItem('userData');
        if (userData) {
            const user = JSON.parse(userData);
            setCurrentUserId(user.id);
        }
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const response = await fetch('/api/shared/emergency.php');
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();

            // Transform data if needed (the API returns raw db rows)
            const transformed = data.map(r => ({
                id: r.id,
                reporterName: r.reporter_name,
                phoneNumber: r.phone_number,
                location: r.location,
                emergencyType: r.emergency_type,
                description: r.description,
                image: r.image,
                timestamp: r.created_at,
                status: r.status,
                userId: r.user_id
            }));

            setReports(transformed);
        } catch (error) {
            console.error('Error fetching reports:', error);
            toast.error('فشل في تحميل البلاغات');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا البلاغ؟')) return;

        try {
            const response = await fetch(`/api/shared/emergency.php?id=${id}&_method=DELETE`, {
                method: 'POST',
                headers: {
                    'X-User-Id': currentUserId?.toString()
                }
            });

            const result = await response.json();
            if (result.success) {
                toast.success('تم حذف البلاغ بنجاح');
                setReports(prev => prev.filter(r => r.id !== id));
            } else {
                toast.error(result.message || 'فشل الحذف');
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء الحذف');
        }
    };

    const handleUpdate = async (formData) => {
        try {
            const response = await fetch('/api/shared/emergency.php', {
                method: 'POST',
                headers: {
                    'X-User-Id': currentUserId?.toString()
                },
                body: formData
            });

            const result = await response.json();
            if (result.success) {
                toast.success('تم تحديث البلاغ بنجاح');
                setEditingReport(null);
                fetchReports();
            } else {
                toast.error(result.message || 'فشل تحديث البلاغ');
            }
        } catch (error) {
            console.error('Error updating report:', error);
            toast.error('حدث خطأ أثناء التحديث');
        }
    };

    const filteredReports = reports.filter(report => {
        const matchesSearch =
            report.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.reporterName?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = filterType === 'all' || report.emergencyType === filterType;

        return matchesSearch && matchesFilter;
    });

    const activeCount = reports.filter(r => r.status !== 'resolved').length;

    return (
        <div className="space-y-8 animate-in fade-in duration-700" dir="rtl">
            {/* Live Stats Bar */}
            <div className="bg-slate-900 rounded-[2rem] p-6 text-white flex flex-col md:row justify-between items-center gap-6 shadow-2xl">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-red-500 shadow-inner">
                            <Activity size={24} className="animate-pulse" />
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">البلاغات النشطة</p>
                            <p className="text-2xl font-black">{activeCount}</p>
                        </div>
                    </div>
                    <div className="h-10 w-px bg-white/10 hidden md:block"></div>
                    <div className="hidden md:flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-blue-400 shadow-inner">
                            <Calendar size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">إجمالي الحالات اليوم</p>
                            <p className="text-2xl font-black">{reports.length}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white/5 p-2 rounded-2xl flex items-center gap-3 border border-white/5 w-full md:w-auto">
                    <div className="bg-red-500/10 text-red-500 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                        متابعة حية
                    </div>
                    <p className="text-xs text-slate-300 font-bold ml-4">يتم التحديث كل دقيقة</p>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-col lg:row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="ابحث عن البلاغات في منطقتك..."
                        className="w-full pr-14 pl-6 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-red-500 focus:ring-4 focus:ring-red-100 outline-none transition-all font-bold shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                    {['all', 'injured', 'lost', 'attack', 'abandoned'].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-6 py-4 rounded-2xl font-black text-xs whitespace-nowrap transition-all border-2 ${filterType === type
                                ? 'bg-slate-900 border-slate-900 text-white shadow-lg'
                                : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
                        >
                            {type === 'all' ? 'الكل' :
                                type === 'injured' ? 'إصابة' :
                                    type === 'lost' ? 'مفقود' :
                                        type === 'attack' ? 'هجوم' :
                                            type === 'abandoned' ? 'متروك' : type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Feed */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[3rem] border-2 border-slate-50 border-dashed">
                    <Loader2 className="animate-spin text-red-600 mb-4" size={48} />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-sm">جاري جلب البلاغات المجاورة...</p>
                </div>
            ) : filteredReports.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredReports.map((report) => (
                        <EmergencyReportCard
                            key={report.id}
                            report={report}
                            currentUserId={currentUserId}
                            onDelete={() => handleDelete(report.id)}
                            onEdit={() => setEditingReport(report)}
                            onOfferHelp={(r) => toast.success(`تم إرسال استعدادك للمساعدة لـ ${r.reporterName || 'المبلغ'}`)}
                        />
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-slate-50 border-dashed">
                    <div className="inline-flex p-10 bg-slate-50 rounded-full mb-8">
                        <Search className="text-slate-200" size={64} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">لا توجد بلاغات مطابقة</h3>
                    <p className="text-slate-500 font-bold max-w-sm mx-auto leading-relaxed">
                        جرب تغيير معايير البحث أو تصفية الحالات لنتائج أكثر شمولاً.
                    </p>
                </div>
            )}

            {/* Modals */}
            {editingReport && (
                <EditEmergencyReportModal
                    isOpen={!!editingReport}
                    report={editingReport}
                    onClose={() => setEditingReport(null)}
                    onSave={handleUpdate}
                />
            )}
        </div>
    );
};

export default CommunityEmergencyFeed;
