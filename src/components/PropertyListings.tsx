import { useState } from 'react';
import { ArrowUpRight, Bookmark, Home, Search } from 'lucide-react';
import type { ArchitecturalStyle, PropertyListing } from '../data/properties';
import type { PropertyFilter, SortOption } from '../utils/realestate';
import { filterAndSortProperties, formatCurrency } from '../utils/realestate';
import { ScrollReveal } from './ScrollReveal';

interface PropertyListingsProps {
  listings: PropertyListing[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: PropertyListing) => void;
}

const STYLE_TABS: Array<ArchitecturalStyle | 'All'> = [
  'All',
  'Modern Farmhouse',
  'Hillside',
  'Courtyard',
  'Coastal',
];

function PropertyImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`bg-stone-200 flex flex-col items-center justify-center p-6 text-stone-500 ${className ?? ''}`}>
        <Home className="w-8 h-8 mb-2 stroke-[1.5]" aria-hidden="true" />
        <span className="text-xs font-medium text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function PropertyListings({
  listings,
  savedIds,
  onToggleSave,
  onSelectProperty,
}: PropertyListingsProps) {
  const [filter, setFilter] = useState<PropertyFilter>({
    search: '',
    style: 'All',
    minBeds: 0,
    maxPrice: null,
    sort: 'featured',
  });

  const results = filterAndSortProperties(listings, filter);
  const featured = results[0] ?? null;
  const remaining = results.slice(1);

  const resetFilters = () =>
    setFilter({
      search: '',
      style: 'All',
      minBeds: 0,
      maxPrice: null,
      sort: 'featured',
    });

  return (
    <section id="properties" className="bg-[#fafaf8] text-[#141b24] py-14 sm:py-20 lg:py-28 border-b border-stone-200">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-8 sm:pb-10 border-b border-stone-200">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-stone-500 mb-2.5">
                Current Portfolio
              </p>
              <h2 className="text-[28px] sm:text-4xl lg:text-[44px] font-medium tracking-[-0.028em] leading-[1.1] text-[#141b24] text-balance">
                Architectural residences with zero utility bills
              </h2>
            </div>
            <p className="text-[15.5px] leading-relaxed text-stone-600 max-w-md">
              Each residence is sited for solar yield, built with a flush standing-seam array and LFP storage, and backed by a transferable 7-year energy contract.
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Search & Filter Controls */}
        <div className="py-5 sm:py-6 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 sm:gap-4 border-b border-stone-200">
          <div
            className="flex flex-nowrap xl:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-0.5 xl:pb-0"
            role="group"
            aria-label="Filter by architectural style"
          >
            {STYLE_TABS.map((style) => {
              const active = filter.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setFilter((prev) => ({ ...prev, style }))}
                  className={`min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
                    active
                      ? 'bg-[#141b24] text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200/90 hover:text-[#141b24]'
                  }`}
                >
                  {style === 'All' ? 'All Residences' : style}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative col-span-2 sm:flex-initial sm:min-w-[220px]">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="property-search" className="sr-only">
                Search location or residence
              </label>
              <input
                id="property-search"
                type="search"
                value={filter.search}
                onChange={(e) => setFilter((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search city or region..."
                className="w-full h-11 pl-10 pr-3.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-[#141b24] placeholder:text-stone-400 transition-colors focus:outline-none focus:border-[#141b24]"
              />
            </div>

            <label htmlFor="beds-select" className="sr-only">
              Minimum bedrooms
            </label>
            <select
              id="beds-select"
              value={filter.minBeds}
              onChange={(e) => setFilter((prev) => ({ ...prev, minBeds: Number(e.target.value) }))}
              className="h-11 px-3 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-[#141b24] transition-colors focus:outline-none focus:border-[#141b24] cursor-pointer"
            >
              <option value={0}>Any Beds</option>
              <option value={3}>3+ Beds</option>
              <option value={4}>4+ Beds</option>
            </select>

            <label htmlFor="sort-select" className="sr-only">
              Sort listings
            </label>
            <select
              id="sort-select"
              value={filter.sort}
              onChange={(e) => setFilter((prev) => ({ ...prev, sort: e.target.value as SortOption }))}
              className="h-11 px-3 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-[#141b24] transition-colors focus:outline-none focus:border-[#141b24] cursor-pointer"
            >
              <option value="featured">Featured Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="solar-desc">Highest Solar Output</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="pt-6 pb-8 flex items-center justify-between text-sm text-stone-500">
          <span className="tabular-nums">
            Showing {results.length} {results.length === 1 ? 'residence' : 'residences'}
          </span>
          {(filter.search || filter.style !== 'All' || filter.minBeds > 0 || filter.sort !== 'featured') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-[#141b24] underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
            <h3 className="text-xl font-medium text-[#141b24] mb-2">No residences match these filters</h3>
            <p className="text-sm text-stone-600 mb-6">
              Try broadening your location search or resetting your architectural style filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 text-sm font-medium bg-[#141b24] text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer active:scale-[0.98]"
            >
              Show all {listings.length} residences
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Flagship Featured Card */}
            {featured && (
              <ScrollReveal delayMs={40} variant="scale">
                <article className="group bg-white border border-stone-200 hover:border-stone-300 rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch transition-all duration-300 hover:shadow-[0_22px_48px_-28px_rgba(20,27,36,0.24)]">
                  <button
                    type="button"
                    onClick={() => onSelectProperty(featured)}
                    aria-label={`Inspect ${featured.title}`}
                    className="lg:col-span-7 relative aspect-[4/3] lg:aspect-auto lg:min-h-[430px] overflow-hidden bg-stone-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#141b24]"
                  >
                    <PropertyImage
                      src={featured.image}
                      alt={`${featured.title} in ${featured.location}`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                  </button>
                  <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-3">
                        <span className="text-xs font-medium text-stone-500">
                          {featured.status} · {featured.style} · {featured.region}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSave(featured.id)}
                          aria-pressed={savedIds.includes(featured.id)}
                          aria-label={
                            savedIds.includes(featured.id)
                              ? `Remove ${featured.title} from saved homes`
                              : `Save ${featured.title}`
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.96] ${
                            savedIds.includes(featured.id)
                              ? 'bg-[#141b24] text-white border-[#141b24]'
                              : 'bg-white text-stone-700 border-stone-300 hover:border-[#141b24]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{savedIds.includes(featured.id) ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#141b24] mb-2">
                        {featured.title}
                      </h3>
                      <p className="text-sm text-stone-500 mb-4">{featured.location}</p>
                      <p className="text-[15px] leading-relaxed text-stone-600 mb-6">{featured.headline}</p>

                      <div className="grid grid-cols-3 gap-4 py-4 border-y border-stone-200 text-sm">
                        <div>
                          <div className="text-stone-500 text-xs mb-1">Living Area</div>
                          <div className="font-mono tabular-nums font-medium text-[#141b24]">
                            {featured.sqft.toLocaleString()} sq ft
                          </div>
                        </div>
                        <div>
                          <div className="text-stone-500 text-xs mb-1">Layout</div>
                          <div className="font-mono tabular-nums font-medium text-[#141b24]">
                            {featured.beds} bd / {featured.baths} ba
                          </div>
                        </div>
                        <div>
                          <div className="text-stone-500 text-xs mb-1">Solar Roof</div>
                          <div className="font-mono tabular-nums font-medium text-[#141b24]">
                            {featured.solarKw} kW
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <div>
                        <div className="font-mono tabular-nums text-2xl font-medium text-[#141b24]">
                          {formatCurrency(featured.price)}
                        </div>
                        <div className="text-[13px] text-[#4f6d1f] font-medium mt-0.5 tabular-nums">
                          Est. {formatCurrency(featured.sevenYearSavings)} 7-year energy savings
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(featured)}
                        className="group/btn w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 text-sm font-medium bg-[#141b24] text-white rounded-lg hover:bg-stone-800 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
                      >
                        <span>View Residence</span>
                        <ArrowUpRight
                          className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            )}

            {/* Remaining Residences Grid */}
            {remaining.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                {remaining.map((property, idx) => {
                  const isSaved = savedIds.includes(property.id);
                  return (
                    <ScrollReveal key={property.id} delayMs={(idx % 3) * 75} className="h-full">
                      <article className="group bg-white border border-stone-200 hover:border-stone-300 rounded-2xl overflow-hidden flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-26px_rgba(20,27,36,0.26)]">
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectProperty(property)}
                            aria-label={`Inspect ${property.title}`}
                            className="block w-full aspect-[4/3] overflow-hidden bg-stone-100 relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#141b24]"
                          >
                            <PropertyImage
                              src={property.image}
                              alt={`${property.title} in ${property.location}`}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                          </button>
                          <div className="p-6">
                            <div className="flex items-center justify-between gap-3 mb-2">
                              <span className="text-xs text-stone-500">
                                {property.location} · {property.style}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleSave(property.id)}
                                aria-pressed={isSaved}
                                aria-label={
                                  isSaved ? `Remove ${property.title} from saved homes` : `Save ${property.title}`
                                }
                                className={`p-2 rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.94] ${
                                  isSaved
                                    ? 'bg-[#141b24] text-white border-[#141b24]'
                                    : 'bg-white text-stone-600 border-stone-200 hover:border-[#141b24] hover:text-[#141b24]'
                                }`}
                              >
                                <Bookmark className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>

                            <h3 className="text-xl font-medium tracking-[-0.015em] text-[#141b24] mb-2">
                              {property.title}
                            </h3>

                            <p className="text-[14.5px] text-stone-600 leading-relaxed mb-5 line-clamp-2">
                              {property.headline}
                            </p>

                            <div className="text-xs text-stone-500 font-mono tabular-nums pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                              <span>
                                {property.beds} bd · {property.baths} ba · {property.sqft.toLocaleString()} sf
                              </span>
                              <span>
                                {property.solarKw} kW · {property.batteryKwh} kWh
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                          <div>
                            <div className="font-mono tabular-nums text-lg font-medium text-[#141b24]">
                              {formatCurrency(property.price)}
                            </div>
                            <div className="text-[13px] text-[#4f6d1f] tabular-nums">
                              {formatCurrency(property.sevenYearSavings)} 7-yr offset
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectProperty(property)}
                            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 text-sm font-medium bg-stone-100 text-[#141b24] rounded-lg hover:bg-[#141b24] hover:text-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
                          >
                            View Residence
                          </button>
                        </div>
                      </article>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
