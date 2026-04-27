import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

const CalendarWidget = ({ appointments = [] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const daysInMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const firstDayOfMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const monthNames = [
        "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ];

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const renderCalendarDays = () => {
        const totalDays = daysInMonth(currentDate);
        const startDay = firstDayOfMonth(currentDate); // 0 = Sunday, 1 = Monday, etc.

        // Adjust for RTL/Arabic week start (Saturday or Sunday depending on preference, usually Saturday in some regions, but standard JS is Sunday=0)
        // Let's assume standard Sunday start for simplicity in grid, but we can label columns accordingly.

        const days = [];

        // Empty cells for days before the 1st
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-8 w-8"></div>);
        }

        for (let day = 1; day <= totalDays; day++) {
            const dayAppointments = appointments.filter(apt => {
                // Handle different date formats
                const aptDate = new Date(apt.date);
                return aptDate.getDate() === day &&
                    aptDate.getMonth() === currentDate.getMonth() &&
                    aptDate.getFullYear() === currentDate.getFullYear();
            });

            const hasAppointment = dayAppointments.length > 0;
            const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();

            days.push(
                <div key={day} className="flex flex-col items-center justify-center h-8 w-8 relative group">
                    <button
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all relative z-10
                            ${isToday ? 'bg-green-600 text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'}
                        `}
                    >
                        {day}
                    </button>
                    {hasAppointment && (
                        <>
                            {/* Light Red Circle Overlay */}
                            {!isToday && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="w-8 h-8 bg-red-100 border border-red-200 rounded-full animate-pulse-slow"></span>
                                </div>
                            )}

                            {/* Premium Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-[100] animate-in fade-in slide-in-from-bottom-1 duration-200">
                                <div className="bg-[#002744] text-white text-[10px] py-1.5 px-3 rounded-lg shadow-xl whitespace-nowrap relative border border-white/10">
                                    <div className="flex flex-col gap-1">
                                        {dayAppointments.map((apt, idx) => (
                                            <div key={idx} className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                                                <span>{apt.clinic}</span>
                                                <span className="text-white/60">•</span>
                                                <span className="text-white/80">{apt.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Arrow */}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-[#002744]"></div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            );
        }
        return days;
    };

    return (
        <div className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <CalendarIcon size={20} className="text-green-600" />
                    التقويم
                </h3>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1">
                    <button onClick={prevMonth} className="p-1 hover:bg-white hover:shadow-sm rounded-md transition-all text-gray-600">
                        <ChevronRight size={16} />
                    </button>
                    <span className="text-sm font-bold text-gray-900 min-w-[80px] text-center">
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </span>
                    <button onClick={nextMonth} className="p-1 hover:bg-white hover:shadow-sm rounded-md transition-all text-gray-600">
                        <ChevronLeft size={16} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map(day => (
                    <span key={day} className="text-xs text-gray-400 font-medium">{day}</span>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 place-items-center">
                {renderCalendarDays()}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span>اليوم</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span>موعد</span>
                </div>
            </div>
        </div>
    );
};

export default CalendarWidget;

