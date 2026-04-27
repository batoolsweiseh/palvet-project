// src/utils/medicalRecordStorage.js
import { api } from './api';

// Get medical record for a specific pet
export const getMedicalRecord = async (petId) => {
    try {
        const response = await api.get(`/medical-records.php?pet_id=${petId}`);
        return response.data; // تأكد حسب طريقة الـ API
    } catch (error) {
        console.error('Error reading medical record:', error);
        return null; // Return null on error to handle gracefully
    }
};

// Save or update medical record for a pet
export const saveMedicalRecord = async (petId, record) => {
    try {
        // Ensure pet_id is included in the body
        const recordWithId = { ...record, pet_id: petId };
        await api.post(`/medical-records.php?pet_id=${petId}`, recordWithId);
        return true;
    } catch (error) {
        console.error('Error saving medical record:', error);
        return false;
    }
};

// Delete medical record for a pet
export const deleteMedicalRecord = async (recordId) => {
    try {
        await api.delete(`/medical-records.php?id=${recordId}`);
        return true;
    } catch (error) {
        console.error('Error deleting medical record:', error);
        return false;
    }
};

// Initialize empty medical record structure
export const createEmptyMedicalRecord = () => ({
    basicInfo: {
        microchipId: '',
        bloodType: '',
        weight: '',
        color: '',
        distinguishingMarks: ''
    },
    medicalHistory: {
        conditions: [],
        allergies: [],
        surgeries: []
    },
    vaccinations: [],
    medications: [],
    clinicVisits: [],
    labResults: []
});
