// src/components/PetFilter.jsx
import React from 'react';

const PetFilter = ({
  searchTerm, setSearchTerm,
  selectedSpecies, setSelectedSpecies,
  selectedBreed, setSelectedBreed,
  selectedCity, setSelectedCity,
  selectedAdoptionType, setSelectedAdoptionType,
  selectedCompatibility, setSelectedCompatibility,
  speciesOptions, breedOptions, cityOptions, adoptionTypes, compatibilityOptions
}) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-md flex flex-col gap-3">
      <input
        type="text"
        placeholder="ابحث باسم الحيوان أو وصفه..."
        className="border p-2 rounded w-full"
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
      />

      <select value={selectedSpecies} onChange={e => setSelectedSpecies(e.target.value)}>
        <option value="all">النوع</option>
        {speciesOptions.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <select value={selectedBreed} onChange={e => setSelectedBreed(e.target.value)}>
        <option value="all">السلالة</option>
        {breedOptions.map(b => <option key={b} value={b}>{b}</option>)}
      </select>

      <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}>
        <option value="all">المدينة</option>
        {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      <select value={selectedAdoptionType} onChange={e => setSelectedAdoptionType(e.target.value)}>
        <option value="all">نوع التبني</option>
        {adoptionTypes.map(a => <option key={a} value={a}>{a}</option>)}
      </select>

      <div className="flex flex-wrap gap-2">
        {compatibilityOptions.map(comp => (
          <button
            key={comp}
            className={`px-3 py-1 border rounded ${selectedCompatibility.includes(comp)
                ? 'bg-green-500 text-white border-green-700'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-green-50'
              }`}
            onClick={() => {
              if (selectedCompatibility.includes(comp)) {
                setSelectedCompatibility(selectedCompatibility.filter(c => c !== comp))
              } else {
                setSelectedCompatibility([...selectedCompatibility, comp])
              }
            }}
          >
            {comp}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PetFilter;
