import React from 'react';
import { Filter, X, Check } from 'lucide-react';

const AdoptionFilters = ({ filters, onChange, onClear }) => {
    const handleChange = (key, value) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-4">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-gray-900 font-bold">
                    <Filter size={20} className="text-green-600" />
                    <h3>تصفية النتائج</h3>
                </div>
                <button
                    onClick={onClear}
                    className="text-xs text-gray-500 hover:text-red-500 transition-colors"
                >
                    مسح الكل
                </button>
            </div>

            <div className="space-y-6">
                {/* Species */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">النوع</label>
                    <div className="flex flex-wrap gap-2">
                        {['all', 'dog', 'cat', 'bird'].map((type) => (
                            <button
                                key={type}
                                onClick={() => handleChange('species', type)}
                                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${filters.species === type
                                    ? 'bg-green-600 text-white shadow-md shadow-green-200'
                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {type === 'all' ? 'الكل' : type === 'dog' ? 'كلاب' : type === 'cat' ? 'قطط' : 'طيور'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Gender */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">الجنس</label>
                    <div className="flex gap-3">
                        <div
                            onClick={() => handleChange('gender', filters.gender === 'male' ? 'all' : 'male')}
                            className="flex items-center gap-2 cursor-pointer group select-none"
                        >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.gender === 'male' ? 'bg-green-600 border-green-600' : 'border-gray-300 group-hover:border-green-400'}`}>
                                {filters.gender === 'male' && <Check size={12} className="text-white" />}
                            </div>
                            <span className="text-sm text-gray-600">ذكر</span>
                        </div>

                        <div
                            onClick={() => handleChange('gender', filters.gender === 'female' ? 'all' : 'female')}
                            className="flex items-center gap-2 cursor-pointer group select-none"
                        >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.gender === 'female' ? 'bg-pink-600 border-pink-600' : 'border-gray-300 group-hover:border-pink-400'}`}>
                                {filters.gender === 'female' && <Check size={12} className="text-white" />}
                            </div>
                            <span className="text-sm text-gray-600">أنثى</span>
                        </div>
                    </div>
                </div>

                {/* Vaccinated */}
                <div>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ${filters.vaccinated ? 'bg-green-500' : 'bg-gray-200'}`}>
                            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${filters.vaccinated ? 'translate-x-0' : '-translate-x-4'}`} />
                        </div>
                        <input
                            type="checkbox"
                            className="hidden"
                            checked={filters.vaccinated}
                            onChange={(e) => handleChange('vaccinated', e.target.checked)}
                        />
                        <span className="text-sm font-medium text-gray-700">مطعم فقط</span>
                    </label>
                </div>

                {/* Location */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">المدينة</label>
                    <select
                        value={filters.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all outline-none bg-gray-50"
                    >
                        <option value="all">جميع المدن</option>
                        <option value="ramallah">رام الله</option>
                        <option value="nablus">نابلس</option>
                        <option value="hebron">الخليل</option>
                        <option value="jenin">جنين</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default AdoptionFilters;
