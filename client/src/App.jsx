import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AlbumDetail from './pages/AlbumDetail';
import Admin from './pages/Admin';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PlaceholderPage from './pages/PlaceholderPage';
import Dashboard from './pages/Dashboard';
import AlbumsPage from './pages/AlbumsPage';
import MemoriesPage from './pages/MemoriesPage';
import MemoryDetailPage from './pages/MemoryDetailPage';
import TimelinePage from './pages/TimelinePage';
import FavoritesPage from './pages/FavoritesPage';
import SearchPage from './pages/SearchPage';
import FamilyPage from './pages/FamilyPage';
import LocationsPage from './pages/LocationsPage';
import AIPage from './pages/AIPage';
import StoriesPage from './pages/StoriesPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AppLayout from './components/layout/AppLayout';
import BackgroundMusic from './components/BackgroundMusic';

const RootRoute = () => {
  const token = localStorage.getItem('token');
  return token ? <Navigate to="/dashboard" replace /> : <HomePage />;
};

const Placeholder = ({ title, description, badge }) => (
  <PlaceholderPage title={title} description={description} badge={badge} />
);

export default function App() {
  return <Router>
    <BackgroundMusic />
    <Routes>
      <Route path="/" element={<RootRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/about" element={<AboutPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/albums" element={<AlbumsPage />} />
          <Route path="/memories" element={<MemoriesPage />} />
          <Route path="/memories/:id" element={<MemoryDetailPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/family" element={<FamilyPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/ai" element={<AIPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/albums/:id" element={<AlbumDetail />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/users" element={<Placeholder title="User Management" description="Quản lý người dùng và quyền truy cập trong hệ thống." badge="Admin" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Router>;
}
