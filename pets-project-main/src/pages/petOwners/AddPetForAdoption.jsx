import React from 'react';
import Layout from '../../components/Layout';
import AddPetForAdoptionForm from '../../components/adoption/AddPetForAdoptionForm';
import { ArrowRight, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AddPetForAdoption = () => {
    const navigate = useNavigate();

    const handleSubmit = async (petData) => {
        try {
            // Get user ID from local storage
            const userData = JSON.parse(localStorage.getItem('userData') || localStorage.getItem('user') || '{}');
            const userId = userData.id;

            if (!userId) {
                throw new Error('User not logged in');
            }

            let imageUrl = null;

            // 1. Upload Image if exists
            if (petData.imageFile) {
                const formData = new FormData();
                formData.append('image', petData.imageFile);

                const uploadRes = await fetch('/api/shared/upload_image.php', {
                    method: 'POST',
                    body: formData
                });

                if (!uploadRes.ok) throw new Error('Failed to upload image');

                const uploadResult = await uploadRes.json();
                if (uploadResult.success) {
                    imageUrl = uploadResult.url;
                } else {
                    throw new Error(uploadResult.message || 'Image upload failed');
                }
            }

            // 2. Submit Pet Data
            const response = await fetch('/api/petOwner/adoption.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User-Id': userId.toString()
                },
                body: JSON.stringify({
                    ...petData,
                    image: imageUrl, // Use the uploaded URL
                    user_id: userId
                }),
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error('Failed to submit adoption request: ' + errText);
            }

            // Navigate back to adoption page after successful submission
            navigate('/adopt-animal');
        } catch (error) {
            console.error('Error submitting pet:', error);
            alert('حدث خطأ: ' + error.message);
            throw error;
        }
    };

    const handleCancel = () => {
        navigate('/adopt-animal');
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50/50" dir="rtl">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                    {/* Back Button */}
                    <button
                        onClick={() => navigate('/adopt-animal')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                    >
                        <ArrowRight size={20} />
                        <span className="font-medium">العودة إلى صفحة التبني</span>
                    </button>

                    {/* Header Section */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Heart className="text-green-600" size={32} />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-3">
                            ساعد حيواناً في إيجاد منزل جديد
                        </h1>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            إذا كان لديك حيوان أليف تبحث له عن منزل محب، يمكنك إضافته هنا. سنساعدك في إيجاد العائلة المناسبة التي ستوفر له الرعاية والحب.
                        </p>
                    </div>

                    {/* Info Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
                            <div className="text-2xl mb-2">📝</div>
                            <h3 className="font-bold text-blue-900 mb-1">املأ النموذج</h3>
                            <p className="text-xs text-blue-700">أدخل معلومات الحيوان بدقة</p>
                        </div>
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 text-center">
                            <div className="text-2xl mb-2">📸</div>
                            <h3 className="font-bold text-purple-900 mb-1">أضف صورة واضحة</h3>
                            <p className="text-xs text-purple-700">صورة جيدة تزيد فرص التبني</p>
                        </div>
                        <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-center">
                            <div className="text-2xl mb-2">❤️</div>
                            <h3 className="font-bold text-green-900 mb-1">انتظر التواصل</h3>
                            <p className="text-xs text-green-700">سنساعد في إيجاد العائلة المثالية</p>
                        </div>
                    </div>

                    {/* Form Component */}
                    <AddPetForAdoptionForm
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                    />

                    {/* Additional Info */}
                    <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-6">
                        <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                            <span>💡</span>
                            نصائح لزيادة فرص التبني
                        </h3>
                        <ul className="space-y-2 text-sm text-amber-800">
                            <li className="flex items-start gap-2">
                                <span className="text-amber-600 mt-0.5">•</span>
                                <span>استخدم صورة واضحة وجذابة للحيوان في بيئة مريحة</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-amber-600 mt-0.5">•</span>
                                <span>اكتب وصفاً صادقاً ومفصلاً عن شخصية الحيوان وعاداته</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-amber-600 mt-0.5">•</span>
                                <span>اذكر أي احتياجات خاصة أو شروط للتبني بوضوح</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-amber-600 mt-0.5">•</span>
                                <span>تأكد من تحديث حالة التطعيم والفحوصات الطبية</span>
                            </li>
                        </ul>
                    </div>

                </div>
            </div>
        </Layout>
    );
};

export default AddPetForAdoption;
