import React, { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import ConsultationModal from './ConsultationModal';

const ConsultationButton = ({ clinicId, clinicName, className = '' }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className={`flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors ${className}`}
            >
                <MessageSquarePlus size={20} />
                <span>طلب استشارة</span>
            </button>

            <ConsultationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                clinicId={clinicId}
                clinicName={clinicName}
            />
        </>
    );
};

export default ConsultationButton;
