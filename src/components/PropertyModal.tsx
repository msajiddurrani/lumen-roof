import { useEffect, useState } from 'react';
import { Bookmark, Check, X } from 'lucide-react';
import type { PropertyListing } from '../data/properties';
import { formatCurrency } from '../utils/realestate';

interface PropertyModalProps {
  property: PropertyListing | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onBookViewing: (propertyId: string) => void;
}

export function PropertyModal({
  property,
  isSaved,
  onClose,
  onToggleSave,
  onBookViewing,
}: PropertyModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [property, onClose]);

  if (!property) return null;

  const activePhoto = property.gallery[activePhotoIndex] ?? { url: property.image, label: property.title };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto animate-overlay-in"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-property-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-[#141b24] w-full max-w-4xl rounded-t-2xl sm:rounded-2xl overflow-hidden border border-stone-200 shadow-2xl max-h-[94dvh] sm:max-h-[92vh] flex flex-col animate-modal-in"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-stone-200 shrink-0">
          <div className="text-xs text-stone-500">
            {property.region} · {property.style} · Built {property.yearBuilt}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close residence details"
            className="inline-flex items-center justify-center w-10 h-10 -mr-1.5 rounded-lg text-stone-500 hover:text-[#141b24] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain p-5 sm:p-8 space-y-6 sm:space-y-8">
          {/* Gallery */}
          <div>
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-stone-100 mb-3">
              <img
                src={activePhoto.url}
                alt={`${property.title} — ${activePhoto.label}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {property.gallery.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {property.gallery.map((g, idx) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.97] ${
                      activePhotoIndex === idx
                        ? 'bg-[#141b24] text-white border-[#141b24]'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Price Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h2 id="modal-property-title" className="text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                {property.title}
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                {property.location} · Architect: {property.architect}
              </p>
            </div>
            <div className="sm:text-right">
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#141b24]">
                {formatCurrency(property.price)}
              </div>
              <div className="text-xs font-medium text-[#4f6d1f] tabular-nums mt-0.5">
                {formatCurrency(property.sevenYearSavings)} guaranteed 7-year energy savings
              </div>
            </div>
          </div>

          {/* Spec Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-[#fafaf8] border border-stone-200 rounded-xl">
            <div>
              <div className="text-xs text-stone-500 mb-1">Living Area</div>
              <div className="font-mono tabular-nums font-medium">{property.sqft.toLocaleString()} sq ft</div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Beds / Baths / Lot</div>
              <div className="font-mono tabular-nums font-medium">
                {property.beds} bd · {property.baths} ba · {property.lotAcres} ac
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Solar Roof Array</div>
              <div className="font-mono tabular-nums font-medium">{property.solarKw} kW Flush</div>
            </div>
            <div>
              <div className="text-xs text-stone-500 mb-1">Battery Storage</div>
              <div className="font-mono tabular-nums font-medium">{property.batteryKwh} kWh LFP</div>
            </div>
          </div>

          {/* Overview & Highlights */}
          <div className="grid md:grid-cols-12 gap-8">
            <div className="md:col-span-6">
              <h3 className="text-sm font-medium text-stone-500 mb-2">Architectural Overview</h3>
              <p className="text-[15px] leading-relaxed text-stone-700">{property.description}</p>
            </div>
            <div className="md:col-span-6">
              <h3 className="text-sm font-medium text-stone-500 mb-3">Included Systems & Materials</h3>
              <ul className="space-y-2.5">
                {property.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-stone-700">
                    <Check className="w-4 h-4 text-[#4f6d1f] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4 border-t border-stone-200 bg-[#fafaf8] grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onToggleSave(property.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.98] ${
              isSaved
                ? 'bg-[#141b24] text-white border-[#141b24]'
                : 'bg-white text-[#141b24] border-stone-300 hover:border-[#141b24]'
            }`}
          >
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => onBookViewing(property.id)}
            className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[#141b24] text-white rounded-lg hover:bg-stone-800 transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            Book Viewing
          </button>
        </div>
      </div>
    </div>
  );
}
