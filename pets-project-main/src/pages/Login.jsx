import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, PawPrint, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import toast from 'react-hot-toast';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('petowner');

  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      console.log("Attempting login with Supabase:", formData.email);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        toast.error(error.message || "فشل تسجيل الدخول");
        return;
      }

      // Fetch user profile from profiles table to get user type and other metadata
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) {
        console.error("Profile fetch error:", profileError);
        toast.error("فشل في الحصول على بيانات الملف الشخصي.");
        return;
      }

      const type = profile.type || 'petowner';

      // Check if user type matches selected type
      if (type !== userType) {
        toast.error(`هذا الحساب مسجل كـ ${type === 'clinic' ? 'عيادة' : 'مالك حيوان'}. يرجى اختيار النوع الصحيح.`);
        return;
      }

      const userData = {
        id: profile.id,
        name: profile.full_name || profile.name,
        email: data.user.email,
        type: type,
        relatedId: profile.related_id,
        image: profile.image || profile.avatar_url,
        profile_image: profile.image || profile.avatar_url
      };

      login(userData, data.session.access_token);
      toast.success("تم تسجيل الدخول بنجاح");

      if (userType === 'clinic') {
        navigate("/clinic-home");
      } else {
        navigate("/home");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("حدث خطأ أثناء الاتصال بالخادم: " + error.message);
    }
  };

  const handleGoHome = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-8 sm:py-12 sm:px-6 lg:px-8 relative" dir="rtl" >

      {/* Floating Back to Home Button */}
      <button
        onClick={handleGoHome}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2 py-1.5 px-3 sm:py-2 sm:px-4 bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-all duration-200 hover:bg-gray-50 group z-50"
      >
        <span className="text-xs sm:text-sm font-medium text-gray-700">الصفحة الرئيسية</span>
        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500 group-hover:text-gray-700 transform rotate-180" />
      </button>

      <div className="mt-24 sm:mt-0 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <PawPrint className="w-12 h-12 text-blue-600" />
        </div>
        <h2 className="mt-4 sm:mt-6 text-center text-2xl sm:text-3xl font-extrabold text-gray-900 px-4">
          تسجيل الدخول إلى حسابك
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          أو{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-6 px-4 shadow-sm sm:shadow sm:rounded-lg sm:px-10">

          {/* User Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              نوع الحساب
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUserType('petowner')}
                role="radio"
                aria-checked={userType === 'petowner'}
                className={`py-2 px-2 sm:px-3 border rounded-md text-[13px] sm:text-sm font-medium transition-all ${userType === 'petowner'
                  ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
              >
                مالك حيوان أليف
              </button>
              <button
                type="button"
                onClick={() => setUserType('clinic')}
                role="radio"
                aria-checked={userType === 'clinic'}
                className={`py-2 px-2 sm:px-3 border rounded-md text-[13px] sm:text-sm font-medium transition-all ${userType === 'clinic'
                  ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
              >
                عيادة بيطرية
              </button>
            </div>
          </div>

          {/* FORM */}
          <form className="space-y-6" onSubmit={handleSubmit}>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                البريد الإلكتروني
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ادخل بريدك الإلكتروني"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                كلمة المرور
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 pr-10"
                  placeholder="ادخل كلمة المرور"
                />
                <button
                  type="button"
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="mr-2 block text-sm text-gray-900">
                  تذكرني
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  نسيت كلمة المرور؟
                </a>
              </div>
            </div>

            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              تسجيل الدخول
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ليس لديك حساب؟</span>
              </div>
            </div>

            <div className="mt-6">
              <Link
                to="/register"
                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md text-sm text-gray-700 bg-white hover:bg-gray-50"
              >
                إنشاء حساب جديد
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
