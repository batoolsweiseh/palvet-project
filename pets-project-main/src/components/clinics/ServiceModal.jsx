import React from 'react';
import { X, DollarSign } from 'lucide-react';
import { api } from '../../utils/api';

const ServiceModal = ({ service, isOpen, onClose }) => {
    if (!isOpen || !service) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[1150] animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
                dir="rtl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header with Image */}
                <div className="relative h-48 bg-gradient-to-br from-green-500 to-green-600">
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors text-gray-800 z-10"
                    >
                        <X size={20} />
                    </button>

                    {service.image && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-32 h-32 rounded-full bg-white p-4 shadow-lg">
                                <img
                                    src={api.getImageUrl(service.image)}
                                    alt={service.name}
                                    className="w-full h-full object-cover rounded-full"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">{service.name}</h2>

                    {/* Price */}
                    {service.price && (
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold text-lg flex items-center gap-2">
                                <DollarSign size={20} />
                                <span>{service.price} ₪</span>
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    {service.description && (
                        <div className="mb-6">
                            <h3 className="text-sm font-bold text-gray-700 mb-2">الوصف:</h3>
                            <p className="text-gray-600 leading-relaxed">{service.description}</p>
                        </div>
                    )}

                    {/* Additional Info */}
                    {service.duration && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">المدة المتوقعة:</span>
                                <span className="text-sm font-medium text-gray-900">{service.duration}</span>
                            </div>
                        </div>
                    )}

                    {/* Action Button */}
                    <button
                        onClick={onClose}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors"
                    >
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ServiceModal;
