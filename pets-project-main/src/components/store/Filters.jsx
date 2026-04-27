import React from 'react';
import { Search, X } from 'lucide-react';

const Filters = React.memo(({
  activeView,
  activeTab,
  searchTerm,
  selectedCategory,
  selectedAnimal,
  selectedClinic,
  sortBy,
  categories,
  animalTypes,
  clinics,
  onSearchChange,
  onClearSearch,
  onCategoryChange,
  onAnimalChange,
  onClinicChange,
  onSortChange
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Search with Clear Button */}
        <div className="relative">
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Search size={20} />
          </div>
          {searchTerm && (
            <button
              onClick={onClearSearch}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          )}
          <input
            key="store-search-input"
            type="text"
            placeholder={
              activeView === 'clinics'
                ? "ابحث عن عيادة..."
                : activeTab === 'favorites'
                  ? "ابحث في المفضلة..."
                  : "ابحث عن منتج..."
            }
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className={`w-full py-3 border border-gray-300 rounded-lg text-right focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors ${searchTerm ? 'pr-10 pl-10' : 'pr-10 pl-4'
              }`}
          />
        </div>

        {/* Animal Filter */}
        {activeView === 'products' && (
          <select
            value={selectedAnimal}
            onChange={(e) => onAnimalChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-3 text-right focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-bold"
          >
            {animalTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        )}

        {/* Category Filter */}
        {activeView === 'products' && (
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-3 text-right focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-bold"
          >
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        )}

        {/* Clinic Filter */}
        {activeView === 'products' && (
          <select
            value={selectedClinic}
            onChange={(e) => onClinicChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-3 text-right focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-bold"
          >
            <option value="all">جميع العيادات</option>
            {clinics.map(clinic => (
              <option key={clinic.id} value={clinic.id}>
                {clinic.name}
              </option>
            ))}
          </select>
        )}

        {/* Sort */}
        {activeView === 'products' && (
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-3 text-right focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-bold"
          >
            <option value="default">الترتيب الافتراضي</option>
            <option value="price-low">السعر: من الأقل للأعلى</option>
            <option value="price-high">السعر: من الأعلى للأقل</option>
            <option value="rating">الأعلى تقييماً</option>
          </select>
        )}
      </div>
    </div>
  );
});

export default Filters;
