import React, { createContext, useContext, useEffect, useState } from 'react';

const AccessibilityContext = createContext();

export const AccessibilityProvider = ({ children }) => {
    const [fontScale, setFontScale] = useState(() => {
        return parseFloat(localStorage.getItem('fontScale')) || 1;
    });
    const [highContrast, setHighContrast] = useState(() => {
        return localStorage.getItem('highContrast') === 'true';
    });

    useEffect(() => {
        const root = window.document.documentElement;

        // Font size scaling
        root.style.setProperty('--font-scale', fontScale);
        root.style.fontSize = `${16 * fontScale}px`;

        // High contrast toggle
        if (highContrast) {
            root.classList.add('high-contrast');
        } else {
            root.classList.remove('high-contrast');
        }

        localStorage.setItem('fontScale', fontScale);
        localStorage.setItem('highContrast', highContrast);
    }, [fontScale, highContrast]);

    const increaseFontSize = () => setFontScale(prev => Math.min(prev + 0.1, 1.5));
    const decreaseFontSize = () => setFontScale(prev => Math.max(prev - 0.1, 0.8));
    const toggleHighContrast = () => setHighContrast(prev => !prev);
    const resetAccessibility = () => {
        setFontScale(1);
        setHighContrast(false);
    };

    return (
        <AccessibilityContext.Provider value={{
            fontScale,
            highContrast,
            increaseFontSize,
            decreaseFontSize,
            toggleHighContrast,
            resetAccessibility
        }}>
            {children}
        </AccessibilityContext.Provider>
    );
};

export const useAccessibility = () => {
    const context = useContext(AccessibilityContext);
    if (!context) {
        throw new Error('useAccessibility must be used within an AccessibilityProvider');
    }
    return context;
};
