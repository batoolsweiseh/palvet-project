import React from 'react';

const LoadingSkeleton = () => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-full">
            <div className="h-56 bg-gray-200 animate-pulse" />
            <div className="p-5 space-y-4">
                <div className="flex justify-between items-start">
                    <div className="space-y-2 flex-1">
                        <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse" />
                        <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
                    </div>
                    <div className="h-6 w-12 bg-gray-200 rounded animate-pulse" />
                </div>

                <div className="h-4 bg-gray-200 rounded w-full animate-pulse" />
                <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />

                <div className="flex gap-3 mt-4 pt-2">
                    <div className="h-10 bg-gray-200 rounded-xl flex-1 animate-pulse" />
                    <div className="h-10 w-10 bg-gray-200 rounded-xl animate-pulse" />
                </div>
            </div>
        </div>
    );
};

export default LoadingSkeleton;
