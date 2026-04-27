import React, { useState, useEffect } from 'react';
import palvetLogo from "../assets/images/palvet.png";
import {
  Home,
  PawPrint,
  MapPin,
  ShoppingBag,
  AlertCircle,
  Heart,
  Menu,
  Stethoscope,
  Package,
  BarChart3,
  Users,
  Brain,
  User as UserIcon,
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userType, setUserType] = useState('petowner');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const { getConsultationsCount } = useConsultation();
  const counts = getConsultationsCount();

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const user = JSON.parse(userData);
      setUserType(user.type || 'petowner');
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const guestItems = [
    { id: 1, name: 'الرئيسية', icon: Home, path: '/' },
    { id: 2, name: 'حالة طارئة', icon: AlertCircle, path: '/emergency-report' },
    { id: 3, name: 'المتجر', icon: ShoppingBag, path: '/store' },
    { id: 4, name: 'المساعد الذكي', icon: Brain, path: '/ai-assistant' },
  ];

  const petOwnerItems = [
    { id: 1, name: 'الصفحة الرئيسية', icon: Home, path: '/home' },
    { id: 2, name: 'حيواناتي', icon: PawPrint, path: '/my-animals' },
    { id: 3, name: 'العيادات البيطرية', icon: MapPin, path: '/nearby-clinics' },
    { id: 4, name: 'المتجر', icon: ShoppingBag, path: '/store' },
    { id: 5, name: 'حالة طارئة', icon: AlertCircle, path: '/emergency-report' },
    { id: 6, name: 'تبنى حيوان', icon: Heart, path: '/adopt-animal' },
    { id: 7, name: 'طلبات التبني', icon: Users, path: '/adoption-requests' },
    { id: 8, name: 'الاستشارات', icon: MessageSquare, path: '/my-consultations' }
  ];

  const clinicOwnerItems = [
    { id: 1, name: 'لوحة التحكم', icon: Home, path: '/clinic-home' },

    { id: 3, name: 'ملف العيادة', icon: Stethoscope, path: '/clinic-profile' },
    { id: 4, name: 'المخزون', icon: Package, path: '/clinic-inventory' },
    { id: 5, name: 'التقارير', icon: BarChart3, path: '/clinic-analytics' },
    { id: 6, name: 'الطوارئ', icon: AlertCircle, path: '/clinic-emergencies' },
    { id: 7, name: 'الإعلانات', icon: ImageIcon, path: '/clinic-ads' },
    { id: 8, name: 'الاستشارات', icon: MessageSquare, path: '/clinic-consultations' }
  ];

  const sharedItems = [
    { id: 99, name: 'المساعد الذكي', icon: Brain, path: '/ai-assistant' }
  ];

  const menuItems = !isLoggedIn
    ? guestItems
    : userType === 'clinic'
      ? clinicOwnerItems
      : [...petOwnerItems, ...sharedItems];

  const handleItemClick = (path) => {
    navigate(path);
    if (window.innerWidth < 768) setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Menu Button - Moved into header area */}
      <button
        className="md:hidden fixed top-[18px] right-4 z-[1101] p-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl border border-white/30 transition-all active:scale-95 shadow-sm"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Menu size={24} className="text-white" />
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-[1099]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 right-0 h-full bg-white z-[1100]
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        md:translate-x-0
        w-40 shadow-xl border-l border-gray-200
        flex flex-col overflow-y-auto
      `}>
        {/* Logo and User Type */}
        <div className="flex flex-col items-center py-5 border-b border-gray-100">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center shadow-md overflow-hidden mb-2">
            <img src={palvetLogo} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div className={`
            px-2 py-1 rounded-full text-xs font-medium
            ${!isLoggedIn
              ? 'bg-gray-100 text-gray-600'
              : userType === 'clinic' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}
          `}>
            {!isLoggedIn ? 'زائر' : (userType === 'clinic' ? 'عيادة' : 'حيوانات')}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 space-y-3 mt-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const active = isActive(item.path);
            const isClinic = userType === 'clinic';


            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.path)}
                className={`
                  w-full flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl
                  transition-all duration-300 ease-in-out group relative
                  ${active
                    ? isClinic
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-200'
                      : 'bg-green-500 text-white shadow-lg shadow-green-200'
                    : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                  }
                `}
              >
                <div className="relative">
                  <IconComponent size={20} className={`${active ? 'text-white' : 'text-gray-600'}`} />
                  {item.name === 'الاستشارات' && (isClinic ? counts.pending : (counts.total > 0 && !active)) > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] items-center justify-center text-white font-bold">
                        {isClinic ? counts.pending : counts.total}
                      </span>
                    </span>
                  )}
                </div>
                <span className={`text-xs font-medium text-center leading-tight ${active ? 'text-white' : 'text-gray-700'}`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </nav>



      </div>
    </>
  );
};

export default Sidebar;
