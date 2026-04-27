// src/components/dashboard/PetAdvicesBanner.jsx
import React, { useState, useEffect } from 'react';
import { Heart, ChevronRight, ChevronLeft } from 'lucide-react';

const PetAdvicesBanner = () => {
  const [currentAdvice, setCurrentAdvice] = useState(0);

  const advices = [
    {
      id: 1,
      title: 'العناية بالكلاب في الصيف',
      description: 'وفر الماء البارد والظل لكلبك في الأيام الحارة',
      image: '🐕',
      category: 'عناية'
    },
    {
      id: 2,
      title: 'التغذية الصحية للقطط',
      description: 'طعام غني بالبروتين ومناسب للعمر',
      image: '🐈',
      category: 'تغذية'
    },
    {
      id: 3,
      title: 'تمارين الحيوانات',
      description: '30 دقيقة مشي يومي للحفاظ على الصحة',
      image: '🏃‍♂️',
      category: 'رياضة'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAdvice((prev) => (prev + 1) % advices.length);
    }, 20000);
    return () => clearInterval(interval);
  }, [advices.length]);

  const current = advices[currentAdvice];

  return (
    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-sm p-4 text-white relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Heart size={16} />
            <span className="text-sm font-medium">نصائح</span>
          </div>
          <div className="flex space-x-1 space-x-reverse">
            <button onClick={() => setCurrentAdvice((prev) => (prev - 1 + advices.length) % advices.length)} className="p-1 bg-white bg-opacity-20 rounded">
              <ChevronRight size={14} />
            </button>
            <button onClick={() => setCurrentAdvice((prev) => (prev + 1) % advices.length)} className="p-1 bg-white bg-opacity-20 rounded">
              <ChevronLeft size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="text-3xl">{current.image}</div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 space-x-reverse mb-1">
              <span className="bg-white bg-opacity-20 px-2 py-0.5 rounded text-xs">{current.category}</span>
            </div>
            <h4 className="text-sm font-bold mb-1 leading-tight">{current.title}</h4>
            <p className="text-white text-opacity-90 text-xs leading-relaxed">{current.description}</p>
          </div>
        </div>

        <div className="flex justify-center space-x-1 space-x-reverse mt-3">
          {advices.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentAdvice(index)}
              className={`w-1.5 h-1.5 rounded-full ${
                index === currentAdvice ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PetAdvicesBanner;
