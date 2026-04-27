import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Stethoscope,
  Heart,
  Brain,
  Shield,
  Users,
  PawPrint,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  AlertTriangle,
  Clock,
  CheckCircle,
  Bell,
  ShoppingCart,
  Search,
  FileText,
  MessageSquare
} from 'lucide-react';

// Import images
import catdogImg from '../assets/landingpage/Catanddog.png';
import adoptionImg from '../assets/landingpage/adoption.jpeg';
import emergencyImg from '../assets/landingpage/emergency.jpg';
import onlineshoppingImg from '../assets/landingpage/onlineshopping.jpeg';
import reservationImg from '../assets/landingpage/reservation.jpg';
import bonesImg from '../assets/landingpage/bones.jpg';
import nerddogImg from '../assets/landingpage/nerddog.jpg.png';
import { Menu, X } from 'lucide-react';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Custom hook for scroll animations
  const useScrollAnimation = () => {
    useEffect(() => {
      const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      }, observerOptions);

      // Observe all elements with scroll-animate classes
      const animateClasses = [
        '.scroll-animate',
        '.scroll-animate-scale',
        '.scroll-animate-left',
        '.scroll-animate-right'
      ];

      animateClasses.forEach(className => {
        const elements = document.querySelectorAll(className);
        elements.forEach((el) => observer.observe(el));
      });

      return () => observer.disconnect();
    }, []);
  };

  useScrollAnimation();

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      <style>{`
        .scroll-animate {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .scroll-animate.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .scroll-animate-scale {
          opacity: 0;
          transform: scale(0.9);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .scroll-animate-scale.animate-in {
          opacity: 1;
          transform: scale(1);
        }
        
        .scroll-animate-left {
          opacity: 0;
          transform: translateX(50px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .scroll-animate-left.animate-in {
          opacity: 1;
          transform: translateX(0);
        }
        
        .scroll-animate-right {
          opacity: 0;
          transform: translateX(-50px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .scroll-animate-right.animate-in {
          opacity: 1;
          transform: translateX(0);
        }
        
        .stagger-1 { transition-delay: 0.1s; }
        .stagger-2 { transition-delay: 0.2s; }
        .stagger-3 { transition-delay: 0.3s; }
        .stagger-4 { transition-delay: 0.4s; }
        .stagger-5 { transition-delay: 0.5s; }
        .stagger-6 { transition-delay: 0.6s; }
      `}</style>

      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Action Buttons & Mobile Toggle (Right side in RTL) */}
            <div className="flex items-center gap-4 md:gap-6 lg:gap-8">
              <Link
                to="/login"
                className="bg-[#1e3a5f] text-white px-3 md:px-6 py-2 rounded-full hover:bg-[#2d5a8f] transition-colors text-[10px] sm:text-xs md:text-sm font-medium whitespace-nowrap"
              >
                تسجيل الدخول
              </Link>

              <Link
                to="/emergency-report?guest=true"
                className="bg-red-500 text-white px-3 md:px-6 py-2 rounded-full hover:bg-red-600 transition-colors flex items-center gap-1.5 md:gap-3 text-[10px] sm:text-xs md:text-sm font-medium shadow-md whitespace-nowrap"
              >
                <AlertTriangle size={12} className="md:w-4 md:h-4" />
                <span>طوارئ</span>
              </Link>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-1 sm:p-2 text-gray-600 hover:text-green-500 transition-colors"
              >
                {isMenuOpen ? <X size={20} className="sm:w-6 sm:h-6" /> : <Menu size={20} className="sm:w-6 sm:h-6" />}
              </button>
            </div>

            {/* Desktop Menu (Center) - Hidden on mobile */}
            <div className="hidden lg:flex items-center space-x-8 space-x-reverse text-sm font-medium">
              <a href="#home" className="text-gray-700 hover:text-green-500 transition-colors">الرئيسية</a>
              <a href="#services" className="text-gray-700 hover:text-green-500 transition-colors">الخدمات</a>
              <a href="#about" className="text-gray-700 hover:text-green-500 transition-colors">من نحن</a>
              <a href="#testimonials" className="text-gray-700 hover:text-green-500 transition-colors">آراء العملاء</a>
              <a href="#contact" className="text-gray-700 hover:text-green-500 transition-colors">اتصل بنا</a>
            </div>

            {/* Logo and Palvet (Left side in RTL) */}
            <div className="flex items-center mr-2 sm:mr-0">
              <div className="flex items-center space-x-2 space-x-reverse">
                <span className="text-xl sm:text-2xl font-bold text-gray-800">Palvet</span>
                <PawPrint className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 py-4 px-4 shadow-inner animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex flex-col space-y-4 text-center font-medium">
              <a href="#home" onClick={() => setIsMenuOpen(false)} className="py-2 text-gray-700 hover:text-green-500">الرئيسية</a>
              <a href="#services" onClick={() => setIsMenuOpen(false)} className="py-2 text-gray-700 hover:text-green-500">الخدمات</a>
              <a href="#about" onClick={() => setIsMenuOpen(false)} className="py-2 text-gray-700 hover:text-green-500">من نحن</a>
              <a href="#testimonials" onClick={() => setIsMenuOpen(false)} className="py-2 text-gray-700 hover:text-green-500">آراء العملاء</a>
              <a href="#contact" onClick={() => setIsMenuOpen(false)} className="py-2 text-gray-700 hover:text-green-500">اتصل بنا</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden" style={{ backgroundImage: `url(${bonesImg})`, backgroundRepeat: 'repeat', backgroundSize: '400px' }}>
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-white/80"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-right">
              <p className="text-[#1e3a5f] text-lg md:text-xl font-semibold mb-4 tracking-wide">
                أفضل رعاية للحيوانات الأليفة في مكان واحد
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                كل ما يحتاجه
                <span className="text-green-500 block mt-2 lg:mt-4">أليفك في مكان واحد</span>
              </h1>
              <p className="text-gray-700 text-base md:text-lg mb-8 leading-relaxed max-w-xl mx-auto lg:mr-0">
                منصة متكاملة تجمع جميع خدمات العناية بالحيوانات الأليفة.
                رعاية بيطرية متخصصة، حجز مواعيد سهل، متابعة صحية، تبني، ومساعد ذكي.
              </p>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Link
                  to="/register"
                  className="inline-flex items-center bg-[#1e3a5f] text-white px-8 py-4 rounded-full hover:bg-[#2d5a8f] transition-all transform hover:scale-105 font-medium shadow-lg"
                >
                  ابدأ الآن
                  <ArrowRight className="mr-2 rotate-180" size={20} />
                </Link>
                <a
                  href="#services"
                  className="inline-flex items-center bg-white text-[#1e3a5f] px-8 py-4 rounded-full hover:bg-gray-50 transition-all font-medium border-2 border-[#1e3a5f]"
                >
                  اكتشف المزيد
                </a>
              </div>
            </div>
            <div className="relative">
              <img
                src={catdogImg}
                alt="Dog and Cat"
                className="relative z-10 rounded-3xl shadow-2xl w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 scroll-animate">
            <h2 className="text-4xl font-bold text-[#1e3a5f] mb-4">ماذا نقدم</h2>
            <div className="w-24 h-1 bg-green-400 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr_1fr] gap-12 lg:gap-16 items-center">
            {/* Right Column (Visual Right in RTL) */}
            <div className="space-y-8 md:space-y-12 scroll-animate-right order-2 lg:order-1">
              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-green-400 rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">منصة متكاملة لرعاية الحيوانات</h3>
                  <p className="text-gray-600">يربط الموقع بين أصحاب الحيوانات والعيادات البيطرية والخدمات المرتبطة بالحيوانات في نظام واحد سهل الاستخدام.</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-[#1e3a5f] rounded-full flex items-center justify-center">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">إدارة السجلات الطبية</h3>
                  <p className="text-gray-600">يوفّر حفظ وتنظيم التقارير الطبية، الزيارات، التشخيصات، العلاجات، والتطعيمات لكل حيوان بشكل رقمي وآمن.</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-green-400 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">الإبلاغ عن الحالات الطارئة</h3>
                  <p className="text-gray-600">يتيح لأي مستخدم الإبلاغ عن حالة طارئة للحيوانات ليتم إشعار العيادات والمجتمع بسرعة.</p>
                </div>
              </div>
            </div>

            {/* Center Image */}
            <div className="flex justify-center scroll-animate-scale order-1 lg:order-2">
              <img
                src={nerddogImg}
                alt="Nerd Dog"
                className="w-full max-w-[340px] md:max-w-md lg:max-w-full h-auto object-contain transform hover:scale-110 transition-all duration-500 drop-shadow-2xl z-10"
              />
            </div>

            {/* Left Column (Visual Left in RTL) */}
            <div className="space-y-8 md:space-y-12 scroll-animate-left order-3">
              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-[#1e3a5f] rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">البحث عن العيادات والمتاجر</h3>
                  <p className="text-gray-600">يمكّن المستخدم من العثور على العيادات البيطرية ومتاجر مستلزمات الحيوانات بسهولة.</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-green-400 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">متجر إلكتروني للحيوانات</h3>
                  <p className="text-gray-600">يسمح بشراء منتجات الحيوانات وإدارة مخزون العيادات أو المتاجر.</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-right gap-4">
                <div className="flex-shrink-0 w-16 h-16 bg-[#1e3a5f] rounded-full flex items-center justify-center">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">مساعد ذكي (AI Assistant)</h3>
                  <p className="text-gray-600">يساعد المستخدمين بالإجابة عن الأسئلة الشائعة وتوجيههم داخل المنصة.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-[#1e3a5f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center scroll-animate stagger-1">
              <div className="flex flex-col items-center">
                <Users className="w-12 h-12 text-green-400 mb-3" />
                <div className="text-4xl font-bold text-white mb-2">2700</div>
                <div className="text-green-300 text-sm font-medium">عملاء سعداء</div>
              </div>
            </div>

            <div className="text-center scroll-animate stagger-2">
              <div className="flex flex-col items-center">
                <Stethoscope className="w-12 h-12 text-green-400 mb-3" />
                <div className="text-4xl font-bold text-white mb-2">2700</div>
                <div className="text-green-300 text-sm font-medium">موظفين سعداء</div>
              </div>
            </div>

            <div className="text-center scroll-animate stagger-3">
              <div className="flex flex-col items-center">
                <Heart className="w-12 h-12 text-green-400 mb-3" />
                <div className="text-4xl font-bold text-white mb-2">2700</div>
                <div className="text-green-300 text-sm font-medium">عيادات موثوقة</div>
              </div>
            </div>

            <div className="text-center scroll-animate stagger-4">
              <div className="flex flex-col items-center">
                <Calendar className="w-12 h-12 text-green-400 mb-3" />
                <div className="text-4xl font-bold text-white mb-2">2700</div>
                <div className="text-green-300 text-sm font-medium">عيادات متاحة</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 scroll-animate">
            <h2 className="text-4xl font-bold text-[#1e3a5f] mb-4">خدماتنا</h2>
            <div className="w-24 h-1 bg-green-400 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Service 1 - Reservation */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow scroll-animate-scale stagger-1">
              <div className="h-64 overflow-hidden">
                <img
                  src={reservationImg}
                  alt="حجز المواعيد"
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6 text-center">
                <h3 className="text-2xl font-bold text-green-500 mb-3">حجز المواعيد</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  احجز موعدك مع أفضل العيادات البيطرية بسهولة وسرعة من خلال منصتنا
                </p>
                <Link
                  to="/register"
                  className="inline-block bg-[#1e3a5f] text-white px-8 py-3 rounded-full hover:bg-[#2d5a8f] transition-colors font-medium"
                >
                  احجز الآن
                </Link>
              </div>
            </div>

            {/* Service 2 - Online Shopping */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow scroll-animate-scale stagger-2">
              <div className="h-64 overflow-hidden">
                <img
                  src={onlineshoppingImg}
                  alt="التسوق الإلكتروني"
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6 text-center">
                <h3 className="text-2xl font-bold text-green-500 mb-3">التسوق الإلكتروني</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  تسوق جميع مستلزمات حيوانك الأليف من طعام وألعاب ومنتجات العناية
                </p>
                <Link
                  to="/store"
                  className="inline-block bg-[#1e3a5f] text-white px-8 py-3 rounded-full hover:bg-[#2d5a8f] transition-colors font-medium"
                >
                  تسوق الآن
                </Link>
              </div>
            </div>

            {/* Service 3 - Adoption */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow scroll-animate-scale stagger-3">
              <div className="h-64 overflow-hidden">
                <img
                  src={adoptionImg}
                  alt="التبني"
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6 text-center">
                <h3 className="text-2xl font-bold text-green-500 mb-3">التبني</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  تبنى حيوان أليف محتاج وامنحه فرصة حياة جديدة مليئة بالحب والرعاية
                </p>
                <Link
                  to="/adoption"
                  className="inline-block bg-[#1e3a5f] text-white px-8 py-3 rounded-full hover:bg-[#2d5a8f] transition-colors font-medium"
                >
                  تبنى الآن
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Width Emergency Section */}
      <section id="about" className="relative py-20 bg-gradient-to-r from-gray-800 to-gray-900 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img
            src={emergencyImg}
            alt="Emergency"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-right scroll-animate-right">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                بلاغ عن حالة طارئة أو حيوان مفقود
              </h2>
              <p className="text-gray-200 text-lg mb-8 leading-relaxed mx-auto lg:mr-0">
                خدمات سريعة وموثوقة لكل من يحتاج:
              </p>
              <ul className="space-y-4 mb-8 text-right inline-block lg:block">

                <li className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <span className="text-gray-200">متابعة مستمرة بعد العلاج: لضمان تعافي الحيوان وسلامته.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <span className="text-gray-200">إشعارات لحظية: صاحب الحيوان والمجتمع يتلقون تحديثات فورية عن الحالة.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <span className="text-gray-200">مشاركة المجتمع: أي شخص يمكنه رؤية الحالة والمساعدة عند الحاجة.</span>
                </li>
              </ul>
              <div className="mt-8">
                <Link
                  to="/register"
                  className="inline-block bg-green-500 text-white px-8 py-4 rounded-full hover:bg-green-600 transition-all transform hover:scale-105 font-medium shadow-lg"
                >
                  اقرأ المزيد
                </Link>
              </div>
            </div>
            <div className="hidden lg:block scroll-animate-left">
              <img
                src={emergencyImg}
                alt="Pet Care"
                className="rounded-3xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 scroll-animate">
            <h2 className="text-4xl font-bold text-[#1e3a5f] mb-4">آراء عملائنا</h2>
            <div className="w-24 h-1 bg-green-400 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow scroll-animate stagger-1">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h4 className="font-bold text-gray-900 mb-2">أحمد محمد</h4>
                <p className="text-green-500 text-sm mb-4">صاحب حيوان أليف</p>
                <p className="text-gray-600 leading-relaxed">
                  "خدمة رائعة ومميزة! استطعت حجز موعد لقطتي بسهولة والطبيب كان محترف جداً. أنصح الجميع باستخدام المنصة."
                </p>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow scroll-animate stagger-2">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h4 className="font-bold text-gray-900 mb-2">فاطمة علي</h4>
                <p className="text-green-500 text-sm mb-4">صاحبة حيوان أليف</p>
                <p className="text-gray-600 leading-relaxed">
                  "المنصة سهلة الاستخدام وتوفر كل ما أحتاجه لرعاية كلبي. المتجر الإلكتروني يحتوي على كل المستلزمات بأسعار مناسبة."
                </p>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow scroll-animate stagger-3">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h4 className="font-bold text-gray-900 mb-2">خالد حسن</h4>
                <p className="text-green-500 text-sm mb-4">صاحب حيوان أليف</p>
                <p className="text-gray-600 leading-relaxed">
                  "تجربة ممتازة! المساعد الذكي ساعدني في تقييم حالة حيواني قبل الذهاب للعيادة. وفرت الكثير من الوقت والجهد."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#1e3a5f] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12 mb-12 text-center md:text-right">
            {/* Opening Hours */}
            <div className="text-white">
              <div className="flex flex-col md:flex-row items-center md:items-start md:gap-3 mb-6">
                <PawPrint className="w-12 h-12 text-green-400 mb-2 md:mb-0" />
                <div>
                  <h3 className="text-xl font-bold">ساعات العمل</h3>
                </div>
              </div>
              <div className="space-y-3 text-gray-300">
                <p className="flex flex-col md:flex-row items-center md:items-start gap-2">
                  <Clock className="w-5 h-5 text-green-400" />
                  <span>نحن متاحون لمساعدتك على مدار الساعة</span>
                </p>
                <p className="text-sm">السبت - الخميس: 08:00 ص - 08:00 م</p>
                <p className="text-sm">الجمعة: 09:00 ص - 05:00 م</p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="text-white">
              <h3 className="text-xl font-bold mb-6">معلومات الاتصال</h3>
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
                  <MapPin className="w-5 h-5 text-green-400 flex-shrink-0 md:mt-1" />
                  <div>
                    <p className="font-semibold mb-1">العنوان</p>
                    <p className="text-gray-300 text-sm">نابلس، فلسطين</p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
                  <Phone className="w-5 h-5 text-green-400 flex-shrink-0 md:mt-1" />
                  <div>
                    <p className="font-semibold mb-1">الهاتف</p>
                    <p className="text-gray-300 text-sm">+970 59 123 4567</p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
                  <Mail className="w-5 h-5 text-green-400 flex-shrink-0 md:mt-1" />
                  <div>
                    <p className="font-semibold mb-1">البريد الإلكتروني</p>
                    <p className="text-gray-300 text-sm">info@palvet.com</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="text-white sm:col-span-2 md:col-span-1">
              <h3 className="text-xl font-bold mb-6">روابط سريعة</h3>
              <div className="grid grid-cols-2 md:grid-cols-1 gap-2 md:space-y-3">
                <a href="#home" className="text-gray-300 hover:text-green-400 transition-colors">الرئيسية</a>
                <a href="#services" className="text-gray-300 hover:text-green-400 transition-colors">الخدمات</a>
                <a href="#about" className="text-gray-300 hover:text-green-400 transition-colors">من نحن</a>
                <a href="#testimonials" className="text-gray-300 hover:text-green-400 transition-colors">آراء العملاء</a>
                <Link to="/register" className="text-gray-300 hover:text-green-400 transition-colors">التسجيل</Link>
                <Link to="/login" className="text-gray-300 hover:text-green-400 transition-colors lg:hidden">الدخول</Link>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-600 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <PawPrint className="w-6 h-6 text-green-400" />
                <span className="text-xl font-bold text-white">Palvet</span>
              </div>
              <p className="text-gray-400 text-sm text-center">
                جميع الحقوق محفوظة © 2024 Palvet - منصة رعاية الحيوانات الأليفة
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
