// src/components/home/TopClinicsCard.jsx
import React, { useState, useEffect } from 'react';
import { Building2, MapPin, Eye, Heart, Loader2 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { api } from '../../utils/api';
import { supabase } from '../../utils/supabase';
import { useFavorites } from '../../hooks/useFavorites';
import OptimizedImage from '../OptimizedImage';

const TopClinicsCard = ({ onViewClinic }) => {
    const theme = useTheme();
    const [favoriteClinics, setFavoriteClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const { favorites, toggleFavorite } = useFavorites();

    const fetchFavoriteClinics = async () => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) return;
            const userObj = JSON.parse(userStr);

            // Fetch from favorites table where type is clinic
            // Since we need clinic details, we join with clinics table
            const { data, error } = await supabase
                .from('favorites')
                .select('*, clinics(*)')
                .eq('user_id', userObj.id)
                .eq('favoritable_type', 'clinic');

            if (error) throw error;

            if (data) {
                const clinics = data.map(f => ({
                    ...f.clinics,
                    favoritable_id: f.favoritable_id,
                    favoritable_type: 'clinic'
                })).filter(c => c !== null);
                setFavoriteClinics(clinics);
            }
        } catch (error) {
            console.error('Error fetching favorite clinics:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavoriteClinics();
    }, [favorites]);

    if (loading) {
        return (
            <div className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Building2 className="text-purple-500" size={24} />
                    <h3 className="text-lg font-bold text-gray-900">العيادات المفضلة</h3>
                </div>
                <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
                </div>
            </div>
        );
    }

    if (favoriteClinics.length === 0) {
        return (
            <div className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Building2 className="text-purple-500" size={24} />
                    <h3 className="text-lg font-bold text-gray-900">العيادات المفضلة</h3>
                </div>
                <div className="text-center py-8">
                    <div className="text-gray-300 text-5xl mb-3">❤️</div>
                    <p className="text-gray-500 text-sm">
                        لا توجد عيادات مفضلة بعد
                    </p>
                    <p className="text-gray-400 text-xs mt-2">
                        أضف العيادات التي تعجبك للمفضلة للوصول إليها بسرعة
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Building2 className="text-purple-500" size={24} />
                    <h3 className="text-lg font-bold text-gray-900">العيادات المفضلة</h3>
                </div>
                <span className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-full font-medium">
                    {favoriteClinics.length}
                </span>
            </div>

            <div className="space-y-3">
                {favoriteClinics.slice(0, 4).map((clinic) => {
                    const displayImage = clinic.logo || clinic.cover_image || clinic.image;
                    const clinicName = clinic.name_en || clinic.name;

                    return (
                        <div
                            key={clinic.favoritable_id}
                            className="group bg-gray-50 hover:bg-white rounded-2xl p-4 border border-transparent hover:border-gray-100 hover:shadow-md transition-all duration-300 cursor-pointer"
                            onClick={() => onViewClinic && onViewClinic({
                                ...clinic,
                                id: clinic.favoritable_id,
                                image: displayImage
                            })}
                        >
                            <div className="flex gap-3 items-center">
                                {/* Clinic Image */}
                                <div className="flex-shrink-0 relative">
                                    <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-sm ring-2 ring-white ring-offset-1">
                                        <OptimizedImage
                                            src={displayImage}
                                            alt={clinicName}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                            fallback="https://images.unsplash.com/photo-1599443015574-be5fe8a05783?w=200&h=200&fit=crop"
                                        />
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleFavorite(clinic.favoritable_id, 'clinic');
                                        }}
                                        className="absolute -top-2 -left-2 bg-white rounded-full p-1.5 shadow-md hover:scale-110 transition-transform hover:bg-red-50 group/fav"
                                        title="إزالة من المفضلة"
                                    >
                                        <Heart size={10} className="text-red-500 fill-current" />
                                    </button>
                                </div>

                                {/* Clinic Info */}
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-gray-900 text-sm mb-0.5 truncate group-hover:text-green-600 transition-colors">
                                        {clinicName}
                                    </h4>

                                    <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-1">
                                        <MapPin size={10} className="text-red-400" />
                                        <span className="truncate">{clinic.city || clinic.address}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <span className="text-yellow-400 text-xs">★</span>
                                            <span className="text-xs font-semibold text-gray-700">
                                                {parseFloat(clinic.rating) > 0 ? clinic.rating : '5.0'}
                                            </span>
                                        </div>

                                        <button
                                            className={`text-[10px] ${theme.textPrimary} font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-green-50 px-2 py-1 rounded-full hover:bg-green-100`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onViewClinic && onViewClinic({
                                                    ...clinic,
                                                    id: clinic.favoritable_id,
                                                    image: displayImage
                                                });
                                            }}
                                        >
                                            <Eye size={10} />
                                            عرض
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 text-center">
                    العيادات التي قمت بتفضيلها تظهر هنا للوصول السريع
                </p>
            </div>
        </div>
    );
};

export default TopClinicsCard;
