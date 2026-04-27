import { useEffect } from 'react';

/**
 * Custom hook to trigger scroll animations using Intersection Observer
 * Elements with '.scroll-reveal' class will animate when they enter the viewport
 */
const useScrollReveal = () => {
    useEffect(() => {
        const observerOptions = {
            threshold: 0.15, // Trigger when 15% of the element is visible
            rootMargin: '0px 0px -50px 0px' // Trigger slightly before it hits the bottom
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                    // Optionally unobserve after animating
                    // observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Initial check for all scroll-reveal elements
        const elements = document.querySelectorAll('.scroll-reveal');
        elements.forEach((el) => observer.observe(el));

        // Handle dynamically added content (optional but good practice)
        const mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        if (node.classList.contains('scroll-reveal')) {
                            observer.observe(node);
                        }
                        const children = node.querySelectorAll('.scroll-reveal');
                        children.forEach((child) => observer.observe(child));
                    }
                });
            });
        });

        mutationObserver.observe(document.body, { childList: true, subtree: true });

        return () => {
            observer.disconnect();
            mutationObserver.disconnect();
        };
    }, []);
};

export default useScrollReveal;
