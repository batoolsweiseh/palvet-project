// src/components/FloatingChatbot.jsx (Animated Version)
import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FloatingChatbot = () => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const handleChatbotClick = () => {
    navigate('/ai-assistant');
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* Tooltip */}
      {isHovered && (
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
          مساعد الذكاء الاصطناعي
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
      
      {/* Chatbot Button */}
      <button
        onClick={handleChatbotClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="w-14 h-14 bg-blue-500 hover:bg-blue-600 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 group"
        aria-label="AI Assistant"
      >
        <MessageCircle size={24} className="text-white" />
        
        {/* Pulsing Animation */}
        <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75 group-hover:opacity-100"></div>
      </button>
    </div>
  );
};

export default FloatingChatbot;
