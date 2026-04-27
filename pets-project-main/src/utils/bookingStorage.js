// src/utils/bookingStorage.js
// Utility for managing clinic appointment bookings in localStorage

const BOOKINGS_KEY = 'clinic_bookings';

/**
 * Get all bookings from localStorage
 * @returns {Array} Array of booking objects
 */
export const getAllBookings = () => {
    try {
        const bookings = localStorage.getItem(BOOKINGS_KEY);
        return bookings ? JSON.parse(bookings) : [];
    } catch (error) {
        console.error('Error reading bookings from localStorage:', error);
        return [];
    }
};

/**
 * Save a new booking to localStorage
 * @param {Object} bookingData - The booking data to save
 * @returns {boolean} Success status
 */
export const saveBooking = (bookingData) => {
    try {
        const bookings = getAllBookings();
        const newBooking = {
            id: `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...bookingData,
            createdAt: new Date().toISOString()
        };
        bookings.push(newBooking);
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error('Error saving booking to localStorage:', error);
        return false;
    }
};

/**
 * Get bookings for a specific clinic on a specific date
 * @param {string} clinicId - The clinic ID
 * @param {string} date - The date in YYYY-MM-DD format
 * @returns {Array} Array of bookings for the clinic on that date
 */
export const getBookingsForClinic = (clinicId, date) => {
    try {
        const allBookings = getAllBookings();
        return allBookings.filter(
            booking => booking.clinicId === clinicId && booking.bookingDate === date
        );
    } catch (error) {
        console.error('Error getting bookings for clinic:', error);
        return [];
    }
};

/**
 * Get booked time slots for a specific clinic on a specific date
 * @param {string} clinicId - The clinic ID
 * @param {string} date - The date in YYYY-MM-DD format
 * @returns {Array} Array of booked time strings (e.g., ["9:00", "10:30"])
 */
export const getBookedTimes = (clinicId, date) => {
    try {
        const bookings = getBookingsForClinic(clinicId, date);
        return bookings.map(booking => booking.bookingTime);
    } catch (error) {
        console.error('Error getting booked times:', error);
        return [];
    }
};

/**
 * Check if a specific time slot is available
 * @param {string} clinicId - The clinic ID
 * @param {string} date - The date in YYYY-MM-DD format
 * @param {string} time - The time slot to check
 * @returns {boolean} True if available, false if booked
 */
export const isTimeSlotAvailable = (clinicId, date, time) => {
    try {
        const bookedTimes = getBookedTimes(clinicId, date);
        return !bookedTimes.includes(time);
    } catch (error) {
        console.error('Error checking time slot availability:', error);
        return true; // Default to available on error
    }
};

/**
 * Delete a booking by ID
 * @param {string} bookingId - The booking ID to delete
 * @returns {boolean} Success status
 */
export const deleteBooking = (bookingId) => {
    try {
        const bookings = getAllBookings();
        const filteredBookings = bookings.filter(booking => booking.id !== bookingId);
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(filteredBookings));
        return true;
    } catch (error) {
        console.error('Error deleting booking:', error);
        return false;
    }
};

/**
 * Get bookings for the current user (by user ID or email)
 * @param {string} userId - The user ID or email
 * @returns {Array} Array of user's bookings
 */
export const getUserBookings = (userId) => {
    try {
        const allBookings = getAllBookings();
        return allBookings.filter(
            booking => booking.userId === userId || booking.userEmail === userId
        );
    } catch (error) {
        console.error('Error getting user bookings:', error);
        return [];
    }
};

/**
 * Update an existing booking
 * @param {string} bookingId - The booking ID to update
 * @param {Object} updatedData - The updated booking data
 * @returns {boolean} Success status
 */
export const updateBooking = (bookingId, updatedData) => {
    try {
        const bookings = getAllBookings();
        const bookingIndex = bookings.findIndex(b => b.id === bookingId);

        if (bookingIndex === -1) {
            console.error('Booking not found:', bookingId);
            return false;
        }

        // Preserve original booking data and merge with updates
        bookings[bookingIndex] = {
            ...bookings[bookingIndex],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error('Error updating booking:', error);
        return false;
    }
};

/**
 * Cancel a booking (marks as cancelled instead of deleting)
 * @param {string} bookingId - The booking ID to cancel
 * @returns {boolean} Success status
 */
export const cancelBooking = (bookingId) => {
    try {
        const bookings = getAllBookings();
        const bookingIndex = bookings.findIndex(b => b.id === bookingId);

        if (bookingIndex === -1) {
            console.error('Booking not found:', bookingId);
            return false;
        }

        bookings[bookingIndex].status = 'cancelled';
        bookings[bookingIndex].cancelledAt = new Date().toISOString();

        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
        return true;
    } catch (error) {
        console.error('Error cancelling booking:', error);
        return false;
    }
};

/**
 * Get upcoming bookings for a user (not cancelled, future dates)
 * @param {string} userId - The user ID or email
 * @returns {Array} Array of upcoming bookings sorted by date
 */
export const getUpcomingBookings = (userId) => {
    try {
        const userBookings = getUserBookings(userId);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return userBookings
            .filter(booking => {
                if (booking.status === 'cancelled') return false;
                const bookingDate = new Date(booking.bookingDate);
                return bookingDate >= today;
            })
            .sort((a, b) => {
                const dateA = new Date(a.bookingDate + ' ' + a.bookingTime);
                const dateB = new Date(b.bookingDate + ' ' + b.bookingTime);
                return dateA - dateB;
            });
    } catch (error) {
        console.error('Error getting upcoming bookings:', error);
        return [];
    }
};

/**
 * Get past bookings for a user
 * @param {string} userId - The user ID or email
 * @returns {Array} Array of past bookings sorted by date (newest first)
 */
export const getPastBookings = (userId) => {
    try {
        const userBookings = getUserBookings(userId);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return userBookings
            .filter(booking => {
                const bookingDate = new Date(booking.bookingDate);
                return bookingDate < today;
            })
            .sort((a, b) => {
                const dateA = new Date(a.bookingDate + ' ' + a.bookingTime);
                const dateB = new Date(b.bookingDate + ' ' + b.bookingTime);
                return dateB - dateA; // Newest first
            });
    } catch (error) {
        console.error('Error getting past bookings:', error);
        return [];
    }
};

/**
 * Get cancelled bookings for a user
 * @param {string} userId - The user ID or email
 * @returns {Array} Array of cancelled bookings
 */
export const getCancelledBookings = (userId) => {
    try {
        const userBookings = getUserBookings(userId);
        return userBookings
            .filter(booking => booking.status === 'cancelled')
            .sort((a, b) => {
                const dateA = new Date(a.cancelledAt || a.createdAt);
                const dateB = new Date(b.cancelledAt || b.createdAt);
                return dateB - dateA; // Newest first
            });
    } catch (error) {
        console.error('Error getting cancelled bookings:', error);
        return [];
    }
};

/**
 * Get a single booking by ID
 * @param {string} bookingId - The booking ID
 * @returns {Object|null} Booking object or null if not found
 */
export const getBookingById = (bookingId) => {
    try {
        const bookings = getAllBookings();
        return bookings.find(b => b.id === bookingId) || null;
    } catch (error) {
        console.error('Error getting booking by ID:', error);
        return null;
    }
};
