import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Check, X, MessageSquare, Calendar, Phone, Mail, User, Trash2 } from 'lucide-react';
import Layout from '../../components/Layout';
import PetLoading from '../../components/ui/PetLoading';
import RequesterProfileModal from '../../components/adoption/RequesterProfileModal';
import { api } from '../../utils/api';

const AdoptionRequests = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('incoming'); // 'incoming' | 'outgoing'
    const [actionModal, setActionModal] = useState(null); // { id, type: 'accepted' | 'rejected', name }
    const [responseMessage, setResponseMessage] = useState('');
    const [selectedRequesterId, setSelectedRequesterId] = useState(null);

    const getPetImage = (imagePath) => {
        return api.getImageUrl(imagePath) || '/pets-project/assets/images/default.png';
    };

    useEffect(() => {
        if (user && user.id) {
            fetchRequests();
            fetchMyApplications();
        }
    }, [user]);

    const fetchRequests = async () => {
        try {
            const data = await api.get('/petOwner/adoption.php?action=list_requests');
            setRequests(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching requests:', error);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyApplications = async () => {
        try {
            const data = await api.get('/petOwner/adoption.php?action=list_my_applications');
            setMyApplications(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching my applications:', error);
            setMyApplications([]);
        }
    };

    const handleAction = (request, type) => {
        setActionModal({ id: request.id, type, name: request.requester_name, pet: request.pet_name });
        setResponseMessage(type === 'accepted' ? 'مبارك! يسعدنا قبول طلبك.' : 'نعتذر، ولكن الحيوان لم يعد متاحاً للتبني.');
    };

    const submitResponse = async () => {
        if (!actionModal) return;

        try {
            const data = await api.post('/petOwner/adoption.php?action=respond', {
                request_id: actionModal.id,
                status: actionModal.type,
                response_message: responseMessage,
                owner_id: user.id
            });

            toast.success(actionModal.type === 'accepted' ? 'تم قبول الطلب بنجاح' : 'تم رفض الطلب');
            fetchRequests(); // Refresh list
            setActionModal(null);
        } catch (error) {
            toast.error(error.message || 'فشل الاتصال بالخادم');
        }
    };

    const handleDelete = async (requestId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.')) return;

        try {
            await api.delete(`/petOwner/adoption.php?action=delete_request&id=${requestId}`);
            toast.success('تم حذف الطلب بنجاح');
            fetchRequests();
            fetchMyApplications();
        } catch (error) {
            toast.error('حدث خطأ أثناء الحذف');
        }
    };

    if (loading) return (
        <Layout>
            <PetLoading message="جاري تحميل طلبات التبني..." />
        </Layout>
    );

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 py-8">
                <header className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">طلبات التبني</h1>
                    <p className="text-gray-500">إدارة طلبات التبني الواردة والمرسلة</p>
                </header>

                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-xl mb-6 w-fit">
                    <button
                        onClick={() => setActiveTab('incoming')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'incoming'
                            ? 'bg-white text-green-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        الطلبات الواردة
                    </button>
                    <button
                        onClick={() => setActiveTab('outgoing')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'outgoing'
                            ? 'bg-white text-green-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        طلباتي المرسلة
                    </button>
                </div>

                {activeTab === 'incoming' ? (
                    /* Incoming Requests Logic */
                    requests.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MessageSquare className="text-gray-400" size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد طلبات واردة</h3>
                            <p className="text-gray-500">سوف تظهر طلبات التبني هنا عندما يقوم شخص بتقديم طلب لحيواناتك.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.map(request => (
                                <div key={request.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
                                    {request.status !== 'pending' && (
                                        <div className={`absolute top-0 left-0 w-1 h-full ${(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved') ? 'bg-green-500' : 'bg-red-500'}`} />
                                    )}

                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* Pet Info */}
                                        <div className="flex items-start gap-4 md:w-1/3 border-b md:border-b-0 md:border-l border-gray-100 pb-4 md:pb-0 md:pl-4">
                                            <img
                                                src={getPetImage(request.image)}
                                                alt={request.pet_name}
                                                className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                                            />
                                            <div>
                                                <span className="text-xs font-medium text-gray-500 mb-1 block">طلب تبني لـ</span>
                                                <h3 className="font-bold text-gray-900">{request.pet_name}</h3>
                                                <span className="text-sm text-green-600 bg-green-50 px-2 py-0.5 rounded-full inline-block mt-1">
                                                    {request.species}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Adopter Info */}
                                        <div className="flex-1 space-y-3">
                                            <button
                                                onClick={() => setSelectedRequesterId(request.requester_id)}
                                                className="flex items-center gap-2 text-gray-900 font-bold hover:text-green-600 transition-colors group/user text-right"
                                                title="عرض الملف الشخصي"
                                            >
                                                <div className="p-1 bg-gray-100 rounded-full group-hover/user:bg-green-100 transition-colors">
                                                    <User size={16} className="text-gray-500 group-hover/user:text-green-600" />
                                                </div>
                                                <span className="underline decoration-dotted decoration-gray-300 underline-offset-4 group-hover/user:decoration-green-400">
                                                    {request.requester_name}
                                                </span>
                                            </button>

                                            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Phone size={14} />
                                                    <span dir="ltr">{request.requester_phone}</span>
                                                </div>
                                                {request.requester_email && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail size={14} />
                                                        {request.requester_email}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-1.5 text-gray-400">
                                                    <Calendar size={14} />
                                                    {new Date(request.created_at).toLocaleDateString('ar-EG')}
                                                </div>
                                            </div>

                                            {request.message && (
                                                <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-700 mt-2">
                                                    <span className="font-bold block text-xs text-gray-400 mb-1">رسالة المتقدم:</span>
                                                    "{request.message}"
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        {request.status === 'pending' ? (
                                            <div className="flex md:flex-col gap-2 justify-center min-w-[120px]">
                                                <button
                                                    onClick={() => handleAction(request, 'accepted')}
                                                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <Check size={16} />
                                                    قبول
                                                </button>
                                                <button
                                                    onClick={() => handleAction(request, 'rejected')}
                                                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-50 hover:text-red-600 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <X size={16} />
                                                    رفض
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-2 items-center justify-center min-w-[120px]">
                                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 ${(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved')
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved') ? <Check size={14} /> : <X size={14} />}
                                                    {(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved') ? 'مقبول' : 'مرفوض'}
                                                </span>

                                                <button
                                                    onClick={() => handleDelete(request.id)}
                                                    className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                                                    title="حذف الطلب"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {request.owner_response && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 text-sm">
                                            <span className="font-bold text-gray-900">ردك: </span>
                                            <span className="text-gray-600">{request.owner_response}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    /* Outgoing Requests Logic (My Applications) */
                    myApplications.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <User className="text-gray-400" size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">لم تقدم أي طلبات</h3>
                            <p className="text-gray-500">عندما تقدم طلبات لتبني حيوانات، ستظهر هنا.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {myApplications.map(request => (
                                <div key={request.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
                                    {request.status !== 'pending' && (
                                        <div className={`absolute top-0 left-0 w-1 h-full ${request.status.toLowerCase() === 'accepted' ? 'bg-green-500' : 'bg-red-500'}`} />
                                    )}

                                    <div className="flex flex-col md:flex-row gap-6">
                                        <div className="flex items-start gap-4 flex-1">
                                            <img
                                                src={getPetImage(request.image)}
                                                alt={request.pet_name}
                                                className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                                            />
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-lg">{request.pet_name}</h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                        {request.species}
                                                    </span>
                                                    <span className="text-sm text-gray-400 flex items-center gap-1">
                                                        <Calendar size={12} />
                                                        {new Date(request.created_at).toLocaleDateString('ar-EG')}
                                                    </span>
                                                </div>
                                                {request.message && (
                                                    <p className="mt-2 text-sm text-gray-600">
                                                        <span className="font-medium text-gray-900">رسالتك: </span>
                                                        {request.message}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end justify-center gap-3">
                                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 ${(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved')
                                                ? 'bg-green-100 text-green-700'
                                                : request.status.toLowerCase() === 'rejected'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved') ? <Check size={14} /> :
                                                    request.status.toLowerCase() === 'rejected' ? <X size={14} /> :
                                                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />}

                                                {(request.status.toLowerCase() === 'accepted' || request.status.toLowerCase() === 'approved') ? 'مقبول' :
                                                    request.status.toLowerCase() === 'rejected' ? 'مرفوض' :
                                                        'قيد الانتظار'}
                                            </span>

                                            <button
                                                onClick={() => handleDelete(request.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg flex items-center gap-1 text-sm group"
                                            >
                                                <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                                                <span>حذف الطلب</span>
                                            </button>
                                        </div>
                                    </div>

                                    {request.owner_response && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 text-sm bg-gray-50 rounded-lg p-3">
                                            <span className="font-bold text-gray-900 block mb-1">رد المالك: </span>
                                            <span className="text-gray-700">{request.owner_response}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Action Response Modal */}
            {actionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl animate-scale-up">
                        <h3 className={`text-xl font-bold mb-2 ${actionModal.type === 'accepted' ? 'text-green-600' : 'text-red-600'
                            }`}>
                            {actionModal.type === 'accepted' ? 'قبول طلب التبني' : 'رفض طلب التبني'}
                        </h3>
                        <p className="text-gray-600 mb-6">
                            نود إرسال رسالة قصيرة لـ <span className="font-bold text-gray-900">{actionModal.name}</span> بخصوص طلب تبني <span className="font-bold text-gray-900">{actionModal.pet}</span>.
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">نص الرسالة</label>
                            <textarea
                                value={responseMessage}
                                onChange={(e) => setResponseMessage(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none resize-none h-32"
                                placeholder="اكتب رسالتك هنا..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={submitResponse}
                                className={`flex-1 py-3 px-6 rounded-xl text-white font-bold transition-all shadow-lg shadow-opacity-20 ${actionModal.type === 'accepted'
                                    ? 'bg-green-600 hover:bg-green-700 shadow-green-200'
                                    : 'bg-red-600 hover:bg-red-700 shadow-red-200'
                                    }`}
                            >
                                {actionModal.type === 'accepted' ? 'تأكيد القبول' : 'تأكيد الرفض'}
                            </button>
                            <button
                                onClick={() => setActionModal(null)}
                                className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Requester Profile Modal */}
            <RequesterProfileModal
                userId={selectedRequesterId}
                isOpen={!!selectedRequesterId}
                onClose={() => setSelectedRequesterId(null)}
            />
        </Layout>
    );
};

export default AdoptionRequests;
