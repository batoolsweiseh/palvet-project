// src/components/clinics/FiltersSection.jsx
import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { cities, specialties, workingHours, allServices } from '../../data/clinicsData';

const FiltersSection = ({
  searchTerm,
  setSearchTerm,
  selectedCity,
  setSelectedCity,
  selectedSpecialty,
  setSelectedSpecialty,
  selectedHours,
  setSelectedHours,
  selectedServices,
  handleServiceToggle,
  showFilters,
  setShowFilters,
  clearAllFilters,
  getActiveFiltersCount
}) => {
  return (
    <>
      {/* Search Bar */}
      <div className="relative mb-4 group">
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          <Search size={20} />
        </div>
        <input
          type="text"
          placeholder="ابحث باسم العيادة أو العنوان..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pr-10 pl-12 py-3 border border-gray-300 rounded-lg text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
          dir="rtl"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 transition-colors z-10"
            title="مسح البحث"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Toggle Button */}
      <div className="flex items-center justify-between mb-4" dir="rtl">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Filter size={18} />
          <span>الفلاتر</span>
          {getActiveFiltersCount() > 0 && (
            <span className="bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {getActiveFiltersCount()}
            </span>
          )}
        </button>

        {getActiveFiltersCount() > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-green-500 hover:text-green-700 text-sm flex items-center gap-1"
          >
            <X size={16} />
            <span>مسح الكل</span>
          </button>
        )}
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-gray-200 pt-4" dir="rtl">
          <FilterSelect
            label="المدينة"
            value={selectedCity}
            onChange={setSelectedCity}
            options={cities}
            allLabel="جميع المدن"
          />

          <FilterSelect
            label="التخصص"
            value={selectedSpecialty}
            onChange={setSelectedSpecialty}
            options={specialties}
            allLabel="جميع التخصصات"
          />

          <FilterSelect
            label="ساعات الدوام"
            value={selectedHours}
            onChange={setSelectedHours}
            options={workingHours}
            allLabel="جميع الأوقات"
          />

          <ServicesFilter
            selectedServices={selectedServices}
            handleServiceToggle={handleServiceToggle}
            allServices={allServices}
          />
        </div>
      )}

      {/* Selected Services Tags */}
      {selectedServices.length > 0 && (
        <SelectedServicesTags
          selectedServices={selectedServices}
          handleServiceToggle={handleServiceToggle}
        />
      )}
    </>
  );
};

// Sub-components for Filters
const FilterSelect = ({ label, value, onChange, options, allLabel }) => (
  <div className="text-right">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
    >
      {options.map(option => (
        <option key={option} value={option}>
          {option === 'all' ? allLabel : option}
        </option>
      ))}
    </select>
  </div>
);

const ServicesFilter = ({ selectedServices, handleServiceToggle, allServices }) => (
  <div className="text-right">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      الخدمات المتوفرة
    </label>
    <select
      value=""
      onChange={(e) => {
        if (e.target.value) {
          handleServiceToggle(e.target.value);
          e.target.value = '';
        }
      }}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
    >
      <option value="">اختر الخدمات...</option>
      {allServices.map(service => (
        <option key={service} value={service}>
          {service}
        </option>
      ))}
    </select>
  </div>
);

const SelectedServicesTags = ({ selectedServices, handleServiceToggle }) => (
  <div className="mt-4" dir="rtl">
    <div className="text-sm text-gray-700 mb-2">الخدمات المحددة:</div>
    <div className="flex flex-wrap gap-2">
      {selectedServices.map(service => (
        <div
          key={service}
          className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
        >
          {service}
          <button
            onClick={() => handleServiceToggle(service)}
            className="text-green-600 hover:text-green-800"
            aria-label={`إزالة ${service}`}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default FiltersSection;
