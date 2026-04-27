import React, { useState, useMemo } from 'react';
import PetCard from '../pets/PetCard';
import PetModal from '../pets/PetProfileModal';
import PetFilter from './PetFilter';
import AdoptionFormModal from './AdoptionFormModal';

const PetList = ({ pets }) => {
  const [filters, setFilters] = useState({
    searchTerm: '', species: 'all', breed: 'all', city: 'all', adoptionType: 'all', compatibility: []
  });
  const [selectedPet, setSelectedPet] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const options = {
    species: [...new Set(pets.map(p => p.species))],
    breed: [...new Set(pets.map(p => p.breed))],
    city: [...new Set(pets.map(p => p.city))],
    adoptionTypes: [...new Set(pets.map(p => p.adoptionType))],
    compatibility: ['Kids', 'Dogs', 'Cats', 'OtherPets']
  };

  const filteredPets = useMemo(() => {
    return pets.filter(pet => {
      const matchSearch = pet.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) || pet.description.toLowerCase().includes(filters.searchTerm.toLowerCase());
      const matchSpecies = filters.species === 'all' || pet.species === filters.species;
      const matchBreed = filters.breed === 'all' || pet.breed === filters.breed;
      const matchCity = filters.city === 'all' || pet.city === filters.city;
      const matchAdoption = filters.adoptionType === 'all' || pet.adoptionType === filters.adoptionType;
      const matchCompatibility = filters.compatibility.length === 0 || filters.compatibility.some(c => pet.compatibility.includes(c));
      return matchSearch && matchSpecies && matchBreed && matchCity && matchAdoption && matchCompatibility;
    });
  }, [pets, filters]);

  return (
    <div className="flex gap-6">
      <PetFilter filters={filters} setFilters={setFilters} options={options} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
        {filteredPets.map(pet => (
          <PetCard key={pet.id} pet={pet} onClick={() => setSelectedPet(pet)} />
        ))}
      </div>

      <PetModal pet={selectedPet} onClose={() => setSelectedPet(null)} onAdopt={() => setShowForm(true)} />
      <AdoptionFormModal show={showForm} setShow={setShowForm} pet={selectedPet} />
    </div>
  );
};

export default PetList;
