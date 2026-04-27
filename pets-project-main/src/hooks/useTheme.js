// src/hooks/useTheme.js
import { useAuth } from '../context/AuthContext';
import { useMemo } from 'react';

export const useTheme = () => {
    const { user } = useAuth();

    // If user is not loaded from context yet, try to get from localStorage to prevent theme flashing
    const isClinic = useMemo(() => {
        if (user) {
            return user.type === 'clinic';
        }

        // Fallback to localStorage during initial load
        try {
            const userData = localStorage.getItem('userData');
            if (userData) {
                const parsedUser = JSON.parse(userData);
                return parsedUser.type === 'clinic';
            }
        } catch (error) {
            console.error('Error reading user type from localStorage:', error);
        }

        // Default to petowner theme if nothing is available
        return false;
    }, [user]);

    return {
        // Background colors
        bgPrimary: isClinic ? 'bg-blue-600' : 'bg-green-600',
        bgPrimaryHover: isClinic ? 'hover:bg-blue-700' : 'hover:bg-green-700',
        bgPrimaryLight: isClinic ? 'bg-blue-50' : 'bg-green-50',
        bgPrimaryDark: isClinic ? 'bg-blue-900' : 'bg-green-900',

        // Text colors
        textPrimary: isClinic ? 'text-blue-600' : 'text-green-600',
        textPrimaryDark: isClinic ? 'text-blue-900' : 'text-green-900',
        textPrimaryLight: isClinic ? 'text-blue-100' : 'text-green-100',

        // Border colors
        borderPrimary: isClinic ? 'border-blue-600' : 'border-green-600',
        borderPrimaryLight: isClinic ? 'border-blue-200' : 'border-green-200',

        // Ring colors (for focus states)
        ringPrimary: isClinic ? 'ring-blue-500' : 'ring-green-500',
        focusRingPrimary: isClinic ? 'focus:ring-blue-200' : 'focus:ring-green-200',
        focusBorderPrimary: isClinic ? 'focus:border-blue-500' : 'focus:border-green-500',

        // Gradient colors
        gradientFrom: isClinic ? 'from-blue-50' : 'from-green-50',
        gradientTo: isClinic ? 'to-blue-100' : 'to-green-100',

        // Button variants
        btnPrimary: isClinic
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-green-600 hover:bg-green-700 text-white',
        btnSecondary: isClinic
            ? 'bg-blue-100 hover:bg-blue-200 text-blue-800'
            : 'bg-green-100 hover:bg-green-200 text-green-800',

        // Badge colors
        badgePrimary: isClinic
            ? 'bg-blue-100 text-blue-800'
            : 'bg-green-100 text-green-800',

        // User type
        isClinic,
        isPetOwner: !isClinic
    };
};
