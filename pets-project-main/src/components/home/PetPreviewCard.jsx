import React from 'react';
import { MoreVertical, Edit2, Eye, Calendar } from 'lucide-react';
import { api } from '../../utils/api';

const PetPreviewCard = ({ pet, onView, onEdit }) => {
    return (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 flex items-center gap-4 group">
            <div className="relative w-16 h-16 flex-shrink-0">
                <img
                    src={api.getImageUrl(pet.image) || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'}
                    alt={pet.name}
                    className="w-full h-full object-cover rounded-xl"
                />
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${pet.healthStatus === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{pet.name}</h3>
                <p className="text-xs text-gray-500 truncate">{pet.breed} • {pet.age} سنوات</p>

                {pet.nextAppointment && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-md w-fit">
                        <Calendar size={10} />
                        <span>{pet.nextAppointment}</span>
                    </div>
                )}
            </div>

            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={() => onView(pet)}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="عرض الملف"
                >
                    <Eye size={16} />
                </button>
                <button
                    onClick={() => onEdit(pet)}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="تعديل"
                >
                    <Edit2 size={16} />
                </button>
            </div>
        </div>
    );
};

export default PetPreviewCard;

