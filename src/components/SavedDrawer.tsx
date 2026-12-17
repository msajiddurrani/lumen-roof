import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import type { PropertyListing } from '../data/properties';
import { formatCurrency } from '../utils/realestate';

interface SavedDrawerProps {
  isOpen: boolean;
  savedProperties: PropertyListing[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectProperty: (property: PropertyListing) => void;
  onBookTour: (propertyId?: string) => void;
}

export function SavedDrawer({
  isOpen,
  savedProperties,
  onClose,
  onRemove,
  onSelectProperty,
  onBookTour,
}: SavedDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end animate-overlay-in"
      role="presentation"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Saved Residences Shortlist"
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-[#141b24] w-full max-w-md h-dvh flex flex-col border-l border-stone-200 shadow-2xl animate-drawer-in"
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium">Saved Residences</h2>
            <p className="text-xs text-stone-500 tabular-nums">
              {savedProperties.length} {savedProperties.length === 1 ? 'home' : 'homes'} shortlisted
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved residences drawer"
            className="inline-flex items-center justify-center w-10 h-10 -mr-1.5 rounded-lg text-stone-500 hover:text-[#141b24] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
          {savedProperties.length === 0 ? (
            <div className="text-center py-14 px-4 border border-dashed border-stone-300 rounded-xl">
              <p className="text-sm font-medium text-[#141b24] mb-1">Your shortlist is empty</p>
              <p className="text-xs text-stone-500 leading-relaxed">
                Click the Save icon on any residence to compare floor plans, solar capacity, and book a combined private tour.
              </p>
            </div>
          ) : (
            savedProperties.map((item) => (
              <div
                key={item.id}
                className="border border-stone-200 hover:border-stone-300 rounded-xl overflow-hidden bg-[#fafaf8] flex flex-col transition-colors"
              >
                <div className="flex gap-4 p-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 object-cover rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProperty(item);
                        }}
                        className="text-sm font-medium text-left hover:underline truncate cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.title} from shortlist`}
                        className="text-stone-400 hover:text-red-600 p-1 shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="text-xs text-stone-500 mb-2">{item.location}</div>
                    <div className="font-mono tabular-nums text-sm font-medium text-[#141b24]">
                      {formatCurrency(item.price)}
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-stone-500 mt-1">
                      {item.beds} bd · {item.sqft.toLocaleString()} sf · {item.solarKw} kW
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-5 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-6 border-t border-stone-200 bg-[#fafaf8]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookTour(savedProperties[0]?.id);
            }}
            className="w-full min-h-[46px] py-3 text-sm font-medium bg-[#141b24] text-white rounded-lg hover:bg-stone-800 transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            {savedProperties.length > 0 ? 'Schedule Viewing for Shortlist' : 'Schedule Advisory Call'}
          </button>
        </div>
      </aside>
    </div>
  );
}
