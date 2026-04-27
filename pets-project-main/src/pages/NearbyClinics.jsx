import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import SearchHeader from '../components/clinics/SearchHeader';
import FiltersSection from '../components/clinics/FiltersSection';
import ClinicCard from '../components/clinics/ClinicCard';
import ClinicModal from '../components/clinics/ClinicModal';
import BookingModal from '../components/clinics/BookingModal';
import { trackClinicVisit } from '../utils/clinicVisitTracker';
import { api } from '../utils/api';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import PetLoading from '../components/ui/PetLoading';
import { enhanceServices } from '../utils/serviceEnhancer';
import { supabase } from '../utils/supabase';

const daysMap = {
  'Sunday': 'sunday', 'Monday': 'monday', 'Tuesday': 'tuesday',
  'Wednesday': 'wednesday', 'Thursday': 'thursday', 'Friday': 'friday', 'Saturday': 'saturday'
};

const checkIsOpen = (clinic) => {
  if (clinic.is_24_hours == 1) return true;
  if (!clinic.hours || !Array.isArray(clinic.hours)) return false;

  const now = new Date();
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }); // e.g., "Sunday"

  // Database usually stores days in English lowercase: sunday, monday... 
  // Or if previous code used specific format. Assuming English lowercase based on typical schema.
  const dayKey = daysMap[currentDay] || currentDay.toLowerCase();

  const todayHours = clinic.hours.find(h => h.day_of_week && h.day_of_week.toLowerCase() === dayKey);

  if (!todayHours || !todayHours.is_open) return false;
  if (!todayHours.open_time || !todayHours.close_time) return false;

  // Compare Time
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Parse open/close times (HH:MM:SS)
  const [openH, openM] = todayHours.open_time.split(':').map(Number);
  const [closeH, closeM] = todayHours.close_time.split(':').map(Number);

  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
};

const NearbyClinics = () => {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [selectedHours, setSelectedHours] = useState('all');
  const [selectedServices, setSelectedServices] = useState([]);
  const [hasHomeVisit, setHasHomeVisit] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [showClinicModal, setShowClinicModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  // Fetch clinics from API
  useEffect(() => {
    console.log("NearbyClinics component mounted");
    let isMounted = true;

    const fetchClinics = async () => {
      setLoading(true);
      try {
        const { data: clinicsData, error: supabaseError } = await supabase
          .from('clinics')
          .select(`
            *,
            services (*),
            hours:clinic_hours (*)
          `);

        if (supabaseError) throw supabaseError;

        if (isMounted) {
          // Transform Supabase data to match frontend format
          const transformedClinics = (clinicsData || []).map(clinic => ({
            id: clinic.id,
            name: clinic.name,
            name_en: clinic.name_en,
            address: clinic.address,
            city: clinic.city || 'غير محدد',
            phone: clinic.phone,
            email: clinic.email,
            website: clinic.website,
            rating: parseFloat(clinic.rating) || 0,
            reviewsCount: 0, // Simplified for list view
            image: clinic.logo || clinic.cover_image || clinic.image || 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800',
            description: clinic.description,
            isEmergency: clinic.is_emergency == 1,
            is24Hours: clinic.is_24_hours == 1,
            openingHours: clinic.is_24_hours == 1 ? '24/7' : 'السبت - الخميس: 9ص - 9م',
            hours: clinic.hours || [],
            isOpen: checkIsOpen(clinic),
            specialty: clinic.specialty || 'عيادة عامة',
            hasHomeVisit: Array.isArray(clinic.services) && clinic.services.some(s =>
              s.name === 'زيارة منزلية' || s.name_en === 'Home Visit' || s.service_name === 'زيارة منزلية'
            ),
            services: Array.isArray(clinic.services) ? clinic.services : [],
            servicesCount: clinic.services?.length || 0,
            vetsCount: 0
          }));
          setClinics(transformedClinics);
        }
      } catch (error) {
        console.error('Error fetching clinics:', error);
        if (isMounted) {
          toast.error('فشل في تحميل العيادات. يرجى المحاولة لاحقاً.');
          setClinics([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchClinics();

    return () => {
      isMounted = false;
    };
  }, []);


  // Filter clinics based on all criteria
  const filteredClinics = clinics.filter(clinic => {
    // Search filter: check name and address
    const matchesSearch = clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clinic.address.toLowerCase().includes(searchTerm.toLowerCase());

    // City filter
    const matchesCity = selectedCity === 'all' || clinic.city === selectedCity;

    // Specialty filter
    const matchesSpecialty = selectedSpecialty === 'all' || clinic.specialty === selectedSpecialty;

    // Hours filter: check if open now or 24/7
    const matchesHours = selectedHours === 'all' ||
      (selectedHours === 'مفتوح الآن' && clinic.isOpen) ||
      (selectedHours === '24 ساعة' && clinic.is24Hours);

    // Services filter: check if clinic has ALL selected services
    // If no services selected, show all clinics
    const matchesServices = selectedServices.length === 0 ||
      selectedServices.every(selectedService =>
        clinic.services?.some(clinicService =>
          clinicService.name === selectedService ||
          clinicService.service_name === selectedService
        )
      );

    // Home visit filter - Currently disabled as API doesn't return this data correctly
    // All clinics from API have hasHomeVisit: false
    const matchesHomeVisit = !hasHomeVisit || clinic.hasHomeVisit;

    const passes = matchesSearch && matchesCity && matchesSpecialty && matchesHours && matchesServices && matchesHomeVisit;

    // Debug logging
    if (selectedServices.length > 0 || selectedCity !== 'all' || selectedHours !== 'all') {
      console.log(`🔍 Filtering ${clinic.name}:`, {
        matchesSearch,
        matchesCity,
        matchesSpecialty,
        matchesHours,
        matchesServices,
        matchesHomeVisit,
        passes,
        clinicServices: clinic.services?.map(s => s.name || s.service_name)
      });
    }

    return passes;
  });

  const handleServiceToggle = (service) => {
    setSelectedServices(prev =>
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  const clearAllFilters = () => {
    setSelectedCity('all');
    setSelectedSpecialty('all');
    setSelectedHours('all');
    setSelectedServices([]);
    setHasHomeVisit(false);
    setSearchTerm('');
  };

  const handleViewClinic = async (clinic) => {
    try {
      const { data: fullClinic, error: supabaseError } = await supabase
        .from('clinics')
        .select(`
          *,
          services (*),
          veterinarians (*),
          clinic_hours (*),
          clinic_reviews (*, profiles:user_id(full_name))
        `)
        .eq('id', clinic.id)
        .single();

      if (supabaseError) throw supabaseError;
      if (!fullClinic) throw new Error('فشل في تحميل تفاصيل العيادة');

      // Transform services data
      const rawServices = fullClinic.services?.map(s => ({
        name: s.name,
        name_en: s.name_en,
        description: s.description,
        price: parseFloat(s.price) || 0,
        image: s.image
      })) || [];

      const transformedClinic = {
        ...clinic,
        services: enhanceServices(rawServices),
        veterinarians: fullClinic.veterinarians || [],
        hours: fullClinic.clinic_hours || [],
        reviews: fullClinic.clinic_reviews?.map(r => ({
          rating: r.rating,
          comment: r.comment,
          created_at: r.created_at,
          userName: r.profiles?.full_name || 'Anonymous',
          date: new Date(r.created_at).toLocaleDateString(),
          userPet: 'Pet Owner'
        })) || []
      };

      // Track clinic visit
      trackClinicVisit(clinic.id, {
        id: clinic.id,
        name: clinic.name,
        image: clinic.image,
        specialty: clinic.specialty,
        city: clinic.city,
        address: clinic.address,
        rating: clinic.rating
      });

      setSelectedClinic(transformedClinic);
      setShowClinicModal(true);
    } catch (error) {
      console.error('Error fetching clinic details:', error);
      toast.error('فشل في تحميل تفاصيل العيادة');
    }
  };

  const handleBookAppointment = async (clinic, e) => {
    if (e) e.stopPropagation();

    // Track clinic visit
    trackClinicVisit(clinic.id, {
      id: clinic.id,
      name: clinic.name,
      image: clinic.image,
      specialty: clinic.specialty,
      city: clinic.city,
      address: clinic.address,
      rating: clinic.rating
    });

    // Fetch full details if needed (to get services)
    if (!clinic.services || clinic.services.length === 0) {
      try {
        const toastId = toast.loading('جاري تحميل تفاصيل العيادة...');
        const { data: fullClinic, error } = await supabase
          .from('clinics')
          .select('*, services(*)')
          .eq('id', clinic.id)
          .single();

        toast.dismiss(toastId);

        if (error) throw error;
        if (!fullClinic) throw new Error('فشل في تحميل تفاصيل العيادة');

        const rawServices = fullClinic.services?.map(s => ({
          name: s.name,
          name_en: s.name_en,
          description: s.description,
          price: parseFloat(s.price) || 0,
          image: s.image
        })) || [];

        const transformedClinic = {
          ...clinic,
          services: enhanceServices(rawServices)
        };
        setSelectedClinic(transformedClinic);
      } catch (err) {
        console.error(err);
        // Fallback to basic info if fetch fails
        setSelectedClinic(clinic);
      }
    } else {
      setSelectedClinic(clinic);
    }

    setShowBookingModal(true);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedCity !== 'all') count++;
    if (selectedSpecialty !== 'all') count++;
    if (selectedHours !== 'all') count++;
    if (selectedServices.length > 0) count++;
    if (hasHomeVisit) count++;
    if (searchTerm) count++;
    return count;
  };

  if (loading) {
    return (
      <Layout>
        <PetLoading message="جاري البحث عن أفضل العيادات من أجلك..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen mt-4" dir="rtl">
        <SearchHeader />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <FiltersSection
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
            selectedSpecialty={selectedSpecialty}
            setSelectedSpecialty={setSelectedSpecialty}
            selectedHours={selectedHours}
            setSelectedHours={setSelectedHours}
            selectedServices={selectedServices}
            handleServiceToggle={handleServiceToggle}
            hasHomeVisit={hasHomeVisit}
            setHasHomeVisit={setHasHomeVisit}
            showFilters={showFilters}
            setShowFilters={setShowFilters}
            clearAllFilters={clearAllFilters}
            getActiveFiltersCount={getActiveFiltersCount}
          />

          <div className="mt-4 text-right">
            <span className="text-sm text-gray-600">
              {filteredClinics.length} عيادة متاحة
            </span>
          </div>
        </div>

        {/* Clinics Grid */}
        {filteredClinics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClinics.map(clinic => (
              <ClinicCard
                key={clinic.id}
                clinic={clinic}
                isFavorite={isFavorite(clinic.id)}
                onToggleFavorite={(id) => toggleFavorite(id, 'clinic')}
                onViewClinic={handleViewClinic}
                onBookAppointment={handleBookAppointment}
              />
            ))}
          </div>
        ) : (
          <NoResults clearAllFilters={clearAllFilters} />
        )}

        {/* Modals */}
        {showClinicModal && selectedClinic && (
          <ClinicModal
            clinic={selectedClinic}
            isOpen={showClinicModal}
            onClose={() => setShowClinicModal(false)}
            onBookAppointment={handleBookAppointment}
            isFavorite={selectedClinic ? isFavorite(selectedClinic.id) : false}
            onToggleFavorite={(id) => toggleFavorite(id, 'clinic')}
          />
        )}

        {showBookingModal && selectedClinic && (
          <BookingModal
            clinic={selectedClinic}
            onClose={() => setShowBookingModal(false)}
            onConfirm={(bookingData) => {
              setShowBookingModal(false);
              console.log('تم الحجز بنجاح:', bookingData);
            }}
          />
        )}
      </div>
    </Layout>
  );
};

// No Results Component
const NoResults = ({ clearAllFilters }) => (
  <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
    <div className="text-gray-400 text-6xl mb-4">🏥</div>
    <h3 className="text-xl font-semibold text-gray-600 mb-2">لا توجد عيادات</h3>
    <p className="text-gray-500">لم نتمكن من العثور على عيادات تطابق بحثك</p>
    <button
      onClick={clearAllFilters}
      className="mt-4 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
    >
      عرض جميع العيادات
    </button>
  </div>
);

export default NearbyClinics;
