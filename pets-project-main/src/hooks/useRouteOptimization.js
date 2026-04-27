import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Hook to prefetch routes for faster navigation
 * Preloads the next likely pages based on current route
 */
export const usePrefetchRoutes = () => {
    const location = useLocation();

    useEffect(() => {
        const prefetchMap = {
            '/': ['/login', '/register'],
            '/login': ['/home', '/clinic-home'],
            '/home': ['/my-animals', '/nearby-clinics', '/store'],
            '/clinic-home': ['/clinic-pets', '/clinic-inventory'],
            '/my-animals': ['/pet-profile'],
            '/store': ['/my-animals'],
        };

        const routesToPrefetch = prefetchMap[location.pathname] || [];

        // Prefetch routes after a short delay
        const timer = setTimeout(() => {
            routesToPrefetch.forEach(route => {
                const link = document.createElement('link');
                link.rel = 'prefetch';
                link.href = route;
                document.head.appendChild(link);
            });
        }, 1000);

        return () => clearTimeout(timer);
    }, [location.pathname]);
};

/**
 * Hook to scroll to top on route change
 */
export const useScrollToTop = () => {
    const location = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [location.pathname]);
};
