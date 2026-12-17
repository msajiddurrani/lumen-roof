import { useState } from 'react';
import { Bookmark, Menu, X } from 'lucide-react';
import { NAV_SECTIONS, navigateToSection, type SectionId } from '../utils/scroll';

interface StickyNavProps {
  visible: boolean;
  activeSection: SectionId | null;
  savedCount: number;
  onOpenSaved: () => void;
  onScheduleTour: () => void;
}

export function StickyNav({
  visible,
  activeSection,
  savedCount,
  onOpenSaved,
  onScheduleTour,
}: StickyNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: SectionId | 'top') => {
    setMobileMenuOpen(false);
    navigateToSection(id);
  };

  return (
    <div
      className={`fixed top-[2px] left-0 right-0 z-30 transition-all duration-300 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-3 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      <div className="bg-[#fafaf8]/95 backdrop-blur-md border-b border-stone-200/90 text-[#141b24]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 sm:h-15 flex items-center justify-between gap-3">
          <a
            href="#top"
            tabIndex={visible ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.025em] text-[#141b24] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#141b24] rounded-sm"
          >
            <svg viewBox="0 0 40 40" className="w-6 h-6 shrink-0" aria-hidden="true">
              <g fill="#4f6d1f">
                <path id="sticky-ray" d="M18.3 3.5h3.4l.9 8.4h-5.2Z" />
                <use href="#sticky-ray" transform="rotate(30 20 20)" />
                <use href="#sticky-ray" transform="rotate(60 20 20)" />
                <use href="#sticky-ray" transform="rotate(90 20 20)" />
                <use href="#sticky-ray" transform="rotate(120 20 20)" />
                <use href="#sticky-ray" transform="rotate(150 20 20)" />
                <use href="#sticky-ray" transform="rotate(180 20 20)" />
                <use href="#sticky-ray" transform="rotate(210 20 20)" />
                <use href="#sticky-ray" transform="rotate(240 20 20)" />
                <use href="#sticky-ray" transform="rotate(270 20 20)" />
                <use href="#sticky-ray" transform="rotate(300 20 20)" />
                <use href="#sticky-ray" transform="rotate(330 20 20)" />
              </g>
            </svg>
            <span>Lumen Roof</span>
          </a>

          <nav aria-label="Sticky section navigation" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_SECTIONS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      tabIndex={visible ? 0 : -1}
                      aria-current={active ? 'location' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`relative py-1.5 text-[14px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#141b24] rounded-sm ${
                        active ? 'text-[#141b24]' : 'text-stone-500 hover:text-[#141b24]'
                      }`}
                    >
                      {item.label}
                      <span
                        className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#4f6d1f] transition-transform duration-200 origin-left ${
                          active ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={onOpenSaved}
              className="hidden sm:inline-flex text-[13.5px] font-medium text-stone-700 hover:text-[#141b24] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#141b24] rounded-sm px-1"
            >
              Saved ({savedCount})
            </button>
            <button
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => {
                setMobileMenuOpen(false);
                onScheduleTour();
              }}
              className="h-9 px-3.5 sm:px-4 text-[13.5px] font-medium bg-[#141b24] text-white rounded-full hover:bg-stone-800 transition-colors whitespace-nowrap cursor-pointer active:scale-[0.97]"
            >
              Schedule Tour
            </button>
            <button
              type="button"
              tabIndex={visible ? 0 : -1}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle section menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-200 text-[#141b24] hover:bg-stone-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && visible && (
          <nav
            aria-label="Mobile section navigation"
            className="md:hidden border-t border-stone-200 bg-[#fafaf8] px-4 py-3.5 space-y-2.5 animate-overlay-in"
          >
            <ul className="grid grid-cols-2 gap-2">
              {NAV_SECTIONS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-xl text-[14.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[#141b24] text-white'
                          : 'bg-stone-100 text-[#141b24] active:bg-stone-200'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSaved();
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-[14px] font-medium text-[#141b24] flex items-center justify-between cursor-pointer active:bg-stone-100"
            >
              <span className="inline-flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#4f6d1f]" aria-hidden="true" />
                <span>Saved Residences</span>
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 tabular-nums">
                {savedCount}
              </span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
