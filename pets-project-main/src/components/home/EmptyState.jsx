import React from 'react';
import { Plus } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const EmptyState = ({ message, actionLabel, onAction }) => {
    const theme = useTheme();
    return (
        <div className="text-center py-8 px-4 bg-gray-50 rounded-xl border border-gray-100 border-dashed">
            <p className="text-gray-500 text-sm mb-3">{message}</p>
            {actionLabel && (
                <button
                    onClick={onAction}
                    className={`inline-flex items-center gap-1 ${theme.textPrimary} text-sm font-medium hover:underline`}
                >
                    <Plus size={14} />
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default EmptyState;
