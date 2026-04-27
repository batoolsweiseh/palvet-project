// src/components/Layout.jsx
import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const Layout = ({ children, fullWidth = false }) => {
  const { user } = useAuth();
  const location = useLocation();

  // A visitor who comes from the landing page should be treated as a guest
  // even if there's a background session, to prevent the "jump" into an account.
  const queryParams = new URLSearchParams(location.search);
  const isGuestMode = queryParams.get('guest') === 'true';
  const isLoggedIn = !!user && !isGuestMode;

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Header - Fixed at top */}
      <Header forceGuest={isGuestMode} />

      {/* Sidebar - Only show if logged in and not in guest mode */}
      {isLoggedIn && <Sidebar />}

      {/* Main Content - Proper spacing from header and sidebar */}
      <main className={`relative z-5 ${fullWidth ? 'pt-20' : 'pt-24'} ${isLoggedIn ? 'md:pr-40 lg:pr-40' : ''} pb-6 min-h-screen ${fullWidth ? '' : 'px-4 md:px-6'}`}>
        <div className={fullWidth ? '' : 'max-w-7xl mx-auto'}>
          <div className={fullWidth ? '' : 'pt-2'}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
