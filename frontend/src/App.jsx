import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import Packages from './pages/Packages';
import BookingForm from './pages/BookingForm';
import Dashboard from './pages/Dashboard';
import MyBookings from './pages/MyBookings';
import Favorites from './pages/Favorites';
import ProfileSettings from './pages/ProfileSettings';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDestinations from './pages/admin/ManageDestinations';
import ManagePackages from './pages/admin/ManagePackages';
import ManageBookings from './pages/admin/ManageBookings';
import ManageUsers from './pages/admin/ManageUsers';
import AdminProfile from './pages/admin/AdminProfile';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProtectedRoute from './components/ProtectedRoute';

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isUserDashboardRoute = ['/dashboard', '/my-bookings', '/favorites', '/profile-settings'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-white">
      {!isAdminRoute && !isUserDashboardRoute && <Navbar />}
      <div className={`${(!isAdminRoute && !isUserDashboardRoute) ? 'pt-16 lg:pt-18' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/booking/:packageId" element={<ProtectedRoute role="Traveler"><BookingForm /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute role="Traveler"><Dashboard /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute role="Traveler"><MyBookings /></ProtectedRoute>} />
          <Route path="/favorites" element={<ProtectedRoute role="Traveler"><Favorites /></ProtectedRoute>} />
          <Route path="/profile-settings" element={<ProtectedRoute role="Traveler"><ProfileSettings /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/destinations" element={<ProtectedRoute role="Admin"><ManageDestinations /></ProtectedRoute>} />
          <Route path="/admin/packages" element={<ProtectedRoute role="Admin"><ManagePackages /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute role="Admin"><ManageBookings /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="Admin"><ManageUsers /></ProtectedRoute>} />
          <Route path="/admin/profile" element={<ProtectedRoute role="Admin"><AdminProfile /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
      {!isAdminRoute && !isUserDashboardRoute && <Footer />}
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;