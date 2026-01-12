import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/sonner';
import '@/App.css';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User Portal
import UserLayout from './pages/user/UserLayout';
import UserHome from './pages/user/Home';
import Services from './pages/user/Services';
import ServiceDetails from './pages/user/ServiceDetails';
import BookingForm from './pages/user/BookingForm';
import MyBookings from './pages/user/MyBookings';
import BookingDetails from './pages/user/BookingDetails';
import UserProfile from './pages/user/Profile';

// Admin Portal
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import Cities from './pages/admin/Cities';
import Categories from './pages/admin/Categories';
import ServicesManagement from './pages/admin/Services';
import Pricing from './pages/admin/Pricing';
import StaffManagement from './pages/admin/Staff';
import BookingsManagement from './pages/admin/Bookings';
import Reviews from './pages/admin/Reviews';

// Staff Portal
import StaffLayout from './pages/staff/StaffLayout';
import StaffBookings from './pages/staff/Bookings';
import StaffJobDetails from './pages/staff/JobDetails';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/" />;
  }

  return children;
};

function AppRoutes() {
  const { currentUser, userRole } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!currentUser ? <Register /> : <Navigate to="/" />} />

      {/* User Portal */}
      <Route
        path="/"
        element={
          <ProtectedRoute allowedRoles={['USER']}>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserHome />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:id" element={<ServiceDetails />} />
        <Route path="book/:serviceId" element={<BookingForm />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="bookings/:id" element={<BookingDetails />} />
        <Route path="profile" element={<UserProfile />} />
      </Route>

      {/* Admin Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="cities" element={<Cities />} />
        <Route path="categories" element={<Categories />} />
        <Route path="services" element={<ServicesManagement />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="staff" element={<StaffManagement />} />
        <Route path="bookings" element={<BookingsManagement />} />
        <Route path="reviews" element={<Reviews />} />
      </Route>

      {/* Staff Portal */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={['STAFF']}>
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StaffBookings />} />
        <Route path="jobs/:id" element={<StaffJobDetails />} />
      </Route>

      {/* Redirect based on role */}
      <Route
        path="*"
        element={
          currentUser ? (
            userRole === 'ADMIN' ? <Navigate to="/admin" /> :
            userRole === 'STAFF' ? <Navigate to="/staff" /> :
            <Navigate to="/" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;