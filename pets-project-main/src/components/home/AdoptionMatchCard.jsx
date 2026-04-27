import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { supabase } from '../../utils/supabase';
import './AdoptionMatchCard.css';

const AdoptionMatchCard = ({ userId }) => {
    const [matches, setMatches] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isFading, setIsFading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (userId) {
            fetchMatches();
        }
    }, [userId]);

    // Auto-rotation effect
    useEffect(() => {
        if (matches.length > 1) {
            const timer = setInterval(() => {
                handleNext();
            }, 6000);
            return () => clearInterval(timer);
        }
    }, [matches.length, currentIndex]);

    const fetchMatches = async () => {
        try {
            setIsLoading(true);
            // Fetch 3 random or recent active listings for 'matching'
            const { data, error } = await supabase
                .from('adoption_listings')
                .select('*, pets(*)')
                .eq('status', 'active')
                .limit(3);

            if (error) throw error;

            if (data) {
                const formattedMatches = data.map(listing => ({
                    id: listing.id,
                    name: listing.pets?.name,
                    species: listing.pets?.type === 'dog' ? 'كلب' : 'قط',
                    breed: listing.pets?.breed || 'غير محدد',
                    location: listing.location,
                    reason: listing.description?.substring(0, 80) + '...',
                    image: listing.pets?.image,
                    type: 'match'
                }));
                setMatches(formattedMatches);
            }
        } catch (error) {
            console.error('[AdoptionMatchCard] Error fetching adoption matches:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleNext = () => {
        setIsFading(true);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % matches.length);
            setIsFading(false);
        }, 500);
    };

    if (isLoading) return <div className="adoption-match-card-container loading">جارِ التحميل...</div>;

    if (!matches || matches.length === 0) {
        return (
            <div className="adoption-match-card-container empty-state" dir="rtl">
                <div className="adoption-match-card-content p-6 md:p-8 flex flex-col items-center justify-center text-center">
                    <div className="bg-blue-50 p-4 rounded-full mb-4 md:mb-6">
                        <span style={{ fontSize: '24px' }}>🐾</span>
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">اكتشف أصدقاء جدد</h3>
                    <p className="text-gray-600 mb-6 text-sm md:text-base max-w-[280px] md:max-w-none">
                        شاهد مئات الحيوانات التي تنتظر من يتبناها في منطقتك
                    </p>
                    <button
                        className="match-view-btn"
                        onClick={() => navigate('/adopt-animal')}
                    >
                        تصفح الكل
                    </button>
                </div>
            </div>
        );
    }

    const currentMatch = matches[currentIndex];

    return (
        <div className="adoption-match-card-container" dir="rtl">
            <div className={`adoption-match-card-content ${isFading ? 'fade' : ''}`}>
                <div className="match-card-info">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="match-pet-name">{currentMatch.name}</h3>
                        {currentMatch.type === 'match' && (
                            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">مطابقة ذكية</span>
                        )}
                    </div>
                    <div className="match-pet-meta">
                        <span>{currentMatch.species} • {currentMatch.breed}</span>
                        <span className="match-location">📍 {currentMatch.location}</span>
                    </div>

                    <div className="match-reason-box">
                        <p>{currentMatch.reason}</p>
                    </div>

                    <button
                        className="match-view-btn"
                        onClick={() => navigate('/adopt-animal')}
                    >
                        عرض التفاصيل
                    </button>
                </div>

                <div className="match-card-image">
                    <img src={api.getImageUrl(currentMatch.image) || '/placeholder-pet.jpg'} alt={currentMatch.name} />
                </div>
            </div>

            {matches.length > 1 && (
                <div className="match-pagination">
                    {matches.map((_, idx) => (
                        <div
                            key={idx}
                            className={`dot ${idx === currentIndex ? 'active' : ''}`}
                            onClick={() => {
                                setIsFading(true);
                                setTimeout(() => {
                                    setCurrentIndex(idx);
                                    setIsFading(false);
                                }, 500);
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdoptionMatchCard;
