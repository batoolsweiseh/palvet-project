import React from 'react';
import { Search } from 'lucide-react';

const EmptyState = ({ onReset }) => {
    return (
        <div className="text-center py-16 px-4 bg-white rounded-2xl shadow-sm border border-gray-100 border-dashed col-span-full">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد نتائج</h3>
            <p className="text-gray-500 max-w-sm mx-auto mb-6">
                لم نعثر على أي حيوانات تطابق معايير البحث الخاصة بك. جرب تغيير الفلاتر أو البحث عن شيء آخر.
            </p>
            <button
                onClick={onReset}
                className="px-6 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
                عرض جميع الحيوانات
            </button>
        </div>
    );
};

export default EmptyState;
