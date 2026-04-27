import React, { useEffect, useState } from 'react';
import { useConsultation } from '../../context/ConsultationContext';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import ConsultationCard from '../../components/consultation/ConsultationCard';
import { MessageSquare } from 'lucide-react';

const MyConsultations = () => {
    const { user } = useAuth();
    const { fetchConsultations, consultations, loading } = useConsultation();

    useEffect(() => {
        if (user?.id) {
            fetchConsultations({ user_id: user.id });
        }
    }, [user]);

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4 md:p-6" dir="rtl">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">استشاراتي الطبية</h1>
                        <p className="text-gray-500 mt-1">تتبع حالة استشاراتك وردود العيادات</p>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full text-green-600">
                        <MessageSquare size={24} />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-10">
                        <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto"></div>
                        <p className="text-gray-500 mt-3">جاري تحميل الاستشارات...</p>
                    </div>
                ) : consultations.length > 0 ? (
                    <div className="space-y-4">
                        {consultations.map(consultation => (
                            <ConsultationCard
                                key={consultation.id}
                                consultation={consultation}
                            // Pet owners typically don't reply back in this MVP, or we can enable it later.
                            // If we want to allow user replies, we'd need to handle 'userId' in replyToConsultation.
                            // For now, the card will show the clinic's reply.
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                        <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-bold text-gray-700">لا توجد استشارات سابقة</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
                            يمكنك طلب استشارة طبية من صفحة أي عيادة بيطرية.
                        </p>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default MyConsultations;
