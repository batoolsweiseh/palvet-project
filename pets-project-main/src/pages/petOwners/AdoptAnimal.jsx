import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import AdoptablePetCard from '../../components/adoption/AdoptablePetCard';
import AdoptionFilters from '../../components/adoption/AdoptionFilters';
import AdoptionRequestModal from '../../components/adoption/AdoptionRequestModal';
import EmptyState from '../../components/adoption/EmptyState';
import LoadingSkeleton from '../../components/adoption/LoadingSkeleton';
import PetDetailsModal from '../../components/my-animals/PetDetailsModal'; // Reusing details modal
import PetLoading from '../../components/ui/PetLoading';
import { Search, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '../../utils/supabase';

const AdoptAnimal = () => {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Filters State
  const [filters, setFilters] = useState({
    species: 'all',
    gender: 'all',
    vaccinated: false,
    location: 'all'
  });

  // Modal States
  const [selectedPet, setSelectedPet] = useState(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // --- API Functions ---

  const fetchAdoptablePets = async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('adoption_listings')
        .select(`
          *,
          pets (*),
          profiles:owner_id (full_name)
        `)
        .eq('status', 'active');

      if (filters.species !== 'all') query = query.eq('pets.type', filters.species);
      if (filters.gender !== 'all') query = query.eq('pets.gender', filters.gender);
      if (filters.location !== 'all') query = query.ilike('location', `%${filters.location}%`);

      const { data: petsData, error: supabaseError } = await query;

      if (supabaseError) throw supabaseError;

      // Transform data to match component expectations
      const transformedPets = (petsData || [])
        .filter(listing => {
          return String(listing.owner_id) !== String(user?.id);
        })
        .map(listing => ({
          id: listing.pet_id,
          adoption_id: listing.id,
          name: listing.pets?.name,
          species: listing.pets?.type,
          breed: listing.pets?.breed || 'غير محدد',
          age: listing.pets?.age,
          gender: listing.pets?.gender === 'ذكر' ? 'male' : 'female',
          location: listing.location,
          vaccinated: listing.pets?.vaccinated,
          image: listing.pets?.image,
          description: listing.description,
          healthStatusText: 'جيدة',
          owner_name: listing.profiles?.full_name,
          listed_at: listing.created_at,
          contact_phone: listing.contact_phone
        }));

      setPets(transformedPets);
    } catch (err) {
      console.error('Error fetching pets:', err);
      setError('حدث خطأ أثناء تحميل البيانات. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const submitAdoptionRequest = async (requestData) => {
    try {
      if (!user || !user.id) {
        toast.error('يجب عليك تسجيل الدخول أولاً لتقديم طلب تبني');
        return;
      }

      const { error: supabaseError } = await supabase
        .from('adoption_requests')
        .insert({
          listing_id: selectedPet.adoption_id,
          user_id: user.id,
          requester_name: requestData.fullName,
          requester_phone: requestData.phone,
          requester_email: user.email || null,
          message: requestData.reason,
          status: 'pending'
        });

      if (supabaseError) throw supabaseError;

      toast.success('تم إرسال طلب التبني بنجاح! سيتم التواصل معك قريباً.');
      setIsRequestModalOpen(false);
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error('فشل في إرسال الطلب. حاول مرة أخرى.');
    }
  };

  // --- Effects ---

  useEffect(() => {
    fetchAdoptablePets();
  }, [filters.species, filters.location, filters.gender, filters.vaccinated]); // Re-fetch when filters change

  // --- Filtering Logic (Client-side simulation for remaining filters) ---

  const filteredPets = pets.filter(pet => {
    // Only search query is handled client-side now (or can move to API too)
    const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // --- Handlers ---

  const handleAdoptClick = (pet) => {
    setSelectedPet(pet);
    setIsRequestModalOpen(true);
  };

  const handleViewDetails = (pet) => {
    setSelectedPet(pet);
    setIsDetailsModalOpen(true);
  };

  const handleClearFilters = () => {
    setFilters({
      species: 'all',
      gender: 'all',
      vaccinated: false,
      location: 'all'
    });
    setSearchQuery('');
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header */}
          <div className="mb-8 text-center md:text-right">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">تبني صديقاً جديداً</h1>
            <p className="text-gray-500 max-w-2xl">
              تصفح قائمة الحيوانات الأليفة التي تبحث عن منزل دافئ. التبني عمل إنساني نبيل يمنح هذه الحيوانات فرصة ثانية للحياة.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:w-72 flex-shrink-0">
              <AdoptionFilters
                filters={filters}
                onChange={setFilters}
                onClear={handleClearFilters}
              />
            </aside>

            {/* Main Content */}
            <main className="flex-1">
              {/* Search Bar */}
              <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 mb-6 flex items-center">
                <Search className="text-gray-400 mx-3" size={20} />
                <input
                  type="text"
                  placeholder="ابحث باسم الحيوان أو الفصيلة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 py-2 bg-transparent outline-none text-gray-700 placeholder-gray-400"
                />
              </div>

              {/* Content Grid */}
              {error ? (
                <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
                  <AlertCircle className="mx-auto text-red-500 mb-2" size={32} />
                  <p className="text-red-800 font-medium">{error}</p>
                  <button
                    onClick={fetchAdoptablePets}
                    className="mt-4 text-red-600 hover:text-red-800 underline"
                  >
                    حاول مرة أخرى
                  </button>
                </div>
              ) : loading ? (
                <PetLoading message="جاري البحث عن أصدقاء أوفياء..." />
              ) : filteredPets.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredPets.map(pet => (
                    <AdoptablePetCard
                      key={pet.id}
                      pet={pet}
                      onAdopt={handleAdoptClick}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState onReset={handleClearFilters} />
              )}
            </main>
          </div>
        </div>

        {/* Modals */}
        <AdoptionRequestModal
          pet={selectedPet}
          isOpen={isRequestModalOpen}
          onClose={() => setIsRequestModalOpen(false)}
          onSubmit={submitAdoptionRequest}
        />

        <PetDetailsModal
          pet={selectedPet}
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
        />
      </div>
    </Layout>
  );
};

export default AdoptAnimal;
