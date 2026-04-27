import React from 'react';
import { ShoppingBag, Zap, Tag } from 'lucide-react';

const MidPageBanner = ({ onShopNow }) => {
    return (
        <div className="w-full my-6 px-2 sm:px-0">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#002744] text-white p-4 sm:p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 group">
                {/* Background Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>

                {/* Left Section: Text & Icon */}
                <div className="flex items-center gap-6 relative z-10 w-full md:w-auto text-right md:text-right" dir="rtl">
                    <div className="hidden sm:flex w-12 h-12 bg-yellow-400 rotate-12 items-center justify-center rounded-xl shadow-lg shadow-yellow-400/30 group-hover:rotate-0 transition-transform duration-500">
                        <Tag className="text-[#002744] -rotate-12 group-hover:rotate-0 transition-transform duration-500" size={24} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-yellow-400 font-bold text-xs uppercase tracking-[0.2em]">خصم لفترة محدودة</span>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-black leading-tight">
                            اشتري طعام طازج <br className="hidden sm:block" /> للكلاب والقطط
                        </h2>
                    </div>
                </div>

                {/* Center Section: Image Placeholder (Central Image) */}
                <div className="relative md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-32 h-32 sm:w-40 sm:h-40 z-20 flex items-center justify-center">
                    <div className="absolute inset-0 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors duration-500"></div>
                    <img
                        src="https://pngimg.com/uploads/dog_food/dog_food_PNG44.png"
                        alt="Pet Food"
                        className="w-full h-full object-contain relative z-10 drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                            e.target.src = 'https://www.pngall.com/wp-content/uploads/2016/06/Pet-Food-PNG-Image.png';
                        }}
                    />
                </div>

                {/* Right Section: Sale Info & CTA */}
                <div className="flex items-center gap-4 sm:gap-8 relative z-10 w-full md:w-auto justify-between md:justify-end" dir="rtl">
                    <div className="flex flex-col text-right">
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl sm:text-5xl font-black text-white italic tracking-tighter">50%</span>
                            <span className="text-lg sm:text-xl font-bold text-yellow-400 uppercase italic">OFF</span>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                            <Zap size={18} className="text-yellow-400 fill-current" />
                            <span className="text-base sm:text-xl font-black tracking-widest uppercase">FLASH SALE</span>
                        </div>
                    </div>

                    <button
                        onClick={onShopNow}
                        className="px-5 py-2 sm:px-8 sm:py-3 bg-yellow-400 text-[#002744] font-black rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl shadow-yellow-400/20 whitespace-nowrap"
                    >
                        تـسـوق الآن
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MidPageBanner;
