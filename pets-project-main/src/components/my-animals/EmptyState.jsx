import React from 'react';
import { PawPrint, Plus } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const EmptyState = ({ onAdd }) => {
    const theme = useTheme();
    return (
        <div className="text-center py-16 px-4 bg-white rounded-2xl shadow-sm border border-gray-100 border-dashed">
            <div className={`w-24 h-24 ${theme.bgPrimaryLight} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <span className="text-4xl">🐾</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">لا يوجد حيوانات مسجلة</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
                لم تقم بإضافة أي حيوانات أليفة بعد. أضف حيوانك الأول الآن لتتمكن من متابعة حالته الصحية ومواعيده.
            </p>
            <button
                onClick={onAdd}
                className={`inline-flex items-center gap-2 ${theme.btnPrimary} px-6 py-3 rounded-xl transition-colors font-medium shadow-lg`}
            >
                <Plus size={20} />
                <span>أضف حيوانك الأول</span>
            </button>
        </div>
    );
};

export default EmptyState;
