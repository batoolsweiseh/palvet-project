import React, { useState } from 'react';
import { Settings, Plus, Minus, Contrast, RefreshCw, X, Type } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

const AccessibilityToolbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const {
        fontScale,
        highContrast,
        increaseFontSize,
        decreaseFontSize,
        toggleHighContrast,
        resetAccessibility
    } = useAccessibility();

    return (
        <div className="fixed bottom-6 left-6 z-[9999]">
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-red-500 rotate-90' : 'bg-blue-600 hover:bg-blue-700'
                    } text-white`}
                aria-label={isOpen ? 'إغلاق إعدادات العرض' : 'فتح إعدادات العرض'}
                title="إعدادات العرض والخط"
            >
                {isOpen ? <X size={28} /> : <Settings size={28} />}
            </button>

            {/* Toolbar Menu */}
            {isOpen && (
                <div className="absolute bottom-16 left-0 bg-white rounded-2xl shadow-2xl p-6 w-72 border border-gray-100 animate-in slide-in-from-bottom-4 duration-300">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2 border-b pb-2">
                        <Type className="text-blue-600" size={20} />
                        إعدادات العرض والخط
                    </h3>

                    <div className="space-y-6">
                        {/* Font Size Scaling */}
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-gray-700">حجم الخط: {Math.round(fontScale * 100)}%</p>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={decreaseFontSize}
                                    className="flex-1 h-12 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 border border-gray-200"
                                    aria-label="تصغير الخط"
                                >
                                    <Minus size={20} />
                                </button>
                                <button
                                    onClick={increaseFontSize}
                                    className="flex-1 h-12 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors text-gray-700 border border-gray-200"
                                    aria-label="تكبير الخط"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>

                        {/* High Contrast Toggle */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div className="flex items-center gap-3">
                                <Contrast size={20} className="text-gray-600" />
                                <span className="text-sm font-semibold text-gray-700">تباين عالٍ</span>
                            </div>
                            <button
                                onClick={toggleHighContrast}
                                className={`w-12 h-6 rounded-full transition-colors relative ${highContrast ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}
                                aria-label={highContrast ? 'إيقاف التباين العالي' : 'تفعيل التباين العالي'}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${highContrast ? 'translate-x-7' : 'translate-x-1'
                                    }`} />
                            </button>
                        </div>

                        {/* Reset Button */}
                        <button
                            onClick={resetAccessibility}
                            className="w-full h-12 flex items-center justify-center gap-2 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-colors border border-dashed border-blue-200"
                        >
                            <RefreshCw size={18} />
                            إعادة ضبط الإعدادات
                        </button>
                    </div>

                    <p className="mt-6 text-[10px] text-gray-400 text-center leading-relaxed">
                        هذه الإعدادات تساعد في تحسين تجربة الاستخدام لذوي الاحتياجات الخاصة.
                    </p>
                </div>
            )}
        </div>
    );
};

export default AccessibilityToolbar;
