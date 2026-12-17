import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  REGIONAL_OFFICES,
  getResidenceMapPins,
  type PropertyListing,
} from '../data/properties';
import {
  formatCurrency,
  type TourFormErrors,
  type TourFormInput,
  validateTourForm,
} from '../utils/realestate';
import { navigateToSection, type SectionId } from '../utils/scroll';
import { ResidenceLocationMap } from './ResidenceLocationMap';
import { ScrollReveal } from './ScrollReveal';

interface TourAndFooterProps {
  listings: PropertyListing[];
  preselectedPropertyId: string;
}

const VIEWING_WINDOWS: TourFormInput['viewingWindow'][] = [
  'Morning (9am–12pm)',
  'Afternoon (1pm–4pm)',
  'Dusk Lighting (5pm–7pm)',
];

const FOOTER_LINKS: Array<{ id: SectionId; label: string }> = [
  { id: 'properties', label: 'Residences' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'tour', label: 'Private Tours' },
];

export function TourAndFooter({
  listings,
  preselectedPropertyId,
}: TourAndFooterProps) {
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const selectRef = useRef<HTMLSelectElement | null>(null);
  const [form, setForm] = useState<TourFormInput>({
    fullName: '',
    email: '',
    phone: '',
    propertyId: preselectedPropertyId || listings[0].id,
    viewingWindow: 'Dusk Lighting (5pm–7pm)',
    notes: '',
  });
  const [errors, setErrors] = useState<TourFormErrors>({});
  const [submittedBooking, setSubmittedBooking] = useState<{
    name: string;
    propertyTitle: string;
    window: string;
    email: string;
  } | null>(null);

  const mapPins = useMemo(() => getResidenceMapPins(listings), [listings]);

  useEffect(() => {
    if (preselectedPropertyId) {
      setForm((prev) => ({ ...prev, propertyId: preselectedPropertyId }));
    }
  }, [preselectedPropertyId]);

  const handleSelectPinForTour = (propertyId: string) => {
    setSubmittedBooking(null);
    setForm((prev) => ({ ...prev, propertyId }));
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => selectRef.current?.focus({ preventScroll: true }), 260);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTourForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    const chosen = listings.find((p) => p.id === form.propertyId) ?? listings[0];
    setErrors({});
    setSubmittedBooking({
      name: form.fullName.trim(),
      propertyTitle: chosen.title,
      window: form.viewingWindow,
      email: form.email.trim(),
    });
  };

  return (
    <>
      <section id="tour" className="bg-[#fafaf8] text-[#141b24] py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10 sm:space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 items-start">
            {/* Advisory Offices */}
            <ScrollReveal className="lg:col-span-5">
              <div className="space-y-7 sm:space-y-8">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-stone-500 mb-2.5">
                    Private Brokerage
                  </p>
                  <h2 className="text-[28px] sm:text-4xl font-medium tracking-[-0.028em] leading-[1.1] text-[#141b24] mb-4 text-balance">
                    Walk the property in morning daylight or at dusk
                  </h2>
                  <p className="text-[15.5px] leading-relaxed text-stone-600">
                    Our regional advisors lead private viewings covering site orientation, thermal envelope details, and full solar and battery performance disclosures.
                  </p>
                </div>

                <div className="border-t border-stone-200 pt-6 grid grid-cols-2 gap-5 sm:gap-6">
                  {REGIONAL_OFFICES.map((office) => (
                    <div key={office.city}>
                      <h3 className="text-sm font-semibold tracking-tight text-[#141b24] mb-1">
                        {office.city}
                      </h3>
                      <p className="text-[13px] sm:text-xs text-stone-600">{office.address}</p>
                      <p className="text-[13px] sm:text-xs font-mono tabular-nums text-stone-500 mt-1">
                        {office.phone}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Validated Tour Request Form */}
            <ScrollReveal delayMs={100} className="lg:col-span-7">
              <div
                ref={formCardRef}
                className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 lg:p-10"
              >
                {submittedBooking ? (
                  <div className="py-6 space-y-5" role="status" aria-live="polite">
                    <div className="inline-flex items-center gap-2 text-[#4f6d1f] font-medium text-sm">
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      <span>Private Viewing Request Confirmed</span>
                    </div>
                    <h3 className="text-2xl font-medium tracking-tight text-[#141b24]">
                      Thank you, {submittedBooking.name}.
                    </h3>
                    <p className="text-sm leading-relaxed text-stone-600">
                      A regional advisor will send confirmation details and full solar performance disclosures for{' '}
                      <strong className="font-medium text-[#141b24]">{submittedBooking.propertyTitle}</strong> (
                      {submittedBooking.window}) to{' '}
                      <span className="font-mono">{submittedBooking.email}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedBooking(null);
                        setForm((prev) => ({
                          ...prev,
                          fullName: '',
                          email: '',
                          phone: '',
                          notes: '',
                        }));
                      }}
                      className="px-4 py-2.5 text-sm font-medium bg-stone-100 text-[#141b24] rounded-lg hover:bg-stone-200 transition-colors cursor-pointer active:scale-[0.98]"
                    >
                      Schedule Another Viewing
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="tour-name" className="block text-sm font-medium text-[#141b24] mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="tour-name"
                          type="text"
                          value={form.fullName}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, fullName: e.target.value }));
                            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }}
                          placeholder="Claire Halstead"
                          aria-invalid={!!errors.fullName}
                          className="w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg transition-colors focus:outline-none focus:border-[#141b24]"
                        />
                        {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
                      </div>

                      <div>
                        <label htmlFor="tour-email" className="block text-sm font-medium text-[#141b24] mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="tour-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, email: e.target.value }));
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          placeholder="claire@halstead.co"
                          aria-invalid={!!errors.email}
                          className="w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg transition-colors focus:outline-none focus:border-[#141b24]"
                        />
                        {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="tour-phone" className="block text-sm font-medium text-[#141b24] mb-1.5">
                          Phone Number
                        </label>
                        <input
                          id="tour-phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, phone: e.target.value }));
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                          }}
                          placeholder="(707) 555-0188"
                          aria-invalid={!!errors.phone}
                          className="w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg transition-colors focus:outline-none focus:border-[#141b24]"
                        />
                        {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <label htmlFor="tour-property" className="block text-sm font-medium text-[#141b24] mb-1.5">
                          Residence of Interest
                        </label>
                        <select
                          ref={selectRef}
                          id="tour-property"
                          value={form.propertyId}
                          onChange={(e) => setForm((prev) => ({ ...prev, propertyId: e.target.value }))}
                          className="w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg transition-colors focus:outline-none focus:border-[#141b24] cursor-pointer"
                        >
                          {listings.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title} ({formatCurrency(item.price)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#141b24] mb-2">
                        Preferred Viewing Light
                      </span>
                      <div className="grid sm:grid-cols-3 gap-2">
                        {VIEWING_WINDOWS.map((win) => {
                          const active = form.viewingWindow === win;
                          return (
                            <button
                              key={win}
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, viewingWindow: win }))}
                              className={`min-h-[44px] px-3 py-2.5 text-[13.5px] sm:text-xs font-medium rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                                active
                                  ? 'bg-[#141b24] text-white border-[#141b24]'
                                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                              }`}
                            >
                              {win}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="tour-notes" className="block text-sm font-medium text-[#141b24] mb-1.5">
                        Buyer Notes (Optional)
                      </label>
                      <textarea
                        id="tour-notes"
                        rows={3}
                        value={form.notes}
                        onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                        placeholder="Questions on EV capacity, financing, or architectural disclosures..."
                        className="w-full p-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg transition-colors focus:outline-none focus:border-[#141b24]"
                      />
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-[13px] sm:text-xs text-stone-500">
                        Direct advisory response within 4 business hours.
                      </p>
                      <button
                        type="submit"
                        className="w-full sm:w-auto min-h-[48px] px-6 py-3 text-sm font-medium bg-[#141b24] text-white rounded-lg hover:bg-stone-800 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
                      >
                        Request Private Tour
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </ScrollReveal>
          </div>

          {/* Interactive Portfolio Distribution Map / Regional Directory */}
          <ScrollReveal delayMs={100}>
            <ResidenceLocationMap
              residences={mapPins}
              selectedPropertyId={form.propertyId}
              onSelectForTour={handleSelectPinForTour}
            />
          </ScrollReveal>
        </div>
      </section>

      <footer className="bg-[#0f1723] text-white border-t border-white/10 pt-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-start gap-3">
            <svg viewBox="0 0 40 40" className="w-7 h-7 shrink-0 mt-0.5" aria-hidden="true">
              <g fill="#d8ee8e">
                <path id="footer-ray" d="M18.3 3.5h3.4l.9 8.4h-5.2Z" />
                <use href="#footer-ray" transform="rotate(30 20 20)" />
                <use href="#footer-ray" transform="rotate(60 20 20)" />
                <use href="#footer-ray" transform="rotate(90 20 20)" />
                <use href="#footer-ray" transform="rotate(120 20 20)" />
                <use href="#footer-ray" transform="rotate(150 20 20)" />
                <use href="#footer-ray" transform="rotate(180 20 20)" />
                <use href="#footer-ray" transform="rotate(210 20 20)" />
                <use href="#footer-ray" transform="rotate(240 20 20)" />
                <use href="#footer-ray" transform="rotate(270 20 20)" />
                <use href="#footer-ray" transform="rotate(300 20 20)" />
                <use href="#footer-ray" transform="rotate(330 20 20)" />
              </g>
            </svg>
            <div>
              <div className="text-lg font-semibold tracking-[-0.02em] text-white">Lumen Roof</div>
              <p className="text-xs text-slate-400 mt-1">
                Solar-integrated architectural residences · Licensed Brokerage CA / AZ / NY
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-sm text-slate-300">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection(link.id);
                }}
                className="hover:text-[#d8ee8e] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="text-xs font-mono tabular-nums text-slate-400">
            © {new Date().getFullYear()} Lumen Roof Properties Inc.
          </div>
        </div>
      </footer>
    </>
  );
}
