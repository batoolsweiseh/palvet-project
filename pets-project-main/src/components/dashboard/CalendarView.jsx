// src/components/dashboard/CalendarView.jsx
import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Calendar as CalendarIcon, MoreHorizontal } from 'lucide-react';

const CalendarView = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

  // Mock events data
  const events = {
    15: [
      { id: 1, type: 'appointment', title: 'تطعيم ريكس', time: '10:00 ص', clinic: 'رويال' },
      { id: 2, type: 'reminder', title: 'دواء لونا', time: '08:00 ص' }
    ],
    18: [
      { id: 3, type: 'appointment', title: 'فحص لونا', time: '03:00 م', clinic: 'الحيوان السعيد' }
    ],
    20: [
      { id: 4, type: 'appointment', title: 'استشارة ماكس', time: '11:30 ص', clinic: 'الرفق' }
    ],
    22: [
      { id: 5, type: 'reminder', title: 'شراء طعام', time: '06:00 م' }
    ],
    25: [
      { id: 6, type: 'appointment', title: 'كشف دوري', time: '09:00 ص', clinic: 'رويال' }
    ]
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
  };

  const getEventColor = (type) => {
    switch (type) {
      case 'appointment': return 'bg-blue-500';
      case 'reminder': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const today = new Date();

    const daysArray = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      daysArray.push(<div key={`empty-${i}`} className="min-h-[80px] p-2 border border-gray-100"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = today.getDate() === day && 
                     today.getMonth() === currentDate.getMonth() && 
                     today.getFullYear() === currentDate.getFullYear();
      
      const dayEvents = events[day] || [];

      daysArray.push(
        <div
          key={day}
          className={`min-h-[80px] p-2 border border-gray-100 transition-all hover:bg-gray-50 ${
            isToday ? 'bg-blue-50 border-blue-200' : ''
          }`}
        >
          {/* Day Number */}
          <div className={`flex items-center justify-between mb-1 ${
            isToday ? 'text-blue-600' : 'text-gray-700'
          }`}>
            <span className={`text-sm font-medium ${
              isToday ? 'bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center' : ''
            }`}>
              {day}
            </span>
            {dayEvents.length > 0 && (
              <MoreHorizontal size={14} className="text-gray-400" />
            )}
          </div>

          {/* Events */}
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event) => (
              <div
                key={event.id}
                className={`text-xs p-1 rounded text-white ${getEventColor(event.type)}`}
                title={`${event.title} - ${event.time}`}
              >
                <div className="font-medium truncate">{event.title}</div>
                <div className="text-white text-opacity-90 truncate">
                  {event.time} {event.clinic ? `- ${event.clinic}` : ''}
                </div>
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500 text-center">
                +{dayEvents.length - 2} أكثر
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-7 gap-0 border border-gray-200 rounded-lg overflow-hidden bg-white">
        {/* Day Headers */}
        {days.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-600 bg-gray-50 py-3 border-b border-gray-200">
            {day}
          </div>
        ))}
        {daysArray}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="p-2 bg-blue-100 rounded-xl">
            <CalendarIcon className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">التقويم</h2>
            <p className="text-gray-500 text-sm">عرض المواعيد والتذكيرات</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mb-6 bg-gray-50 rounded-xl p-2">
        <button
          onClick={() => navigateMonth(-1)}
          className="p-2 hover:bg-white rounded-lg transition-all transform hover:scale-105"
        >
          <ChevronRight size={20} className="text-gray-600" />
        </button>
        
        <h3 className="text-lg font-semibold text-gray-800 px-4">
          {months[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        
        <button
          onClick={() => navigateMonth(1)}
          className="p-2 hover:bg-white rounded-lg transition-all transform hover:scale-105"
        >
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
      </div>

      {/* Calendar */}
      <div className="mb-4">
        {renderCalendar()}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 space-x-reverse text-xs">
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <span className="text-gray-600">مواعيد</span>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-3 h-3 bg-orange-500 rounded"></div>
          <span className="text-gray-600">تذكيرات</span>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-3 h-3 bg-blue-100 rounded border border-blue-300"></div>
          <span className="text-gray-600">اليوم</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
