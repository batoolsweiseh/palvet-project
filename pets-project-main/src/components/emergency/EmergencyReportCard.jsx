import React from 'react';
import { MapPin, Clock, AlertTriangle, Phone, MessageCircle, Trash2, Edit, ExternalLink, CheckCircle2 } from 'lucide-react';
import { api } from '../../utils/api';

const EmergencyReportCard = ({ report, onOfferHelp, currentUserId, onDelete, onEdit }) => {
    const getEmergencyTypeLabel = (type) => {
        const types = {
            'injured': 'حيوان مصاب',
            'lost': 'حيوان مفقود',
            'attack': 'هجوم حيوان',
            'abandoned': 'حيوان متروك',
            'other': 'أخرى'
        };
        return types[type] || type;
    };

    const getEmergencyTypeColor = (type) => {
        const colors = {
            'injured': 'bg-orange-100 text-orange-700 border-orange-200',
            'lost': 'bg-blue-100 text-blue-700 border-blue-200',
            'attack': 'bg-red-100 text-red-700 border-red-200',
            'abandoned': 'bg-purple-100 text-purple-700 border-purple-200',
            'other': 'bg-gray-100 text-gray-700 border-gray-200'
        };
        return colors[type] || colors.other;
    };

    const getTimeAgo = (timestamp) => {
        const now = new Date();
        const reportTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - reportTime) / (1000 * 60));

        if (diffInMinutes < 1) return 'الآن';
        if (diffInMinutes < 60) return `${diffInMinutes} دقيقة`;
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} ساعة`;
        return `${Math.floor(diffInMinutes / 1440)} يوم`;
    };

    const imageUrl = api.getImageUrl(report.image);

    return (
        <div className={`group relative bg-white rounded-3xl overflow-hidden border-2 transition-all hover:shadow-xl ${report.status === 'resolved' ? 'border-green-100 grayscale-[0.3]' : 'border-slate-100 hover:border-red-100'}`}>
            {/* Status Pulse for Active */}
            {report.status !== 'resolved' && (
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider animate-pulse shadow-lg">
                    <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                    حالة نشطة
                </div>
            )}

            {/* Image Section */}
            <div className="relative h-56 overflow-hidden bg-slate-100">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt="Emergency"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/600x400?text=صورة+الحالة';
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                        <AlertTriangle size={48} className="opacity-20" />
                        <span className="text-sm font-bold">لا توجد صورة متوفرة</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Content Section */}
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-tighter border-2 ${getEmergencyTypeColor(report.emergencyType)}`}>
                        {getEmergencyTypeLabel(report.emergencyType)}
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold bg-slate-50 px-2 py-1 rounded-md">
                        <Clock size={12} />
                        <span>{getTimeAgo(report.timestamp)}</span>
                    </div>
                </div>

                <div className="space-y-4 mb-6">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 leading-tight line-clamp-2 mb-2">
                            {report.description || 'بلاغ حالة طارئة جديدة'}
                        </h3>
                        <div className="flex items-center gap-2 text-slate-500">
                            <MapPin size={16} className="text-red-500" />
                            <span className="text-sm font-bold truncate">{report.location}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center font-black text-slate-400">
                            {report.reporterName?.[0] || '?'}
                        </div>
                        <div>
                            <p className="text-[10px] text-slate-400 font-black uppercase">المبلغ</p>
                            <p className="text-sm font-bold text-slate-700">{report.reporterName || 'فاعل خير'}</p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                    {currentUserId && report.userId && String(currentUserId) === String(report.userId) ? (
                        <>
                            <button
                                onClick={onEdit}
                                className="col-span-1 bg-slate-100 text-slate-700 py-3 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2 border-b-4 border-slate-300 active:border-b-0 active:translate-y-1"
                            >
                                <Edit size={16} />
                                تعديل
                            </button>
                            <button
                                onClick={onDelete}
                                className="col-span-1 bg-red-50 text-red-600 py-3 rounded-2xl font-black text-sm hover:bg-red-100 transition-all flex items-center justify-center gap-2 border-b-4 border-red-200 active:border-b-0 active:translate-y-1"
                            >
                                <Trash2 size={16} />
                                حذف
                            </button>
                        </>
                    ) : (
                        <>
                            <a
                                href={`tel:${report.phoneNumber}`}
                                className="col-span-1 bg-slate-900 text-white py-3 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-200 active:scale-95"
                            >
                                <Phone size={18} />
                                اتصل الآن
                            </a>
                            <button
                                onClick={() => onOfferHelp(report)}
                                className="col-span-1 bg-white text-blue-600 py-3 rounded-2xl font-black text-sm border-2 border-blue-50 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 active:scale-95"
                            >
                                <MessageCircle size={18} />
                                مساعدة
                            </button>
                        </>
                    )}
                </div>

                {report.status === 'resolved' && (
                    <div className="mt-4 flex items-center justify-center gap-2 bg-green-50 text-green-700 py-3 rounded-2xl text-xs font-black border-2 border-green-100">
                        <CheckCircle2 size={16} />
                        تمت المساعدة بنجاح ✅
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmergencyReportCard;
