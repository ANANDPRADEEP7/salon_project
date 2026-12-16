import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useState } from 'react';
import Preloader from '../components/common/Preloader';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import AboutSection from '../components/sections/AboutSection';
import BookingSection from '../components/sections/BookingSection';
import ContactSection from '../components/sections/ContactSection';
import CraftSection from '../components/sections/CraftSection';
import GallerySection from '../components/sections/GallerySection';
import HeroSection from '../components/sections/HeroSection';
import ServicesSection from '../components/sections/ServicesSection';
import SignatureToolsSection from '../components/sections/SignatureToolsSection';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import { publicApi } from '../services/api';

export default function HomePage({ initialSection = '' }) {
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedBarberId, setSelectedBarberId] = useState('');

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [svcRes, barbRes, galRes, testRes] = await Promise.all([
        publicApi.getServices(),
        publicApi.getBarbers(),
        publicApi.getGallery(),
        publicApi.getTestimonials(),
      ]);

      const svcList = svcRes.data?.data || [];
      const barbList = barbRes.data?.data || [];

      setServices(svcList);
      setBarbers(barbList);
      setGallery(galRes.data?.data || []);
      setTestimonials(testRes.data?.data || []);

      if (svcList.length > 0) setSelectedServiceId((prev) => prev || String(svcList[0].id));
      if (barbList.length > 0) setSelectedBarberId((prev) => prev || String(barbList[0].id));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to connect to MARAAS Men Salon API server. Ensure Laravel backend is running on port 8001.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
        if (initialSection) {
          document.getElementById(initialSection)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loading, initialSection]);

  const handleBookService = (serviceId) => {
    setSelectedServiceId(String(serviceId));
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#1A1013]">
      <Preloader />
      <Navbar />

      <main>
        <HeroSection />
        <SignatureToolsSection />
        <CraftSection />
        <ServicesSection
          services={services}
          loading={loading}
          error={error}
          onRetry={fetchContent}
          onBookService={handleBookService}
        />
        <GallerySection images={gallery} loading={loading} />
        <AboutSection />
        <BookingSection
          services={services}
          barbers={barbers}
          selectedServiceId={selectedServiceId}
          selectedBarberId={selectedBarberId}
          onSelectServiceId={setSelectedServiceId}
        />
        <TestimonialsSection testimonials={testimonials} loading={loading} />
        <ContactSection />
      </main>

      <Footer services={services} gallery={gallery} />
    </div>
  );
}
