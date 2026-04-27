import React from 'react';
import { MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import ConsultationCard from '../consultation/ConsultationCard';
import { useConsultation } from '../../context/ConsultationContext';

const ConsultationsWidget = () => {
    const { consultations, loading } = useConsultation();
    const [isExpanded, setIsExpanded] = React.useState(true);

    if (consultations.length === 0 && !loading) return null;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div
                className="p-4 border-b border-gray-100 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                        <MessageSquare size={16} />
                    </div>
                    <h2 className="font-bold text-gray-800">استشاراتي الطبية</h2>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {consultations.length}
                    </span>
                </div>
                {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
            </div>

            {isExpanded && (
                <div className="p-4 bg-gray-50/50">
                    {loading ? (
                        <div className="text-center py-4 text-gray-500">جاري التحميل...</div>
                    ) : (
                        <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                            {consultations.map(consultation => (
                                <ConsultationCard
                                    key={consultation.id}
                                    consultation={consultation}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ConsultationsWidget;
