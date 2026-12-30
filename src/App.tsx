import { useCallback, useState } from 'react';
import { ConsultationSection } from './components/ConsultationSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';

export default function App() {
  const [selectedProjectType, setSelectedProjectType] = useState<string>('');

  const scrollToContact = useCallback(() => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectService = useCallback(
    (serviceTitle: string) => {
      setSelectedProjectType(serviceTitle);
      scrollToContact();
    },
    [scrollToContact],
  );

  return (
    <div className="min-h-screen w-full bg-[#0A0B0D] text-[#F4F1EC]">
      <Header onBookClick={scrollToContact} />
      <main>
        <HeroSection onBookClick={scrollToContact} />
        <ServicesSection onSelectService={handleSelectService} />
        <ReviewsSection />
        <ConsultationSection selectedProjectType={selectedProjectType} />
      </main>
      <Footer />
    </div>
  );
}
