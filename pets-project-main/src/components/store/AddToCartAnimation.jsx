import React, { useEffect, useState } from 'react';

const AddToCartAnimation = ({ item, onComplete }) => {
    const [style, setStyle] = useState({
        position: 'fixed',
        left: item.startRect.left,
        top: item.startRect.top,
        width: item.startRect.width,
        height: item.startRect.height,
        zIndex: 9999,
        transition: 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        pointerEvents: 'none',
        opacity: 1,
        objectFit: 'cover',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
    });

    useEffect(() => {
        // Trigger animation in next frame to allow browser to paint initial state
        const timer = requestAnimationFrame(() => {
            setStyle(prev => ({
                ...prev,
                left: item.endRect.left + (item.endRect.width / 2) - 10, // Center on target
                top: item.endRect.top + (item.endRect.height / 2) - 10,
                width: 20, // Shrink to small size
                height: 20,
                opacity: 0.5,
                borderRadius: '50%'
            }));
        });

        const cleanup = setTimeout(() => {
            onComplete();
        }, 800); // Match transition duration

        return () => clearTimeout(cleanup);
    }, [item, onComplete]);

    return (
        <img
            src={item.image}
            alt="Flying product"
            style={style}
        />
    );
};

export default AddToCartAnimation;
