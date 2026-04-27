// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { ConsultationProvider } from './context/ConsultationContext';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AiAssistant from './pages/AiAssistant';
import EmergencyReport from './pages/EmergencyReport';
import ScrollToTop from './components/ScrollToTop';


//pet owner imports

import PetOwnerProfile from './pages/PetOwnerProfile';
import PetProfile from './pages/PetProfile';
import AdoptAnimal from './pages/petOwners/AdoptAnimal';
import AddPetForAdoption from './pages/petOwners/AddPetForAdoption';
import AdoptionRequests from './pages/petOwners/AdoptionRequests';
import Store from './pages/Store';
import MyAnimals from './pages/petOwners/MyAnimals';
import Home from './pages/petOwners/Home';
import MyConsultations from './pages/petOwners/MyConsultations';
import NearbyClinics from './pages/NearbyClinics';
import Consultations from './pages/petOwners/Consultations';


//clinic imports 
import ClinicProfile from './pages/clinics/ClinicProfile';
import HomeClinic from './pages/clinics/HomeClinic';
import ClinicConsultations from './pages/clinics/ClinicConsultations';

import ClinicInventory from './pages/clinics/ClinicInventory';
import MedicalReports from './pages/clinics/MedicalReports';
import ClinicPets from './pages/clinics/ClinicPets';
import EmergencyDashboard from './pages/clinics/EmergencyDashboard';
import ClinicAds from './pages/clinics/ClinicAds';




import { InventoryProvider } from './context/InventoryContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('authToken');
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ConsultationProvider>
          <InventoryProvider>
            <Router>
              <ScrollToTop />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/emergency-report" element={<EmergencyReport />} />

                {/* Protected Routes (after login) */}
                <Route path="/home" element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                } />

                <Route path="/owner-profile" element={
                  <ProtectedRoute>
                    <PetOwnerProfile />
                  </ProtectedRoute>
                } />


                <Route path="/my-animals" element={
                  <ProtectedRoute>
                    <MyAnimals />
                  </ProtectedRoute>
                } />
                <Route path="/nearby-clinics" element={
                  <ProtectedRoute>
                    <NearbyClinics />
                  </ProtectedRoute>
                } />
                <Route path="/my-consultations" element={
                  <ProtectedRoute>
                    <MyConsultations />
                  </ProtectedRoute>
                } />
                <Route path="/store" element={
                  <ProtectedRoute>
                    <Store />
                  </ProtectedRoute>
                } />

                <Route path="/adopt-animal" element={
                  <ProtectedRoute>
                    <AdoptAnimal />
                  </ProtectedRoute>
                } />
                <Route path="/add-pet-adoption" element={
                  <ProtectedRoute>
                    <AddPetForAdoption />
                  </ProtectedRoute>
                } />
                <Route path="/adoption-requests" element={
                  <ProtectedRoute>
                    <AdoptionRequests />
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } />
                <Route path="/ai-assistant" element={
                  <ProtectedRoute>
                    <AiAssistant />
                  </ProtectedRoute>
                } />
                <Route path="/pet-profile" element={
                  <ProtectedRoute>
                    <PetProfile />
                  </ProtectedRoute>
                } />
                <Route path="/pet-profile/:id" element={
                  <ProtectedRoute>
                    <PetProfile />
                  </ProtectedRoute>
                } />
                <Route path="/my-consultations" element={
                  <ProtectedRoute>
                    <Consultations />
                  </ProtectedRoute>
                } />

                {/* Clinic Routes */}
                <Route path="/clinic-home" element={
                  <ProtectedRoute>
                    <HomeClinic />
                  </ProtectedRoute>
                } />
                <Route path="/clinic-profile" element={
                  <ProtectedRoute>
                    <ClinicProfile />
                  </ProtectedRoute>
                } />
                <Route path="/clinic-consultations" element={
                  <ProtectedRoute>
                    <ClinicConsultations />
                  </ProtectedRoute>
                } />

                <Route path="/clinic-inventory" element={
                  <ProtectedRoute>
                    <ClinicInventory />
                  </ProtectedRoute>
                } />
                <Route path="/clinic-analytics" element={
                  <ProtectedRoute>
                    <MedicalReports />
                  </ProtectedRoute>
                } />
                <Route path="/clinic-pets" element={
                  <ProtectedRoute>
                    <ClinicPets />
                  </ProtectedRoute>
                } />

                {/* New Emergency Dashboard Route */}
                <Route path="/clinic-emergencies" element={
                  <ProtectedRoute>
                    <EmergencyDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/clinic-ads" element={
                  <ProtectedRoute>
                    <ClinicAds />
                  </ProtectedRoute>
                } />


                {/* Redirect to landing page for unknown routes */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>

              <Toaster
                position="top-left"
                reverseOrder={false}
                gutter={8}
                toastOptions={{
                  duration: 5000,
                  style: {
                    background: '#10B981',
                    color: '#fff',
                    direction: 'rtl',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    borderRadius: '12px',
                    padding: '12px 20px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#fff',
                      secondary: '#10B981',
                    },
                  },
                  error: {
                    duration: 4000,
                    style: {
                      background: '#10B981',
                      color: '#fff',
                    },
                    iconTheme: {
                      primary: '#fff',
                      secondary: '#10B981',
                    },
                  },
                }}
              />
            </Router>
          </InventoryProvider>
        </ConsultationProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
