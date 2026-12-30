import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PropertyFormPage from './pages/PropertyFormPage';
import MyListingsPage from './pages/MyListingsPage';
import AgentDeskPage from './pages/AgentDeskPage';
import MyActivityPage from './pages/MyActivityPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProfilePage from './pages/ProfilePage';
import SavedPage from './pages/SavedPage';
import ComparePage from './pages/ComparePage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/compare" element={<ComparePage />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-activity"
          element={
            <ProtectedRoute>
              <MyActivityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent-desk"
          element={
            <ProtectedRoute allowedRoles={['AGENT', 'ADMIN']}>
              <AgentDeskPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-listings"
          element={
            <ProtectedRoute allowedRoles={['AGENT', 'ADMIN']}>
              <MyListingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/new"
          element={
            <ProtectedRoute allowedRoles={['AGENT', 'ADMIN']}>
              <PropertyFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/properties/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['AGENT', 'ADMIN']}>
              <PropertyFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      <footer className="footer">
        <span>
          <strong style={{ color: 'var(--kumkum)' }}>Gadapa</strong> — Real Estate Property Management System
        </span>
        <span>Vijayawada · Guntur · Hyderabad</span>
      </footer>
    </>
  );
}
