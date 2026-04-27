import React from 'react';
import { Phone, MapPin, AlertCircle } from 'lucide-react';

const EmergencyContacts = () => {
    const [rescueCenters, setRescueCenters] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchClinics = async () => {
            try {
                const userData = localStorage.getItem('userData');
                const user = userData ? JSON.parse(userData) : null;
                const headers = {};
                if (user && user.id) {
                    headers['X-User-Id'] = user.id.toString();
                }

                const response = await fetch('/api/shared/get_nearby_clinics.php', {
                    headers: headers
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    const mappedClinics = result.data.map(clinic => ({
                        name: clinic.name,
                        address: clinic.address,
                        phone: clinic.phone,
                        distance: clinic.distance || 'غير محدد'
                    }));
                    setRescueCenters(mappedClinics);
                }
            } catch (error) {
                console.error('Error fetching clinics:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchClinics();
    }, []);

    return (
        <div className="space-y-8">
            {/* Nearest Rescue Centers Grid */}
            <div className="bg-white rounded-[2.5rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100/50 p-6 md:p-8">
                <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-2xl">
                        <MapPin className="text-blue-600" size={24} />
                    </div>
                    أقرب مراكز الإنقاذ والعيادات
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {loading ? (
                        <p className="text-center text-gray-500 text-sm py-8 col-span-full">جاري تحميل المراكز القريبة...</p>
                    ) : rescueCenters.length > 0 ? (
                        rescueCenters.map((center, index) => (
                            <div key={index} className="bg-gray-50/50 p-5 rounded-[2rem] border border-gray-100 hover:bg-white hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col justify-between group">
                                <div className="mb-4">
                                    <div className="flex justify-between items-start mb-3">
                                        <h4 className="font-bold text-gray-900 text-sm md:text-base leading-tight group-hover:text-blue-600 transition-colors">{center.name}</h4>
                                        <span className="shrink-0 bg-blue-100/50 text-blue-700 text-[10px] font-black px-3 py-1 rounded-full border border-blue-200/30">
                                            {center.distance}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                                        <div className="p-1.5 bg-white rounded-xl shadow-sm">
                                            <MapPin size={12} className="text-blue-500" />
                                        </div>
                                        <span className="line-clamp-1">{center.address}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {center.phone && (
                                        <a
                                            href={`tel:${center.phone}`}
                                            className="p-3 bg-white text-gray-700 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm border border-gray-100"
                                            title="اتصال مباشر"
                                        >
                                            <Phone size={14} />
                                        </a>
                                    )}
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(center.name + ' ' + center.address)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 transition-all shadow-md hover:shadow-blue-200 active:scale-95"
                                    >
                                        <MapPin size={14} />
                                        خرائط جوجل
                                    </a>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 col-span-full bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                            <AlertCircle className="mx-auto text-gray-300 mb-2" size={32} />
                            <p className="text-gray-500 text-sm font-medium">
                                لا توجد عيادات مسجلة في مدينتك حالياً.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmergencyContacts;
