// src/utils/appointmentEvents.js

// Event names
export const APPOINTMENT_EVENTS = {
    CREATED: 'appointment_created',
    UPDATED: 'appointment_updated',
    CANCELLED: 'appointment_cancelled',
    REFRESH: 'appointment_refresh'
};

/**
 * Dispatch a custom event for appointment changes
 * @param {string} eventName - One of APPOINTMENT_EVENTS
 * @param {Object} data - Additional data to pass with the event
 */
export const dispatchAppointmentEvent = (eventName, data = {}) => {
    const event = new CustomEvent(eventName, { detail: data });
    window.dispatchEvent(event);
};

/**
 * Subscribe to appointment events
 * @param {Function} callback - Function to call when event is triggered
 * @returns {Function} Cleanup function to remove listener
 */
export const subscribeToAppointmentEvents = (callback) => {
    const handleEvent = (e) => callback(e.detail);

    Object.values(APPOINTMENT_EVENTS).forEach(eventName => {
        window.addEventListener(eventName, handleEvent);
    });

    // Return cleanup function
    return () => {
        Object.values(APPOINTMENT_EVENTS).forEach(eventName => {
            window.removeEventListener(eventName, handleEvent);
        });
    };
};
