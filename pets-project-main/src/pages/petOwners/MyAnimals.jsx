import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import PetCard from '../../components/my-animals/PetCard';
import AddPetModal from '../../components/my-animals/AddPetModal';
import PetDetailsModal from '../../components/my-animals/PetDetailsModal';
import EmptyState from '../../components/my-animals/EmptyState';
import PetLoading from '../../components/ui/PetLoading';
import { Plus, Search, Filter, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useTheme } from '../../hooks/useTheme';
import { api } from '../../utils/api';
import useScrollReveal from '../../hooks/useScrollReveal';

const MyAnimals = () => {
  const theme = useTheme();
  useScrollReveal();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('all');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // --- API Functions ---

  const fetchPets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/petOwner/pets.php');
      // Handle both paginated ({data, meta}) and legacy (array) responses
      const petsData = response.data ? response.data : response;
      const mappedPets = (Array.isArray(petsData) ? petsData : []).map(pet => ({
        ...pet,
        image: pet.profile_image || pet.image,
        species: pet.pet_type || pet.species,
        notes: pet.special_notes || pet.notes,
        age: (pet.age_years !== undefined || pet.age_months !== undefined)
          ? (parseFloat(pet.age_years || 0) + (parseFloat(pet.age_months || 0) / 12))
          : parseFloat(pet.age || 0)
      }));
      setPets(mappedPets);
    } catch (error) {
      console.error('Error fetching pets:', error);

      // Check if it's an authentication error
      if (error.message.includes('Authentication required') || error.message.includes('401')) {
        toast.error('لم نتمكن من جلب البيانات حالياً. يرجى المحاولة لاحقاً');
        // We no longer automatically logout here to prevent premature logouts
        // The api utility is responsible for the global auth policy
      } else {
        toast.error('حدث خطأ أثناء تحميل البيانات: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const createPet = async (petData) => {
    try {
      const newPet = await api.post('/petOwner/pets.php', petData);
      const mappedNewPet = {
        ...newPet,
        image: newPet.profile_image || newPet.image,
        species: newPet.pet_type || newPet.species,
        notes: newPet.special_notes || newPet.notes,
        age: (newPet.age_years !== undefined || newPet.age_months !== undefined)
          ? (parseFloat(newPet.age_years || 0) + (parseFloat(newPet.age_months || 0) / 12))
          : parseFloat(newPet.age || 0)
      };
      setPets([mappedNewPet, ...pets]);
      toast.success('تم إضافة الحيوان بنجاح');
      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Error creating pet:', error);
      toast.error('فشل في إضافة الحيوان');
    }
  };

  const updatePet = async (petData) => {
    try {
      // Include the pet ID in the data if not present, though usually passed in petData
      const dataWithId = { ...petData, id: selectedPet.id };
      const updatedPet = await api.put('/petOwner/pets.php', dataWithId);
      const mappedUpdatedPet = {
        ...updatedPet,
        image: updatedPet.profile_image || updatedPet.image,
        species: updatedPet.pet_type || updatedPet.species, // Map pet_type to species
        notes: updatedPet.special_notes || updatedPet.notes, // Map special_notes to notes
        age: (updatedPet.age_years !== undefined || updatedPet.age_months !== undefined)
          ? (parseFloat(updatedPet.age_years || 0) + (parseFloat(updatedPet.age_months || 0) / 12))
          : parseFloat(updatedPet.age || 0)
      };

      const updatedPets = pets.map(p =>
        p.id === selectedPet.id ? mappedUpdatedPet : p
      );
      setPets(updatedPets);
      toast.success('تم تحديث البيانات بنجاح');

      if (selectedPet) {
        setSelectedPet(mappedUpdatedPet);
      }
      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Error updating pet:', error);
      toast.error('فشل في تحديث البيانات');
    }
  };

  const deletePet = async (petId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الحيوان؟ لا يمكن التراجع عن هذا الإجراء.')) return;

    try {
      await api.delete("/petOwner/pets.php", petId);
      setPets(pets.filter(p => p.id !== petId));
      toast.success('تم حذف الحيوان بنجاح');
    } catch (error) {
      console.error('Error deleting pet:', error);
      toast.error('فشل في حذف الحيوان');
    }
  };

  // --- Effects ---

  useEffect(() => {
    fetchPets();
  }, []);

  // --- Handlers ---

  const handleAddClick = () => {
    setSelectedPet(null);
    setIsEditing(false);
    setIsAddModalOpen(true);
  };

  const handleEditClick = (pet) => {
    setSelectedPet(pet);
    setIsEditing(true);
    setIsAddModalOpen(true);
  };

  const handleViewClick = (pet) => {
    setSelectedPet(pet);
    setIsDetailsModalOpen(true);
  };

  const handleSavePet = async (data) => {
    if (isEditing && selectedPet) {
      await updatePet(data);
    } else {
      await createPet(data);
    }
  };

  // --- Filtering ---

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pet.breed && pet.breed.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSpecies = filterSpecies === 'all' || pet.species === filterSpecies;
    return matchesSearch && matchesSpecies;
  });

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 scroll-reveal reveal-right">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">حيواناتي الأليفة</h1>
              <p className="text-gray-500 mt-1">إدارة ملفات حيواناتك الأليفة ومتابعة حالتها الصحية</p>
            </div>
            <button
              onClick={handleAddClick}
              className={`flex items-center justify-center gap-2 ${theme.btnPrimary} px-6 py-3 rounded-xl transition-colors font-medium shadow-lg`}
            >
              <Plus size={20} />
              <span>إضافة حيوان جديد</span>
            </button>
          </div>

          {/* Filters & Search */}
          {pets.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-8 scroll-reveal reveal-zoom delay-100">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="ابحث عن حيوانك..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 ${theme.focusBorderPrimary} ${theme.focusRingPrimary} focus:ring-2 transition-all outline-none`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="text-gray-400" size={20} />
                  <select
                    value={filterSpecies}
                    onChange={(e) => setFilterSpecies(e.target.value)}
                    className={`px-4 py-2.5 rounded-xl border border-gray-200 ${theme.focusBorderPrimary} ${theme.focusRingPrimary} focus:ring-2 transition-all outline-none bg-white min-w-[150px]`}
                  >
                    <option value="all">جميع الأنواع</option>
                    <option value="dog">الكلاب</option>
                    <option value="cat">القطط</option>
                    <option value="bird">الطيور</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          {loading ? (
            <PetLoading message="جاري تحميل بيانات حيواناتك..." />
          ) : filteredPets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 scroll-reveal delay-200">
              {filteredPets.map(pet => (
                <PetCard
                  key={pet.id}
                  pet={pet}
                  onView={handleViewClick}
                  onEdit={handleEditClick}
                  onDelete={() => deletePet(pet.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState onAdd={handleAddClick} />
          )}

        </div>

        {/* Modals */}
        <AddPetModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSavePet}
          initialData={selectedPet}
          isEditing={isEditing}
        />

        <PetDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          pet={selectedPet}
          onEdit={() => {
            setIsDetailsModalOpen(false);
            handleEditClick(selectedPet);
          }}
        />
      </div>
    </Layout>
  );
};

export default MyAnimals;
