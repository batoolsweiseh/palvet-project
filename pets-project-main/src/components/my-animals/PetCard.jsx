import React from 'react';
import { MoreVertical, Edit2, Trash2, Eye, Syringe, Clock } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { api } from '../../utils/api';

const PetCard = ({ pet, onView, onEdit, onDelete }) => {
    const theme = useTheme();
    const [showMenu, setShowMenu] = React.useState(false);

    const getStatusColor = (status) => {
        switch (status) {
            case 'healthy': return 'bg-green-100 text-green-700';
            case 'sick': return 'bg-red-100 text-red-700';
            case 'recovering': return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div
            onClick={() => onView(pet)}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group cursor-pointer"
        >
            {/* Image Section */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={api.getImageUrl(pet.image) || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'}
                    alt={pet.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3">
                    <div className="relative">
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                            className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
                        >
                            <MoreVertical size={18} className="text-gray-600" />
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-10 animate-in fade-in zoom-in-95 duration-200">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowMenu(false); onView(pet); }}
                                    className="w-full px-4 py-2.5 text-right text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-end gap-2"
                                >
                                    <span>عرض الملف</span>
                                    <Eye size={16} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowMenu(false); onEdit(pet); }}
                                    className="w-full px-4 py-2.5 text-right text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-end gap-2"
                                >
                                    <span>تعديل</span>
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowMenu(false); onDelete(pet.id); }}
                                    className="w-full px-4 py-2.5 text-right text-sm text-red-600 hover:bg-red-50 flex items-center justify-end gap-2"
                                >
                                    <span>حذف</span>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md ${getStatusColor(pet.healthStatus)}`}>
                        {pet.healthStatusText || 'صحة جيدة'}
                    </span>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                    <div className="text-right">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{pet.name}</h3>
                        <p className="text-sm text-gray-500">{pet.breed} • {pet.species}</p>
                    </div>
                    <div className={`${theme.bgPrimaryLight} ${theme.textPrimaryDark} px-3 py-1 rounded-lg text-sm font-medium`}>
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

                <div className="space-y-3">
                    <div className="flex items-center justify-end gap-2 text-sm text-gray-600">
                        <span>{pet.gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                        <div className={`w-2 h-2 rounded-full ${pet.gender === 'male' ? 'bg-green-400' : 'bg-pink-400'}`} />
                    </div>

                    {pet.weight > 0 && (
                        <div className="flex items-center justify-end gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                            <span>{pet.weight} كجم</span>
                            <span className="text-gray-400">الوزن:</span>
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                        <span>{pet.vaccinated ? 'تم التطعيم' : 'غير مطعم'}</span>
                        <Syringe size={16} className={pet.vaccinated ? 'text-green-500' : 'text-gray-400'} />
                    </div>

                    {pet.nextAppointment && (
                        <div className={`flex items-center justify-end gap-2 text-sm ${theme.textPrimary} ${theme.bgPrimaryLight} p-2 rounded-lg`}>
                            <span>موعد قادم: {pet.nextAppointment}</span>
                            <Clock size={16} />
                        </div>
                    )}
                </div>

                <button
                    onClick={(e) => { e.stopPropagation(); onView(pet); }}
                    className={`w-full mt-4 py-2.5 border ${theme.borderPrimaryLight} ${theme.textPrimary} rounded-xl ${theme.bgPrimaryLight} hover:opacity-90 transition-colors font-medium text-sm`}
                >
                    عرض التفاصيل
                </button>
            </div>
        </div>
    );
};

export default PetCard;
