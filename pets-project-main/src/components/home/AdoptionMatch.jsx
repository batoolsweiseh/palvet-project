import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import './AdoptionMatch.css';

const AdoptionMatch = ({ userId }) => {
    const [matches, setMatches] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isFading, setIsFading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (userId) {
            fetchAdoptionSuggestions();
        }
    }, [userId]);

    // Auto-rotation effect
    useEffect(() => {
        if (matches.length > 1) {
            const timer = setInterval(() => {
                handleNext();
            }, 7000);
            return () => clearInterval(timer);
        }
    }, [matches, currentIndex]);

    const fetchAdoptionSuggestions = async () => {
        try {
            setIsLoading(true);
            const response = await api.post('petOwner/get_adoption_suggestion.php', {
                user_id: userId
            });

            if (response.status === 'success' && Array.isArray(response.data)) {
                setMatches(response.data);
            }
        } catch (error) {
            console.error('Error fetching adoption suggestions:', error);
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

    const handleViewPet = () => {
        navigate('/adopt-animal');
    };

    if (isLoading) {
        return (
            <div className="adoption-match-skeleton" dir="rtl">
                <div className="skeleton-badge"></div>
                <div className="skeleton-content">
                    <div className="skeleton-text">
                        <div className="skeleton-line"></div>
                        <div className="skeleton-line short"></div>
                    </div>
                    <div className="skeleton-image"></div>
                </div>
            </div>
        );
    }

    if (!matches || matches.length === 0) return null;

    const currentMatch = matches[currentIndex];
    const { name, age, location, image, recommendation_reason, badge, species } = currentMatch;

    return (
        <div className="adoption-match-container" dir="rtl">
            <div className={`adoption-match-badge ${badge === 'اقتراح جديد' ? 'fallback-blue' : 'match-green'}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                </svg>
                {badge}
            </div>

            <div
                className={`adoption-match-card ${isFading ? 'fade-out' : ''}`}
                onClick={handleViewPet}
                style={{ transition: 'opacity 0.5s ease-in-out' }}
            >
                <div className="adoption-match-image-wrapper">
                    <img
                        src={image || '/placeholder-pet.jpg'}
                        alt={name}
                        className="adoption-match-image"
                    />
                </div>

                <div className="adoption-match-content">
                    <div className="adoption-match-header">
                        <h3 className="adoption-match-title">{name}</h3>
                        <span className="adoption-match-species">
                            {species === 'cat' || species === 'قطة' ? '🐱' :
                                species === 'dog' || species === 'كلب' ? '🐶' :
                                    species === 'bird' || species === 'طائر' ? '🐦' : '🐾'}
                            {species}
                        </span>
                    </div>

                    <div className="adoption-match-details">
                        <div className="adoption-detail-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="currentColor" />
                            </svg>
                            <span>{age ? `${age} شهر` : 'غير محدد'}</span>
                        </div>

                        <div className="adoption-detail-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor" />
                            </svg>
                            <span>{location}</span>
                        </div>
                    </div>

                    <div className="adoption-match-reason">
                        <span className="reason-icon">💡</span>
                        <p className="reason-text">{recommendation_reason}</p>
                    </div>
                </div>
            </div>

            {matches.length > 1 && (
                <div className="flex justify-center gap-1 mt-4">
                    {matches.map((_, idx) => (
                        <div
                            key={idx}
                            className={`w-2 h-2 rounded-full cursor-pointer transition-all ${idx === currentIndex ? 'bg-green-500 w-4' : 'bg-gray-300'}`}
                            onClick={(e) => {
                                e.stopPropagation();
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

export default AdoptionMatch;
