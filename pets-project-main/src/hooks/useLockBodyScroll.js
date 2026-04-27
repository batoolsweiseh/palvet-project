import { useLayoutEffect } from 'react';

export const useLockBodyScroll = (isOpen) => {
    useLayoutEffect(() => {
        if (!isOpen) return;

        // Get original body overflow
        const originalStyle = window.getComputedStyle(document.body).overflow;

        // Prevent scrolling on mount
        document.body.style.overflow = 'hidden';

        // Re-enable scrolling when component unmounts
        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, [isOpen]); // Empty array ensures effect is only run on mount and unmount
};

export default useLockBodyScroll;
