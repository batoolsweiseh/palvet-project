
import { Calendar, Clock, MapPin, ChevronLeft, XCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { toast } from 'react-hot-toast';

const UpcomingAppointmentsWidget = ({ appointments, onRefresh }) => {
    const navigate = useNavigate();

    const handleCancel = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('هل أنت متأكد من رغبتك في إلغاء هذا الموعد؟')) return;

        try {
            const result = await api.put('/shared/appointments.php', {
                id: id,
                status: 'cancelled'
            });

            if (result.success) {
                toast.success('تم إلغاء الموعد بنجاح');
                if (onRefresh) onRefresh();
            } else {
                toast.error(result.message || 'فشل إلغاء الموعد');
            }
        } catch (error) {
            console.error('Cancel error:', error);
            toast.error('حدث خطأ أثناء محاولة إلغاء الموعد');
        }
    };

    return (
        <div className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-4 md:p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <Calendar size={20} className="text-blue-500" />
                    المواعيد القادمة
                </h3>
                <button
                    onClick={() => navigate('/nearby-clinics')}
                    className="bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center gap-1 rounded-full px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium whitespace-nowrap"
                >
                    <Plus size={14} className="md:w-4 md:h-4" />
                    حجز موعد
                </button>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                {appointments.length > 0 ? (
                    appointments.map((apt) => (
                        <div key={apt.id} className="flex items-start gap-3 p-3 rounded-[20px] hover:bg-gray-50 transition-all border border-gray-50 hover:border-green-100 group relative">
                            <div className="flex-col items-center justify-center bg-blue-50 text-blue-600 rounded-2xl p-2 min-w-[60px] text-center hidden sm:flex">
                                <span className="text-xs font-medium block">{apt.month}</span>
                                <span className="text-lg font-bold block">{apt.day}</span>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                    <h4 className="font-semibold text-gray-900 text-sm">{apt.title}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {apt.statusText}
                                        </span>
                                        {(apt.status === 'pending' || apt.status === 'confirmed') && (
                                            <button
                                                onClick={(e) => handleCancel(apt.id, e)}
                                                className="text-red-400 hover:text-red-600 transition-colors p-1"
                                                title="إلغاء الموعد"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                    <span className="font-medium text-gray-700">{apt.petName}</span>
                                    <span>•</span>
                                    <div className="flex items-center gap-1">
                                        <Clock size={12} className="text-blue-500" />
                                        {apt.time}
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                                    <MapPin size={11} className="text-red-500" />
                                    <span className="truncate">{apt.clinic}</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        <p>لا توجد مواعيد قادمة</p>
                        <button
                            onClick={() => navigate('/nearby-clinics')}
                            className="mt-4 bg-green-500 text-white px-6 py-2 rounded-full hover:bg-green-600 transition-colors text-sm font-medium shadow-sm"
                        >
                            حجز موعد جديد
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UpcomingAppointmentsWidget;


