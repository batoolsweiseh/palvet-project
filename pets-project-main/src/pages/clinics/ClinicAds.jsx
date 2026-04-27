import React, { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import Layout from '../../components/Layout';
import { Trash2, Plus, Eye, EyeOff, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ClinicAds = () => {
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newAd, setNewAd] = useState({ title: '', image: '', link: '', status: 'active' });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchAds();
    }, []);

    const fetchAds = async () => {
        try {
            const data = await api.get('/clinic/ads.php?manage=1'); // Add param to trigger management mode
            setAds(Array.isArray(data.data) ? data.data : data || []);
        } catch (error) {
            console.error('Failed to fetch ads', error);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await api.upload('/shared/upload_image.php', formData);
            if (response.success) {
                setNewAd(prev => ({ ...prev, image: response.url }));
                toast.success('تم رفع الصورة بنجاح');
            } else {
                toast.error('فشل رفع الصورة');
            }
        } catch (error) {
            console.error(error);
            toast.error('حدث خطأ أثناء الرفع');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newAd.image || !newAd.title) {
            toast.error('الصورة والعنوان مطلوبان');
            return;
        }

        try {
            await api.post('/clinic/ads.php', newAd);
            toast.success('تم إنشاء الإعلان بنجاح');
            setShowModal(false);
            setNewAd({ title: '', image: '', link: '', status: 'active' });
            fetchAds();
        } catch (error) {
            console.error(error);
            toast.error('فشل إنشاء الإعلان');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('هل أنت متأكد من حذف هذا الإعلان؟')) return;
        try {
            await api.delete('/clinic/ads.php', id);
            setAds(prev => prev.filter(ad => ad.id !== id));
            toast.success('تم حذف الإعلان');
        } catch (error) {
            toast.error('فشل الحذف');
        }
    };

    const toggleStatus = async (ad) => {
        const newStatus = ad.status === 'active' ? 'inactive' : 'active';
        try {
            await api.put(`/clinic/ads.php?id=${ad.id}`, { status: newStatus });
            setAds(prev => prev.map(a => a.id === ad.id ? { ...a, status: newStatus } : a));
            toast.success('تم تحديث الحالة');
        } catch (error) {
            toast.error('فشل التحديث');
        }
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
                <div className="max-w-6xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">إدارة الإعلانات</h1>
                            <p className="text-gray-600 mt-2">تحكم في اللافتات الإعلانية التي تظهر في المتجر</p>
                        </div>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                        >
                            <Plus size={20} />
                            إضافة إعلان جديد
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center py-12">جاري التحميل...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {ads.map(ad => (
                                <div key={ad.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group">
                                    <div className="relative h-48 bg-gray-100">
                                        <img src={api.getImageUrl(ad.image_url)} alt={ad.title} className="w-full h-full object-cover" />
                                        <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${ad.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {ad.status === 'active' ? 'نشط' : 'غير نشط'}
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-bold text-gray-800 mb-1">{ad.title}</h3>
                                        {ad.link && (
                                            <div className="flex items-center gap-1 text-sm text-blue-600 mb-4">
                                                <LinkIcon size={14} />
                                                <a href={ad.link} target="_blank" rel="noopener noreferrer" className="truncate block max-w-xs">{ad.link}</a>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                                            <button
                                                onClick={() => toggleStatus(ad)}
                                                className={`p-2 rounded-lg transition-colors ${ad.status === 'active' ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'
                                                    }`}
                                                title={ad.status === 'active' ? 'إيقاف' : 'تفعيل'}
                                            >
                                                {ad.status === 'active' ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(ad.id)}
                                                className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {ads.length === 0 && (
                                <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                                    <ImageIcon size={48} className="mx-auto text-gray-300 mb-4" />
                                    <h3 className="text-gray-500 font-medium">لا توجد إعلانات حالياً</h3>
                                    <p className="text-gray-400 text-sm mt-1">ابدأ بإضافة إعلانك الأول ليظهر للمستخدمين</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Create Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95">
                            <h2 className="text-xl font-bold mb-6">إضافة إعلان جديد</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان الإعلان</label>
                                    <input
                                        type="text"
                                        value={newAd.title}
                                        onChange={e => setNewAd({ ...newAd, title: e.target.value })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="مثال: خصم 50% على الأغذية"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">رابط (اختياري)</label>
                                    <input
                                        type="url"
                                        value={newAd.link}
                                        onChange={e => setNewAd({ ...newAd, link: e.target.value })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">صورة الإعلان</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                        <input
                                            type="file"
                                            onChange={handleImageUpload}
                                            accept="image/*"
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        {uploading ? (
                                            <div className="text-sm text-gray-500">جاري الرفع...</div>
                                        ) : newAd.image ? (
                                            <img src={api.getImageUrl(newAd.image)} alt="Preview" className="h-32 mx-auto object-contain" />
                                        ) : (
                                            <div className="text-gray-500 flex flex-col items-center">
                                                <ImageIcon size={24} className="mb-2" />
                                                <span className="text-sm">اضغط لاختيار صورة</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                    >
                                        إلغاء
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={uploading}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        حفظ ونشر
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ClinicAds;
