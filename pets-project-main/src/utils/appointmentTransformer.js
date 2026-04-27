// src/utils/appointmentTransformer.js

/**
 * Transform a booking object from storage format to widget display format
 * @param {Object} booking - The raw booking object from storage
 * @returns {Object} The transformed appointment object for the widget
 */
export const transformBookingToAppointment = (booking) => {
    const aptDate = new Date(booking.bookingDate);
    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

    // Determine status text and color class
    let statusText = 'قيد الانتظار';
    let status = booking.status || 'pending';

    if (status === 'confirmed') {
        statusText = 'مؤكد';
    } else if (status === 'cancelled') {
        statusText = 'ملغي';
    } else if (status === 'completed') {
        statusText = 'مكتمل';
    }

    // Get the primary service or a default title
    const title = booking.services && booking.services.length > 0
        ? booking.services[0]
        : 'موعد عيادة';

    return {
        id: booking.id,
        title: title,
        petName: booking.petType || booking.animalCase || 'حيوان أليف',
        time: booking.bookingTime || '00:00',
        day: aptDate.getDate().toString(),
        month: monthNames[aptDate.getMonth()],
        clinic: booking.clinicName || 'عيادة',
        status: status,
        statusText: statusText,
        originalDate: booking.bookingDate // Keep original date for sorting
    };
};

/**
 * Transform a list of bookings to widget format, filtering and sorting
 * @param {Array} bookings - Array of raw booking objects
 * @returns {Array} Array of transformed appointment objects
 */
export const transformBookingsList = (bookings) => {
    if (!bookings || !Array.isArray(bookings)) return [];

    return bookings
        .map(transformBookingToAppointment)
        .sort((a, b) => {
            // Sort by date and time
            const dateA = new Date(`${a.originalDate} ${a.time}`);
            const dateB = new Date(`${b.originalDate} ${b.time}`);
            return dateA - dateB;
        });
};
