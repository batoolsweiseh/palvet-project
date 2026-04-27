import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Search, Filter, PawPrint, User as UserIcon, FileText, Activity, Calendar, ChevronRight } from 'lucide-react';
import PetDetailsPanel from '../../components/clinics/PetDetailsPanel';
import { useAuth } from '../../context/AuthContext';

import { api } from '../../utils/api';

const ClinicPets = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterSpecies, setFilterSpecies] = useState('all');
    const [selectedPet, setSelectedPet] = useState(null);

    // State for data
    const [pets, setPets] = useState([]);
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(true);

    // Fetch patients
    useEffect(() => {
        const fetchPatients = async () => {
            if (!user?.id) return;
            try {
                setIsLoading(true);
                const response = await fetch('/api/clinic/patients.php', {
                    headers: { 'X-User-Id': user.id }
                });
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        setPets(result.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching patients:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPatients();
    }, [user]);

    // Filter pets
    const filteredPets = pets.filter(pet => {
        const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            pet.owner.name.toLowerCase().includes(searchQuery.toLowerCase());

        const petSpecies = pet.species?.toLowerCase();
        let matchesSpecies = filterSpecies === 'all';
        if (!matchesSpecies) {
            if (filterSpecies === 'dog') matchesSpecies = (petSpecies === 'dog' || petSpecies === 'كلب');
            else if (filterSpecies === 'cat') matchesSpecies = (petSpecies === 'cat' || petSpecies === 'قطة');
            else if (filterSpecies === 'bird') matchesSpecies = (petSpecies === 'bird' || petSpecies === 'طير' || petSpecies === 'عصفور');
            else matchesSpecies = petSpecies === filterSpecies;
        }

        return matchesSearch && matchesSpecies;
    });

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-800">إدارة الحيوانات</h1>
                    <p className="text-gray-600">سجل الحيوانات المسجلة في العيادة</p>
                </div>

                {/* Search and Filter */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="ابحث عن حيوان أو مالك..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setFilterSpecies('all')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterSpecies === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                الكل
                            </button>
                            <button
                                onClick={() => setFilterSpecies('dog')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterSpecies === 'dog'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                كلاب
                            </button>
                            <button
                                onClick={() => setFilterSpecies('cat')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterSpecies === 'cat'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                قطط
                            </button>
                            <button
                                onClick={() => setFilterSpecies('bird')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterSpecies === 'bird'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                طيور
                            </button>
                        </div>
                    </div>
                </div>

                {/* Pets Grid */}
                {isLoading ? (
                    <div className="text-center py-12 text-gray-500">جاري التحميل...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredPets.map((pet) => (
                            <div
                                key={pet.id}
                                onClick={() => setSelectedPet(pet)}
                                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-all hover:border-blue-300 group"
                            >
                                <div className="relative h-48">
                                    <img
                                        src={api.getImageUrl(pet.image)}
                                        alt={pet.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150'; }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                                        <span className="text-white font-medium flex items-center gap-2">
                                            عرض التفاصيل <ChevronRight size={16} />
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900">{pet.name}</h3>
                                            <p className="text-sm text-gray-500">{pet.species} • {pet.breed}</p>
                                        </div>
                                        <span className={`
                                            px-2 py-1 rounded-full text-xs font-medium
                                            ${pet.vaccinations.some(v => v.status === 'due-soon')
                                                ? 'bg-orange-100 text-orange-700'
                                                : 'bg-green-100 text-green-700'
                                            }
                                        `}>
                                            {pet.vaccinations.some(v => v.status === 'due-soon') ? 'تطعيم قريب' : 'صحي'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                                        <UserIcon size={16} className="text-gray-400" />
                                        <span>{pet.owner.name}</span>
                                    </div>

                                    <div className="flex gap-2 text-xs text-gray-500 border-t pt-3">
                                        <div className="flex-1 text-center">
                                            <p className="font-bold text-gray-900">{pet.age}</p>
                                            <p>سنوات</p>
                                        </div>
                                        <div className="w-px bg-gray-200"></div>
                                        <div className="flex-1 text-center">
                                            <p className="font-bold text-gray-900">{pet.gender}</p>
                                            <p>الجنس</p>
                                        </div>
                                        <div className="w-px bg-gray-200"></div>
                                        <div className="flex-1 text-center">
                                            <p className="font-bold text-gray-900">{pet.medicalFiles.length}</p>
                                            <p>ملفات</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!isLoading && filteredPets.length === 0 && (
                    <div className="text-center py-12">
                        <PawPrint size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">لا توجد حيوانات</h3>
                        <p className="text-gray-500">لم يتم العثور على حيوانات تطابق بحثك</p>
                    </div>
                )}

                {/* Pet Details Panel */}
                {selectedPet && (
                    <PetDetailsPanel pet={selectedPet} onClose={() => setSelectedPet(null)} />
                )}
            </div>
        </Layout>
    );
};

export default ClinicPets;
