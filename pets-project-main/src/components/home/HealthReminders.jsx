import React, { useState, useEffect } from 'react';
import { Syringe, AlertCircle, Pill, Lightbulb } from 'lucide-react';
import Lottie from 'lottie-react';
import orangeCatPeeping from '../../assets/animation/orange_cat_peeping.json';

const HealthReminders = ({ reminders }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    const scrollRef = React.useRef(null);

    // Auto-rotate every 5 seconds - modified to use native scroll
    useEffect(() => {
        if (reminders.length <= 1 || isPaused || isDragging) return;

        const interval = setInterval(() => {
            if (scrollRef.current) {
                const nextIndex = (currentIndex + 1) % reminders.length;
                const scrollAmount = scrollRef.current.offsetWidth * nextIndex;

                // For RTL, we might need different calculation, but standard overflow-x-auto handles it
                scrollRef.current.scrollTo({
                    left: -scrollAmount, // RTL scroll left is negative
                    behavior: 'smooth'
                });
                setCurrentIndex(nextIndex);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [reminders.length, isPaused, currentIndex, isDragging]);

    // Handle manual scroll to update dots
    const handleScroll = () => {
        if (scrollRef.current) {
            const container = scrollRef.current;
            const width = container.offsetWidth;
            const scrollLeft = Math.abs(container.scrollLeft);
            const newIndex = Math.round(scrollLeft / width);
            if (newIndex !== currentIndex) {
                setCurrentIndex(newIndex);
            }
        }
    };

    // Drag to scroll handlers
    const handleMouseDown = (e) => {
        if (!scrollRef.current) return;
        setIsDragging(true);
        setStartX(e.pageX - scrollRef.current.offsetLeft);
        setScrollLeft(scrollRef.current.scrollLeft);
        scrollRef.current.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e) => {
        if (!isDragging || !scrollRef.current) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX) * 2; // Multiply for faster scrolling
        scrollRef.current.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUpOrLeave = () => {
        setIsDragging(false);
        if (scrollRef.current) {
            scrollRef.current.style.cursor = 'grab';
        }
    };

    const getAlertColor = (type) => {
        switch (type) {
            case 'vaccine':
                return { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' };
            case 'warning':
                return { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' };
            case 'tip':
                return { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' };
            case 'medical':
                return { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' };
            default:
                return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' };
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'vaccine':
                return <Syringe className="w-4 h-4 md:w-[18px] md:h-[18px]" />;
            case 'medical':
            case 'warning':
                return <AlertCircle className="w-4 h-4 md:w-[18px] md:h-[18px]" />;
            case 'tip':
                return <Lightbulb className="w-4 h-4 md:w-[18px] md:h-[18px]" />;
            default:
                return <Pill className="w-4 h-4 md:w-[18px] md:h-[18px]" />;
        }
    };

    return (
        <div className="relative mt-12">
            {/* Peeping Cat Animation - Responsive Position */}
            <div className="absolute -top-[100px] xs:-top-[110px] md:-top-[160px] -left-1 md:-left-4 w-24 h-24 xs:w-28 xs:h-28 md:w-40 md:h-40 pointer-events-none z-[30]">
                <Lottie
                    animationData={orangeCatPeeping}
                    loop={false}
                    autoPlay={true}
                    className="w-full h-full"
                />
            </div>

            <div
                className="bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.05)] p-4 md:p-5 relative z-10"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                <div className="flex items-center justify-between mb-3 md:mb-4">
                    <div className="flex items-center gap-2">
                        <AlertCircle size={18} className="text-red-500 md:w-5 md:h-5" />
                        <h3 className="font-bold text-gray-900 text-sm md:text-base">تنبيهات صحية</h3>
                    </div>
                    {reminders.length > 1 && (
                        <div className="flex items-center gap-1.5">
                            {reminders.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-4 bg-red-500' : 'w-1 bg-gray-200'}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="relative">
                    {reminders.length > 0 ? (
                        <div
                            ref={scrollRef}
                            onScroll={handleScroll}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUpOrLeave}
                            onMouseLeave={handleMouseUpOrLeave}
                            onWheel={(e) => {
                                // Enable horizontal scrolling with mouse wheel
                                if (scrollRef.current) {
                                    e.preventDefault();
                                    scrollRef.current.scrollBy({
                                        left: -e.deltaY, // RTL: negative for scrolling right
                                        behavior: 'smooth'
                                    });
                                }
                            }}
                            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide cursor-grab"
                            style={{ userSelect: 'none' }}
                            dir="rtl"
                        >
                            {reminders.map((reminder, index) => {
                                const colors = getAlertColor(reminder.type);
                                return (
                                    <div
                                        key={reminder.id}
                                        className="min-w-full shrink-0 snap-center px-[2px]"
                                    >
                                        <div className={`p-3 md:p-4 rounded-2xl border ${colors.border} shadow-sm transition-all bg-white mr-1 ml-1`}>
                                            <div className="flex items-start gap-2.5 md:gap-3">
                                                <div className={`p-1.5 md:p-2 rounded-xl ${colors.bg} ${colors.text} shrink-0`}>
                                                    {getTypeIcon(reminder.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-[13px] md:text-sm font-bold text-gray-800 mb-0.5 md:mb-1 truncate">{reminder.title}</h4>
                                                    {reminder.message && (
                                                        <p className="text-[11px] md:text-xs text-gray-600 leading-relaxed mb-1.5 md:mb-2 line-clamp-2 md:line-clamp-none">
                                                            {reminder.message}
                                                        </p>
                                                    )}
                                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] md:text-xs text-gray-500">
                                                        <span>للحيوان: <span className="font-bold text-gray-700">{reminder.petName}</span></span>
                                                        <span className="hidden xs:inline text-gray-300">•</span>
                                                        <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{reminder.dueDate}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4">
                            <div className="flex items-start gap-3">
                                <div className="bg-blue-100 text-blue-600 p-2 rounded-full shrink-0">
                                    <Lightbulb size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm mb-1">نصيحة اليوم</h4>
                                    <p className="text-gray-600 text-xs leading-relaxed">
                                        احرص على تنظيف أسنان أليفك بانتظام لتجنب أمراض اللثة، واستخدم فرشاة ومعجون مخصصين للحيوانات.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HealthReminders;
