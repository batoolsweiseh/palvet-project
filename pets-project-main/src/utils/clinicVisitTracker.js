// src/utils/clinicVisitTracker.js

const STORAGE_KEY = 'clinicVisits';

/**
 * Track a clinic visit
 * @param {number} clinicId - The ID of the clinic
 * @param {object} clinicData - Basic clinic data to store (name, image, specialty, etc.)
 */
export const trackClinicVisit = (clinicId, clinicData) => {
    try {
        const visits = getVisitsData();
        const now = new Date().toISOString();

        if (visits[clinicId]) {
            // Increment visit count for existing clinic
            visits[clinicId] = {
                ...visits[clinicId],
                visitCount: visits[clinicId].visitCount + 1,
                lastVisit: now,
                clinicData: { ...clinicData } // Update clinic data in case it changed
            };
        } else {
            // Add new clinic visit
            visits[clinicId] = {
                clinicId,
                visitCount: 1,
                lastVisit: now,
                clinicData: { ...clinicData }
            };
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
    } catch (error) {
        console.error('Error tracking clinic visit:', error);
    }
};

/**
 * Get all clinic visits data
 * @returns {object} Object with clinicId as keys
 */
const getVisitsData = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch (error) {
        console.error('Error reading clinic visits:', error);
        return {};
    }
};

/**
 * Get top visited clinics
 * @param {number} limit - Maximum number of clinics to return
 * @returns {array} Array of clinic visit objects sorted by visit count
 */
export const getTopClinics = (limit = 3) => {
    try {
        const visits = getVisitsData();

        // Convert object to array and sort by visit count
        const sortedVisits = Object.values(visits)
            .sort((a, b) => b.visitCount - a.visitCount)
            .slice(0, limit);

        return sortedVisits;
    } catch (error) {
        console.error('Error getting top clinics:', error);
        return [];
    }
};

/**
 * Clear all clinic visit data (useful for testing)
 */
export const clearClinicVisits = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing clinic visits:', error);
    }
};
