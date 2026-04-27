// src/components/Header.jsx
import React, { useState, useRef } from 'react';
import { User, ChevronDown, LogOut, Settings, User as UserIcon } from 'lucide-react';
import Notifications from './Notifications';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Lottie from 'lottie-react';
import pawAnimation from '../assets/animation/Paw loading.json';
import { api } from '../utils/api';

const Header = ({ forceGuest = false }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();

  const user = forceGuest ? null : authUser;

  const handleLogout = () => {
    logout();
    toast.success('تم تسجيل الخروج بنجاح');
    navigate('/');
    setIsDropdownOpen(false);
  };

  const userMenuItems = [
    {
      id: 1,
      label: 'الملف الشخصي',
      icon: UserIcon,
      onClick: () => {
        if (user?.type === 'clinic') {
          navigate('/clinic-profile');
        } else {
          navigate('/owner-profile');
        }
        setIsDropdownOpen(false);
      }
    },
    {
      id: 2,
      label: 'الإعدادات',
      icon: Settings,
      onClick: () => {
        navigate('/settings');
        setIsDropdownOpen(false);
      }
    },
    {
      id: 3,
      label: 'تسجيل الخروج',
      icon: LogOut,
      onClick: handleLogout
    }
  ];

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 h-20 shadow-lg z-[1000] ${!user ? 'bg-[#1e3a5f]' : (user?.type === 'clinic' ? 'bg-blue-900' : 'bg-green-900')}`}>
      <div className="h-full px-2 sm:px-4 md:px-6 flex items-center justify-between">

        {/* Right Side: User Menu + Notifications */}
        <div className={`flex items-center space-x-2 sm:space-x-8 space-x-reverse ${user ? 'md:mr-40 mr-14 sm:mr-0' : ''}`}>
          {user ? (
            <>
              {/* User Menu */}
              <div className="flex items-center space-x-1 sm:space-x-3 space-x-reverse" ref={dropdownRef}>
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={`flex items-center space-x-1 sm:space-x-2 space-x-reverse p-1.5 sm:p-2 rounded-lg transition-colors duration-200 ${user?.type === 'clinic' ? 'hover:bg-blue-800' : 'hover:bg-green-800'}`}
                  >
                    <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center overflow-hidden ${user?.type === 'clinic' ? 'bg-blue-700' : 'bg-green-700'}`}>
                      {user?.profile_image || user?.image ? (
                        <img
                          src={api.getImageUrl(user.profile_image || user.image)}
                          alt={user?.name || 'User'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                      ) : null}
                      <User size={18} className="text-white" style={{ display: (user?.profile_image || user?.image) ? 'none' : 'block' }} />
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-white transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-[1001]">
                      <div className="py-1">
                        {userMenuItems.map((item) => {
                          const IconComponent = item.icon;
                          return (
                            <button
                              key={item.id}
                              onClick={item.onClick}
                              className={`w-full flex items-center space-x-3 space-x-reverse px-4 py-3 text-right hover:bg-gray-50 transition-colors duration-200 ${item.id === 3 ? 'border-t border-gray-200 mt-1 pt-3' : ''}`}
                            >
                              <IconComponent size={18} className={item.id === 3 ? 'text-red-500' : 'text-gray-600'} />
                              <span className={`text-sm font-medium ${item.id === 3 ? 'text-red-600' : 'text-gray-700'}`}>
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="hidden sm:flex items-center">
                  <span className="text-white text-xs sm:text-sm font-medium">
                    {user?.name || 'مستخدم'}
                  </span>
                </div>
              </div>
              <Notifications />
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              تسجيل الدخول
            </button>
          )}
        </div>

        {/* Left Side: Logo/Page Title */}
        <div className="flex items-center gap-1.5 pl-2 sm:pl-4">
          <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
            <Lottie animationData={pawAnimation} loop={true} />
          </div>
          <span className="text-white font-bold text-lg sm:text-xl md:text-2xl truncate max-w-[150px] sm:max-w-none">
            Palvet
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
