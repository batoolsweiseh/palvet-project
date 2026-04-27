import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import ClinicConsultationInbox from '../../components/consultation/ClinicConsultationInbox';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';

const ClinicConsultations = () => {
    const { user } = useAuth();
    const [clinicId, setClinicId] = useState(null);

    useEffect(() => {
        const fetchClinicProfile = async () => {
            if (!user?.id) return;
            try {
                const response = await api.get('/clinic/clinic-profile.php');
                if (response.success && response.data.id) {
                    setClinicId(response.data.id);
                }
            } catch (error) {
                console.error("Error fetching clinic profile:", error);
            }
        };
        fetchClinicProfile();
    }, [user]);

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-gray-800">صندوق الاستشارات</h1>
                        <p className="text-gray-600">إدارة رسائل واستفسارات أصحاب الحيوانات</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[600px]">
                        {clinicId ? (
                            <ClinicConsultationInbox clinicId={clinicId} />
                        ) : (
                            <div className="flex items-center justify-center h-[600px] text-gray-500">
                                جاري تحميل البيانات...
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ClinicConsultations;
