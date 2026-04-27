import React, { useState, useEffect } from 'react';
import { X, MapPin, Calendar, User, PawPrint, Award } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { useAuth } from '../../context/AuthContext';

const RequesterProfileModal = ({ userId, isOpen, onClose }) => {
    useLockBodyScroll(isOpen);
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState(null);
    const [error, setError] = useState(null);

    const getPetImage = (imagePath) => {
        if (!imagePath) return '/pets-project/assets/images/default.png';
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('/pets-project')) return imagePath;
        return `/pets-project${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    const getUserImage = (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('/pets-project')) return imagePath;
        return `/pets-project${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    };

    useEffect(() => {
        if (isOpen && userId) {
            fetchProfile();
        }

        // Cleanup state on close
        if (!isOpen) {
            setProfileData(null);
            setLoading(true);
            setError(null);
        }
    }, [isOpen, userId]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/petOwner/public-profile.php?user_id=${userId}`, {
                headers: {
                    'X-User-Id': user?.id || ''
                }
            });

            if (!response.ok) throw new Error('Failed to fetch profile');

            const data = await response.json();
            setProfileData(data.data);
        } catch (err) {
            console.error(err);
            setError('تعذر تحميل بيانات المستخدم');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[1100] animate-in fade-in duration-200"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl" dir="rtl">

                {/* Header / Loading State */}
                <div className="relative pt-6 px-6 pb-0 flex-shrink-0">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-900">الملف الشخصي لمقدم الطلب</h3>
                        <button
                            onClick={onClose}
                            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-600"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 pt-0">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                            <p className="text-gray-500 font-medium">جاري تحميل البيانات...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center">
                            {error}
                        </div>
                    ) : profileData ? (
                        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">

                            {/* User Info Card */}
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-sm flex-shrink-0 bg-gray-200">
                                    {getUserImage(profileData.profile.image) ? (
                                        <img
                                            src={getUserImage(profileData.profile.image)}
                                            alt={profileData.profile.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <User size={40} />
                                        </div>
                                    )}
                                </div>

                                <div className="text-center sm:text-right flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{profileData.profile.name}</h2>
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-sm text-gray-500 mb-4">
                                        <div className="flex items-center gap-1">
                                            <MapPin size={14} />
                                            <span>{profileData.profile.city}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            <span>عضو منذ {new Date(profileData.profile.join_date).getFullYear()}</span>
                                        </div>
                                    </div>

                                    {profileData.profile.bio && (
                                        <p className="text-gray-600 text-sm leading-relaxed bg-white p-3 rounded-xl border border-gray-100">
                                            "{profileData.profile.bio}"
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-green-50 p-4 rounded-2xl text-center border border-green-100">
                                    <div className="flex justify-center text-green-600 mb-2"><PawPrint size={24} /></div>
                                    <div className="font-bold text-2xl text-gray-900">{profileData.stats.pets_count}</div>
                                    <div className="text-xs text-gray-500 font-medium">حيوان أليف</div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-2xl text-center border border-blue-100">
                                    <div className="flex justify-center text-blue-600 mb-2"><Award size={24} /></div>
                                    <div className="font-bold text-2xl text-gray-900">{profileData.stats.requests_made}</div>
                                    <div className="text-xs text-gray-500 font-medium">طلبات تبني</div>
                                </div>
                            </div>

                            {/* Pets List */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <PawPrint className="text-green-500" size={20} />
                                    حيوانات {profileData.profile.name}
                                </h3>

                                {profileData.pets.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {profileData.pets.map(pet => (
                                            <div key={pet.id} className="flex gap-4 p-3 rounded-xl border border-gray-100 hover:border-green-200 hover:shadow-sm transition-all bg-white group">
                                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                                    <img
                                                        src={getPetImage(pet.image)}
                                                        alt={pet.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                                <div className="flex flex-col justify-center">
                                                    <h4 className="font-bold text-gray-900">{pet.name}</h4>
                                                    <p className="text-xs text-gray-500 mb-1">
                                                        {pet.species === 'dog' ? 'كلب' : pet.species === 'cat' ? 'قطة' : pet.species} • {pet.breed}
                                                    </p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                                                            {pet.age} سنوات
                                                        </span>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${pet.gender === 'male' || pet.gender === 'ذكر'
                                                            ? 'bg-blue-50 text-blue-600'
                                                            : 'bg-pink-50 text-pink-600'
                                                            }`}>
                                                            {pet.gender === 'male' || pet.gender === 'ذكر' ? 'ذكر' : 'أنثى'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <p className="text-gray-500 text-sm">لا يملك هذا المستخدم أي حيوانات مضافة حالياً.</p>
                                    </div>
                                )}
                            </div>

                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default RequesterProfileModal;
