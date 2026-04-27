import React, { useState } from 'react';
import Layout from '../../components/Layout';
import { useConsultation } from '../../context/ConsultationContext';
import ConsultationCard from '../../components/consultation/ConsultationCard';
import { MessageSquare, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Consultations = () => {
    const { user } = useAuth();
    const { consultations, loading, refreshConsultations } = useConsultation();
    const [filter, setFilter] = useState('all');

    const filteredConsultations = consultations.filter(c => {
        if (filter === 'all') return true;
        return c.status === filter;
    });

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">استشاراتي الطبية</h1>
                            <p className="text-gray-600">تابع استشاراتك والردود الواردة من العيادات</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={refreshConsultations}
                                disabled={loading}
                                className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-green-600 hover:border-green-200 transition-all disabled:opacity-50"
                                title="تحديث"
                            >
                                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                            </button>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                            >
                                <option value="all">كل الاستشارات</option>
                                <option value="pending">بانتظار الرد</option>
                                <option value="replied">تم الرد عليها</option>
                            </select>
                        </div>
                    </div>

                    {/* Content */}
                    {loading && consultations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-gray-500 font-medium">جاري تحميل استشاراتك...</p>
                        </div>
                    ) : filteredConsultations.length > 0 ? (
                        <div className="space-y-4">
                            {filteredConsultations.map(consultation => (
                                <ConsultationCard key={consultation.id} consultation={consultation} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MessageSquare size={40} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800 mb-2">لا توجد استشارات بعد</h3>
                            <p className="text-gray-500 max-w-xs mx-auto mb-8">
                                يمكنك بدء استشارة طبية مع أي عيادة من خلال صفحة العيادات.
                            </p>
                            <button
                                onClick={() => window.location.href = '/nearby-clinics'}
                                className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200"
                            >
                                استكشف العيادات
                            </button>
                        </div>
                    )}

                    {/* Important Note */}
                    <div className="mt-12 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-4">
                        <AlertCircle className="text-blue-500 shrink-0 mt-1" size={20} />
                        <div className="text-sm text-blue-800 leading-relaxed">
                            <p className="font-bold mb-1">تنبيه هام:</p>
                            هذه الاستشارات هي لأغراض إرشادية فقط ولا تغني عن الزيارة الفعلية للطبيب البيطري في الحالات الطارئة أو الحرجة. في حال كان حيوانك في حالة خطر، يرجى التوجه لأقرب عيادة فوراً.
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Consultations;
