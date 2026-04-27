import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, MessageSquare, Heart, FileText, Stethoscope } from 'lucide-react';

const QuickActions = () => {
    const navigate = useNavigate();

    const actions = [
        {
            id: 'book',
            label: 'حجز موعد',
            icon: CalendarPlus,
            color: 'text-green-600 bg-green-50',
            onClick: () => navigate('/nearby-clinics')
        },
        {
            id: 'ai',
            label: 'مساعد PalVet',
            icon: MessageSquare,
            color: 'text-purple-600 bg-purple-50',
            onClick: () => navigate('/ai-assistant')
        },
        {
            id: 'adopt',
            label: 'تبني',
            icon: Heart,
            color: 'text-red-600 bg-red-50',
            onClick: () => navigate('/adopt-animal')
        },
        {
            id: 'records',
            label: 'السجلات الطبية',
            icon: FileText,
            color: 'text-green-600 bg-green-50',
            onClick: () => navigate('/my-animals')
        },
        {
            id: 'clinics',
            label: 'العيادات',
            icon: Stethoscope,
            color: 'text-orange-600 bg-orange-50',
            onClick: () => navigate('/nearby-clinics')
        }
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {actions.map((action) => (
                <button
                    key={action.id}
                    onClick={action.onClick}
                    className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
                >
                    <div className={`w-14 h-14 rounded-2xl ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                        <action.icon size={26} />
                    </div>
                    <span className="text-sm font-bold text-gray-700 group-hover:text-gray-900">
                        {action.label}
                    </span>
                </button>
            ))}
        </div>
    );
};

export default QuickActions;

