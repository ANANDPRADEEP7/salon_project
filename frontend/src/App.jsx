import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BackgroundMusicPlayer from './components/common/BackgroundMusicPlayer';
import ScrollCursorIndicator from './components/common/ScrollCursorIndicator';
import ScrollProgressBar from './components/common/ScrollProgressBar';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import HomePage from './pages/HomePage';
import MyBookingsPage from './pages/MyBookingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollProgressBar />
      <ScrollCursorIndicator />
      <BackgroundMusicPlayer />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<HomePage initialSection="services" />} />
        <Route path="/craft" element={<HomePage initialSection="craft" />} />
        <Route path="/gallery" element={<HomePage initialSection="gallery" />} />
        <Route path="/about" element={<HomePage initialSection="about" />} />
        <Route path="/booking" element={<HomePage initialSection="booking" />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
        <Route path="/contact" element={<HomePage initialSection="contact" />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
