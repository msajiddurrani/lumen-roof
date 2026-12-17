import { useEffect, useState } from 'react';
import { PROPERTIES, type PropertyListing } from './data/properties';
import { HeroFog } from './components/HeroFog';
import { PropertyListings } from './components/PropertyListings';
import { ArchitectureSection } from './components/ArchitectureSection';
import { MortgageCalculator } from './components/MortgageCalculator';
import { TourAndFooter } from './components/TourAndFooter';
import { PropertyModal } from './components/PropertyModal';
import { SavedDrawer } from './components/SavedDrawer';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { StickyNav } from './components/StickyNav';
import {
  NAV_SECTIONS,
  detectActiveSection,
  navigateToSection,
  type SectionId,
} from './utils/scroll';

const STORAGE_KEY = 'lumen_roof_saved_residences';

export default function App() {
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [preselectedTourPropertyId, setPreselectedTourPropertyId] = useState<string>(PROPERTIES[0].id);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [stickyNavVisible, setStickyNavVisible] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    let rafId = 0;

    const updateNavigationState = () => {
      rafId = 0;
      const heroEl = document.querySelector('.hero');
      const heroHeight = heroEl ? heroEl.getBoundingClientRect().height : window.innerHeight;
      setStickyNavVisible(window.scrollY > heroHeight * 0.72);

      const snapshots = NAV_SECTIONS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { id: item.id, top: rect.top, bottom: rect.bottom };
      }).filter((item): item is NonNullable<typeof item> => item !== null);

      setActiveSection(detectActiveSection(snapshots, window.innerHeight));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateNavigationState);
    };

    updateNavigationState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const scrollToTour = (propertyId?: string) => {
    if (propertyId) {
      setPreselectedTourPropertyId(propertyId);
    }
    setSelectedProperty(null);
    setIsSavedOpen(false);
    navigateToSection('tour');
  };

  const savedProperties = PROPERTIES.filter((p) => savedIds.includes(p.id));

  return (
    <div id="top" className="min-h-screen bg-[#fafaf8] text-[#141b24]">
      <ScrollProgressBar />

      <StickyNav
        visible={stickyNavVisible}
        activeSection={activeSection}
        savedCount={savedIds.length}
        onOpenSaved={() => setIsSavedOpen(true)}
        onScheduleTour={() => scrollToTour()}
      />

      <main>
        <HeroFog
          activeSection={activeSection}
          savedCount={savedIds.length}
          onOpenSaved={() => setIsSavedOpen(true)}
          onScheduleTour={() => scrollToTour()}
        />

        <PropertyListings
          listings={PROPERTIES}
          savedIds={savedIds}
          onToggleSave={toggleSave}
          onSelectProperty={setSelectedProperty}
        />

        <ArchitectureSection />

        <MortgageCalculator
          listings={PROPERTIES}
          onBookProperty={(id) => scrollToTour(id)}
        />

        <TourAndFooter
          listings={PROPERTIES}
          preselectedPropertyId={preselectedTourPropertyId}
        />
      </main>

      <PropertyModal
        property={selectedProperty}
        isSaved={selectedProperty ? savedIds.includes(selectedProperty.id) : false}
        onClose={() => setSelectedProperty(null)}
        onToggleSave={toggleSave}
        onBookViewing={(id) => scrollToTour(id)}
      />

      <SavedDrawer
        isOpen={isSavedOpen}
        savedProperties={savedProperties}
        onClose={() => setIsSavedOpen(false)}
        onRemove={toggleSave}
        onSelectProperty={setSelectedProperty}
        onBookTour={(id) => scrollToTour(id)}
      />
    </div>
  );
}
