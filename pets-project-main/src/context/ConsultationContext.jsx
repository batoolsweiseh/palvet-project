import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useAuth } from './AuthContext';

const ConsultationContext = createContext();

export const ConsultationProvider = ({ children }) => {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();

    const fetchConsultations = useCallback(async (filters = {}) => {
        if (!user) return;
        setLoading(true);
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const endpoint = `shared/consultations.php${queryParams ? '?' + queryParams : ''}`;
            const response = await api.get(endpoint);

            if (response.success) {
                // Ensure data is mapped consistently if needed, though api handles most
                const mappedData = (response.data || []).map(item => ({
                    ...item,
                    userName: item.user_name || item.userName,
                    userEmail: item.user_email || item.userEmail,
                    userPhone: item.user_phone || item.userPhone,
                    clinicId: item.clinic_id || item.clinicId,
                    possibleCauses: item.possible_causes || item.possibleCauses,
                    treatmentsTried: item.treatments_tried || item.treatmentsTried,
                    behaviorChanges: item.behavior_changes || item.behaviorChanges,
                    medicalHistory: item.medical_history || item.medicalHistory,
                    image: item.image_url || item.image,
                    timestamp: item.created_at || item.timestamp,
                    replies: (item.replies || []).map(r => ({
                        ...r,
                        text: r.reply_text || r.text,
                        createdAt: r.created_at || r.createdAt,
                        sender: 'العيادة'
                    }))
                }));
                setConsultations(mappedData);
            }
        } catch (error) {
            console.error('[ConsultationContext] Error fetching consultations:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Polling for updates
    useEffect(() => {
        if (!user) return;

        const interval = setInterval(() => {
            if (user.type === 'clinic') {
                fetchConsultations();
            } else {
                fetchConsultations({ user_id: user.id });
            }
        }, 30000); // Polling every 30 seconds to be safe but useful

        // Initial fetch
        if (user.type === 'clinic') {
            fetchConsultations();
        } else {
            fetchConsultations({ user_id: user.id });
        }

        return () => clearInterval(interval);
    }, [user, fetchConsultations]);

    const submitConsultation = async (requestData) => {
        try {
            const response = await api.post('shared/consultations.php', {
                clinic_id: requestData.clinicId,
                species: requestData.species,
                breed: requestData.breed,
                age: requestData.age,
                sex: requestData.sex,
                weight: requestData.weight,
                symptoms: requestData.symptoms,
                onset: requestData.onset,
                progression: requestData.progression,
                possible_causes: requestData.possibleCauses,
                treatments_tried: requestData.treatmentsTried,
                behavior_changes: requestData.behaviorChanges,
                medical_history: requestData.medicalHistory,
                image: requestData.image
            });

            if (response.success) {
                await fetchConsultations(user.type === 'clinic' ? {} : { user_id: user.id });
                return response.data;
            }
            throw new Error(response.message || 'Failed to submit');
        } catch (error) {
            console.error('[ConsultationContext] Error submitting consultation:', error);
            throw error;
        }
    };

    const replyToConsultation = async (consultationId, replyText) => {
        try {
            const response = await api.put('shared/consultations.php', {
                consultation_id: consultationId,
                reply_text: replyText
            });

            if (response.success) {
                await fetchConsultations();
                return true;
            }
            return false;
        } catch (error) {
            console.error('[ConsultationContext] Error replying to consultation:', error);
            throw error;
        }
    };

    const deleteConsultation = async (id) => {
        try {
            const response = await api.delete(`shared/consultations.php?id=${id}`);
            if (response.success) {
                setConsultations(prev => prev.filter(c => c.id !== id));
                return true;
            }
            throw new Error(response.message || 'Failed to delete');
        } catch (error) {
            console.error('[ConsultationContext] Error deleting consultation:', error);
            throw error;
        }
    };

    const getConsultationsForClinic = (clinicId) => {
        if (!clinicId) return [];
        return consultations.filter(c => String(c.clinic_id) === String(clinicId) || !c.clinic_id);
    };

    const getConsultationsCount = () => {
        return {
            total: consultations.length,
            pending: consultations.filter(c => c.status === 'pending').length,
            replied: consultations.filter(c => c.status === 'replied').length
        };
    };

    const getAllConsultations = () => consultations;

    return (
        <ConsultationContext.Provider value={{
            consultations,
            loading,
            submitConsultation,
            replyToConsultation,
            deleteConsultation,
            getConsultationsForClinic,
            getAllConsultations,
            getConsultationsCount,
            fetchConsultations,
            refreshConsultations: fetchConsultations
        }}>
            {children}
        </ConsultationContext.Provider>
    );
};

export const useConsultation = () => {
    const context = useContext(ConsultationContext);
    if (!context) {
        throw new Error('useConsultation must be used within a ConsultationProvider');
    }
    return context;
};
