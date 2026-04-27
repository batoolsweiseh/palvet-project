import React, { useState } from 'react';
import { useConsultation } from '../../context/ConsultationContext';
import ConsultationCard from './ConsultationCard';
import { Search, Filter } from 'lucide-react';

const ClinicConsultationInbox = ({ clinicId }) => {
    const { getConsultationsForClinic } = useConsultation();
    const [filter, setFilter] = useState('all'); // all, pending, replied

    // Get consultations (mocking clinic ID check or getting all for demo)
    const consultations = getConsultationsForClinic(clinicId);

    const filteredConsultations = consultations.filter(c => {
        if (filter === 'all') return true;
        return c.status === filter;
    });

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h2 className="font-bold text-gray-800 text-lg">صندوق الاستشارات</h2>
                <div className="flex gap-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="text-sm border-gray-300 border rounded-lg px-2 py-1 bg-white focus:ring-green-500 focus:border-green-500 outline-none"
                    >
                        <option value="all">الكل</option>
                        <option value="pending">بانتظار الرد</option>
                        <option value="replied">تم الرد</option>
                    </select>
                </div>
            </div>

            {/* List */}
            <div className="p-4 overflow-y-auto max-h-[800px] min-h-[300px] space-y-3 custom-scrollbar">
                {filteredConsultations.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <MessageSquare size={24} className="text-gray-400" />
                        </div>
                        <p>لا توجد استشارات {filter !== 'all' ? 'بهذه الحالة' : 'بعد'}</p>
                    </div>
                ) : (
                    filteredConsultations.map(consultation => (
                        <ConsultationCard
                            key={consultation.id}
                            consultation={consultation}
                            clinicId={clinicId}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

// Helper icon for empty state
import { MessageSquare } from 'lucide-react';

export default ClinicConsultationInbox;
