import React from 'react';
import Lottie from 'lottie-react';
import loadingCat from '../../assets/animation/cat Mark loading.json';

const PetLoading = ({ size = 200, message = 'جاري التحميل...' }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] w-full gap-4">
            <div style={{ width: size, height: size }}>
                <Lottie animationData={loadingCat} loop={true} autoPlay={true} />
            </div>
            <p className="text-gray-500 font-medium animate-pulse">{message}</p>
        </div>
    );
};

export default PetLoading;
