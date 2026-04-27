// src/pages/Settings.jsx
import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Lock, Trash2, ShieldCheck, AlertCircle, Loader2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Password State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('كلمات السر الجديدة غير متطابقة');
    }

    try {
      setIsLoading(true);
      const response = await api.post('/auth/change-password.php', {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword
      });

      if (response.success) {
        toast.success('تم تغيير كلمة السر بنجاح');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(response.message || 'فشل تغيير كلمة السر');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تغيير كلمة السر');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setIsLoading(true);
      const response = await api.post('/auth/delete-account.php', {
        user_id: user.id
      });

      if (response.success) {
        toast.success('تم حذف الحساب بنجاح');
        logout();
        navigate('/login');
      } else {
        toast.error(response.message || 'فشل حذف الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف الحساب');
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">الإعدادات</h1>
            <p className="text-lg text-gray-600">إدارة أمان حسابك وخيارات الخصوصية</p>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all hover:shadow-2xl">
            <div className="p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                  <Lock size={24} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">تغيير كلمة السر</h2>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة السر الحالية</label>
                    <input
                      type="password"
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                      placeholder="••••••••"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">كلمة السر الجديدة</label>
                      <input
                        type="password"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                        placeholder="••••••••"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">تأكيد كلمة السر</label>
                      <input
                        type="password"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                        placeholder="••••••••"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                  تحديث كلمة السر
                </button>
              </form>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 rounded-2xl border border-red-100 overflow-hidden">
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-red-100 rounded-xl text-red-600">
                  <AlertCircle size={24} />
                </div>
                <h2 className="text-2xl font-bold text-red-800">منطقة الخطر</h2>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <p className="text-lg font-bold text-red-900">حذف الحساب نهائياً</p>
                  <p className="text-red-700 text-sm">بمجرد حذف حسابك، سيتم حذف جميع بياناتك نهائياً ولا يمكن استعادتها.</p>
                </div>

                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all flex items-center gap-2 active:scale-95 shadow-lg shadow-red-200"
                >
                  <Trash2 size={20} />
                  حذف حسابي
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl space-y-6 text-center scale-in duration-200">
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={40} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-gray-900">هل أنت متأكد؟</h3>
                <p className="text-gray-600 leading-relaxed">
                  هذا الإجراء لا يمكن الرجوع عنه. سيتم حذف جميع سجلاتك ومواعيدك وبيانات حيواناتك للابد.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={isLoading}
                  className="w-full py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={24} /> : 'نعم، احذف حسابي'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="w-full py-4 bg-gray-100 text-gray-800 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                >
                  تراجع
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Settings;

