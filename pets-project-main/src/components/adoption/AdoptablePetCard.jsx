import React from 'react';
import { MapPin, Heart, Info, PawPrint } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { api } from '../../utils/api';

const AdoptablePetCard = ({ pet, onAdopt, onViewDetails }) => {
    const theme = useTheme();
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group flex flex-col h-full">
            {/* Image Section */}
            <div className="relative h-56 overflow-hidden">
                <img
                    src={api.getImageUrl(pet.image) || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'}
                    alt={pet.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Badges */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-green-600 shadow-sm">
                        {pet.species === 'dog' ? 'كلب' : pet.species === 'cat' ? 'قطة' : pet.species}
                    </span>
                </div>

                <div className="absolute bottom-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md shadow-sm ${pet.vaccinated ? 'bg-green-100/90 text-green-700' : 'bg-yellow-100/90 text-yellow-700'
                        }`}>
                        {pet.vaccinated ? 'مطعم' : 'غير مطعم'}
                    </span>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{pet.name}</h3>
                        <p className="text-sm text-gray-500">{pet.breed}</p>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 bg-gray-50 px-2 py-1 rounded-lg text-xs">
                        <PawPrint size={12} />
                        <span>{pet.gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <MapPin size={14} className="text-gray-400" />
                    <span>{pet.location}</span>
                    <span className="mx-1">•</span>
                    <span>
                        {(() => {
                            const ageNum = parseFloat(pet.age);
                            if (isNaN(ageNum)) return pet.age;
                            if (ageNum < 1) {
                                const months = Math.round(ageNum * 12);
                                return `${months} أشهر`;
                            }
                            return `${pet.age} سنوات`;
                        })()}
                    </span>
                </div>

                {pet.owner_name && (
                    <div className="flex items-center gap-2 text-xs text-gray-400 mb-4 bg-gray-50/50 py-1.5 px-2.5 rounded-lg w-fit">
                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
                            {pet.owner_name.charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate">بواسطة: <span className="text-gray-600 font-medium">{pet.owner_name}</span></span>
                    </div>
                )}

                <p className="text-gray-600 text-sm line-clamp-2 mb-4 flex-1">
                    {pet.description}
                </p>

                {/* Actions */}
                <div className="flex gap-3 mt-auto">
                    <button
                        onClick={() => onAdopt(pet)}
                        className={`flex-1 ${theme.btnPrimary} py-2.5 rounded-xl transition-colors font-medium text-sm flex items-center justify-center gap-2 shadow-sm`}
                    >
                        <Heart size={16} />
                        <span>طلب تبني</span>
                    </button>
                    <button
                        onClick={() => onViewDetails(pet)}
                        className="px-3 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
                        title="التفاصيل"
                    >
                        <Info size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdoptablePetCard;
