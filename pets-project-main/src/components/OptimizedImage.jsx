import React from 'react';
import { api } from '../utils/api';

/**
 * Optimized Image Component with lazy loading and error handling
 * @param {string} src - Image source URL
 * @param {string} alt - Alternative text
 * @param {string} className - CSS classes
 * @param {string} fallback - Fallback image URL
 */
const OptimizedImage = ({
    src,
    alt = '',
    className = '',
    fallback = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60',
    ...props
}) => {
    const [imageSrc, setImageSrc] = React.useState(api.getImageUrl(src));
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        setImageSrc(api.getImageUrl(src));
        setIsLoading(true);
    }, [src]);

    const handleError = () => {
        setImageSrc(fallback);
        setIsLoading(false);
    };

    const handleLoad = () => {
        setIsLoading(false);
    };

    return (
        <div className={`relative ${className}`}>
            {isLoading && (
                <div className="absolute inset-0 bg-gray-200 animate-pulse rounded" />
            )}
            <img
                src={imageSrc}
                alt={alt}
                className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                loading="lazy"
                onError={handleError}
                onLoad={handleLoad}
                {...props}
            />
        </div>
    );
};

export default OptimizedImage;
