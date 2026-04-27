import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import PetPreviewCard from '../../components/home/PetPreviewCard';
import UpcomingAppointmentsWidget from '../../components/home/UpcomingAppointmentsWidget';
import CalendarWidget from '../../components/home/CalendarWidget';
import NotificationsFeed from '../../components/home/NotificationsFeed';
import HealthReminders from '../../components/home/HealthReminders';
import EmptyState from '../../components/home/EmptyState';
import AdviceSlider from '../../components/home/AdviceSlider';
import TopClinicsCard from '../../components/home/TopClinicsCard';
import AdoptionMatchCard from '../../components/home/AdoptionMatchCard';
import DashboardFooter from '../../components/dashboard/DashboardFooter';
import ConsultationsWidget from '../../components/home/ConsultationsWidget';
import ClinicModal from '../../components/clinics/ClinicModal';
import PetLoading from '../../components/ui/PetLoading';
import { Plus, Loader2, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useConsultation } from '../../context/ConsultationContext';
import { api } from '../../utils/api';
import { supabase } from '../../utils/supabase';
import { useFavorites } from '../../hooks/useFavorites';
import Lottie from 'lottie-react';
import useScrollReveal from '../../hooks/useScrollReveal';


const Home = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const { isFavorite, toggleFavorite } = useFavorites();
    useScrollReveal();

    const [loading, setLoading] = useState(true);
    const [pets, setPets] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [reminders, setReminders] = useState([]);
    const [selectedClinic, setSelectedClinic] = useState(null);
    const [showClinicModal, setShowClinicModal] = useState(false);
    const scrollContainerRef = useRef(null);

    const scrollPets = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = 200;
            const container = scrollContainerRef.current;
            container.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) {
                setLoading(false);
                return;
            }
            const userObj = JSON.parse(userStr);

            // Fetch real appointments from Supabase
            const { data: allAppointments, error: aptError } = await supabase
                .from('appointments')
                .select('*, clinics(name)')
                .eq('owner_id', userObj.id);

            if (aptError) throw aptError;

            // Filter upcoming appointments (today and future)
            const todayStr = new Date().toLocaleDateString('en-CA');

            const upcomingAppointments = (allAppointments || [])
                .filter(apt => {
                    const aptDateStr = apt.booking_date;
                    return aptDateStr >= todayStr && apt.status !== 'cancelled';
                })
                .sort((a, b) => new Date(a.booking_date) - new Date(b.booking_date))
                .map(apt => {
                    const aptDate = new Date(apt.booking_date);
                    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

                    // Parse services if string
                    let services = [];
                    try {
                        services = typeof apt.services === 'string' ? JSON.parse(apt.services) : apt.services;
                    } catch (_err) { services = []; }
                    const mainService = (services && services.length > 0) ? (services[0].name || services[0]) : 'موعد';

                    return {
                        id: apt.id,
                        title: mainService,
                        petName: apt.pet_name || 'حيوان أليف',
                        time: apt.booking_time ? apt.booking_time.substring(0, 5) : '',
                        date: apt.booking_date,
                        day: aptDate.getDate().toString(),
                        month: monthNames[aptDate.getMonth()],
                        clinic: apt.clinics?.name || 'عيادة',
                        status: apt.status,
                        statusText: apt.status === 'confirmed' ? 'مؤكد' : apt.status === 'pending' ? 'قيد الانتظار' : apt.status
                    };
                });

            setAppointments(upcomingAppointments);

            // Fetch real pets from Supabase
            const { data: petsData, error: petsError } = await supabase
                .from('pets')
                .select('*')
                .eq('owner_id', userObj.id);

            if (petsError) throw petsError;
            setPets(petsData || []);

            // Alerts logic remains but can be adapted to Supabase if table exists
            // For now, keeping it empty or mapping if schema allows
            setReminders([]);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const { fetchConsultations } = useConsultation();

    useEffect(() => {
        fetchDashboardData();
        if (user?.id) {
            fetchConsultations({ user_id: user.id });
        }
    }, [user]);

    const handleAddPet = () => {
        navigate('/my-animals');
    };

    const handleViewClinic = async (clinic) => {
        try {
            const toastId = toast.loading('جاري تحميل تفاصيل العيادة...');
            const { data: fullClinic, error } = await supabase
                .from('clinics')
                .select('*')
                .eq('id', clinic.id)
                .single();

            toast.dismiss(toastId);

            if (error) throw error;
            if (!fullClinic) throw new Error('فشل في تحميل تفاصيل العيادة');

            // Compute the best image to use (consistent with card display)
            const displayImage = clinic.logo || clinic.cover_image || clinic.image || fullClinic.logo || fullClinic.cover_image || fullClinic.image;

            const transformedClinic = {
                ...fullClinic, // API data first
                ...clinic,     // Passed data overwrites (like pre-calculated image)
                image: displayImage, // Explicitly set the best image
                services: fullClinic.services?.map(s => ({
                    name: s.service_name || s.name,
                    name_en: s.service_name_en || s.name_en || s.name,
                    description: s.description,
                    price: parseFloat(s.price) || 0
                })) || []
            };
            setSelectedClinic(transformedClinic);
            setShowClinicModal(true);
        } catch (error) {
            console.error('Error fetching clinic details:', error);
            toast.dismiss();

            if (error.message.includes('404')) {
                toast.error('لم يعد هذا المتجر أو العيادة متوفراً');
                // Optional: Refresh dashboard data to remove invalid entry
                fetchDashboardData();
            } else {
                toast.error('فشل في تحميل تفاصيل العيادة');
                // Show basic info if fetch fails but clinic is known
                setSelectedClinic(clinic);
                setShowClinicModal(true);
            }
        }
    };

    if (loading) {
        return (
            <Layout>
                <PetLoading />
            </Layout>
        );
    }

    return (
        <Layout fullWidth>
            <div className="min-h-screen bg-[#f8f9fa] overflow-x-hidden" dir="rtl">
                {/* Advice Slider - Full Width */}
                <AdviceSlider />

                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-8">

                    {/* Main Grid Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Main Content Area */}
                        <div className="lg:col-span-3 space-y-8">
                            {/* Hero Cards / Quick Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="glass-card premium-shadow p-6 rounded-[2rem] border-white/50 hover:scale-[1.02] transition-transform duration-300">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-600">
                                            <Plus size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-lg">أضف حيوان</h3>
                                            <p className="text-xs text-gray-500">سجل بيانات صديقك الجديد</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => navigate('/my-animals')}
                                        className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shine-effect"
                                    >
                                        ابدأ الآن
                                    </button>
                                </div>
                            </div>
                            
                            {/* Welcome Section & Stories */}
                            <div className="mb-4 md:mb-6 scroll-reveal reveal-right">
                                <h1 className="text-4xl font-black text-gray-900 mb-2">
                                    مرحباً، <span className="text-gradient">{(user?.name || 'مربّي الحيوانات')}!</span>
                                </h1>
                                <p className="text-gray-500 font-medium mb-8">إليك نظرة سريعة على حالة أصدقائك الصغار اليوم</p>

                                <div className="flex items-center gap-3 md:gap-4">
                                    {/* Scrollable Container with Arrows */}
                                    <div className="relative group flex-grow min-w-0">
                                        {/* Navigation Arrows & Gradients */}
                                        {pets.length > 5 && (
                                            <>
                                                {/* Gradient Masks */}
                                                <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#f8f9fa] to-transparent z-10 pointer-events-none" />
                                                <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#f8f9fa] to-transparent z-10 pointer-events-none" />

                                                <button
                                                    onClick={() => scrollPets('right')}
                                                    className="absolute -right-2 top-1/2 -translate-y-[calc(50%+8px)] z-20 w-8 h-8 flex items-center justify-center bg-white shadow-md rounded-full text-gray-600 hover:text-green-600 border border-gray-100 transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                                <button
                                                    onClick={() => scrollPets('left')}
                                                    className="absolute -left-2 top-1/2 -translate-y-[calc(50%+8px)] z-20 w-8 h-8 flex items-center justify-center bg-white shadow-md rounded-full text-gray-600 hover:text-green-600 border border-gray-100 transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                            </>
                                        )}

                                        {/* Pets List */}
                                        <div
                                            ref={scrollContainerRef}
                                            className="flex items-center gap-3 md:gap-4 overflow-x-auto pb-4 scrollbar-hide px-1 md:px-2"
                                            style={{ scrollBehavior: 'smooth' }}
                                        >
                                            {pets.map((pet) => (
                                                <div key={pet.id} className="flex flex-col items-center gap-2 min-w-[56px] md:min-w-[64px] cursor-pointer group shrink-0">
                                                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-full p-[2px] bg-gradient-to-tr from-green-400 to-blue-500 group-hover:scale-105 transition-transform duration-200">
                                                        <div className="w-full h-full rounded-full border-2 border-white overflow-hidden bg-white">
                                                            <img
                                                                src={api.getImageUrl(pet.image) || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150"}
                                                                alt={pet.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    </div>
                                                    <span className="text-[10px] md:text-xs font-medium text-gray-700 group-hover:text-gray-900 line-clamp-1">{pet.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Health Reminders - Moved here to the top */}
                            <div className="w-full scroll-reveal reveal-zoom delay-100">
                                <HealthReminders reminders={reminders} />
                            </div>

                            {/* Upcoming Appointments */}
                            <div className="w-full scroll-reveal delay-200">
                                <UpcomingAppointmentsWidget
                                    appointments={appointments.slice(0, 5)}
                                    onRefresh={fetchDashboardData}
                                />
                            </div>

                            {/* Adoption Match - Smart Pet Recommendation */}
                            <div className="w-full mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-1 h-6 bg-green-500 rounded-full"></div>
                                    <h2 className="text-xl font-bold text-gray-800">اقتراحات التبني</h2>
                                </div>
                                <AdoptionMatchCard userId={user?.id} />
                            </div>

                            {/* My Consultations Widget */}
                            <div className="w-full scroll-reveal delay-300 mt-8">
                                <ConsultationsWidget />
                            </div>

                        </div>

                        {/* Sidebar Column (Left) - 4 cols (35%) */}
                        <div className="lg:col-span-4 space-y-6">

                            {/* Sticky Container for Sidebar Widgets */}
                            <div className="lg:sticky lg:top-6 space-y-6">

                                {/* Calendar Widget */}
                                <div className="w-full scroll-reveal reveal-left delay-300">
                                    <CalendarWidget appointments={appointments} />
                                </div>

                                {/* Top Clinics Card */}
                                <div className="w-full scroll-reveal reveal-left delay-400">
                                    <TopClinicsCard onViewClinic={handleViewClinic} />
                                </div>
                            </div>

                        </div>

                    </div >

                </div >

                <DashboardFooter />

            </div >

            {/* Clinic Modal */}
            {
                showClinicModal && selectedClinic && (
                    <ClinicModal
                        clinic={selectedClinic}
                        onClose={() => setShowClinicModal(false)}
                        isFavorite={selectedClinic ? isFavorite(selectedClinic.id) : false}
                        onToggleFavorite={(id) => toggleFavorite(id, 'clinic')}
                        onBookAppointment={() => {
                            setShowClinicModal(false);
                            navigate('/nearby-clinics');
                        }}
                    />
                )
            }
        </Layout >
    );
};

export default Home;
