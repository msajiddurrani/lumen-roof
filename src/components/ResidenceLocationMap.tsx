import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { ResidenceMapPin } from '../data/properties';
import { formatCurrency } from '../utils/realestate';

type AvailabilityFilter = 'all' | 'available' | 'sold';
type RegionFilter = 'All' | ResidenceMapPin['regionCluster'];

interface ResidenceLocationMapProps {
  residences: ResidenceMapPin[];
  selectedPropertyId: string;
  onSelectForTour: (propertyId: string) => void;
}

const REGION_OPTIONS: Array<{ value: RegionFilter; label: string }> = [
  { value: 'All', label: 'All Regions' },
  { value: 'Northern CA', label: 'Northern CA' },
  { value: 'Central & SoCal', label: 'Central Coast' },
  { value: 'Arizona', label: 'Arizona' },
  { value: 'Hudson Valley', label: 'Hudson Valley' },
];

const DEFAULT_CENTER = { lat: 37.8, lng: -98.5 };
const DEFAULT_ZOOM = 4;

interface PinMarkerProps {
  pin: ResidenceMapPin;
  isSelected: boolean;
  isHighlighted: boolean;
  onOpen: (pinId: string) => void;
  onClose: () => void;
  onSelectForTour: (propertyId: string) => void;
}

function ResidencePinMarker({
  pin,
  isSelected,
  isHighlighted,
  onOpen,
  onClose,
  onSelectForTour,
}: PinMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const isAvailable = pin.availability === 'available';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={pin.coordinates}
        title={`${pin.title} (${pin.statusLabel})`}
        onClick={() => onOpen(pin.id)}
        zIndex={isSelected ? 40 : isHighlighted ? 30 : isAvailable ? 20 : 10}
      >
        <Pin
          background={isAvailable ? '#4f6d1f' : '#64748b'}
          borderColor={isSelected || isHighlighted ? '#141b24' : isAvailable ? '#1e293b' : '#334155'}
          glyphColor={isAvailable ? '#d8ee8e' : '#f8fafc'}
          scale={isSelected ? 1.24 : isHighlighted ? 1.14 : isAvailable ? 1.02 : 0.88}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={268}
          onCloseClick={onClose}
          headerContent={
            <div className="flex items-center gap-2 pr-2 font-sans">
              <span
                className={`inline-block text-[10px] font-mono uppercase tracking-[0.12em] font-medium px-1.5 py-0.5 rounded ${
                  isAvailable
                    ? 'bg-[#e8f2c8] text-[#354c12]'
                    : 'bg-stone-200 text-stone-700'
                }`}
              >
                {pin.statusLabel}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-stone-500">
                {pin.solarKw} kW
              </span>
            </div>
          }
        >
          <div className="pt-0.5 pb-1 text-[#141b24] font-sans">
            <h4 className="text-sm font-semibold tracking-tight text-[#141b24] leading-snug">
              {pin.title}
            </h4>
            <p className="text-xs text-stone-600 mt-0.5">
              {pin.location} · {pin.region}
            </p>
            <div className="mt-2 pt-2 border-t border-stone-200 flex items-center justify-between gap-3 text-xs">
              <span className="font-mono tabular-nums font-semibold text-[#141b24]">
                {formatCurrency(pin.price)}
              </span>
              <span className="text-stone-500 tabular-nums">
                {pin.beds} bd · {pin.sqft.toLocaleString()} sf
              </span>
            </div>
            {isAvailable ? (
              <button
                type="button"
                onClick={() => onSelectForTour(pin.id)}
                className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141b24] text-white rounded-md hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <span>Select for Private Tour</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <p className="mt-2 text-[11px] text-stone-500">
                Delivered {pin.yearCompleted} · Active $0 Utility Guarantee
              </p>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapBoundsController({
  visiblePins,
  regionFilter,
}: {
  visiblePins: ResidenceMapPin[];
  regionFilter: RegionFilter;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || visiblePins.length === 0) return;

    const applyBounds = () => {
      if (visiblePins.length === 1) {
        map.panTo(visiblePins[0].coordinates);
        map.setZoom(10);
        return;
      }

      let north = -90;
      let south = 90;
      let east = -180;
      let west = 180;

      for (const pin of visiblePins) {
        north = Math.max(north, pin.coordinates.lat);
        south = Math.min(south, pin.coordinates.lat);
        east = Math.max(east, pin.coordinates.lng);
        west = Math.min(west, pin.coordinates.lng);
      }

      map.fitBounds({ north, south, east, west }, { top: 36, right: 32, bottom: 36, left: 32 });

      if (regionFilter === 'Northern CA') {
        const listener = map.addListener('idle', () => {
          listener.remove();
          const currentZoom = map.getZoom();
          if (currentZoom && currentZoom > 10) map.setZoom(10);
        });
      }
    };

    applyBounds();

    const mapDiv = map.getDiv();
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const ro =
      typeof ResizeObserver !== 'undefined' && mapDiv
        ? new ResizeObserver(() => {
            if (timerId) clearTimeout(timerId);
            timerId = setTimeout(applyBounds, 120);
          })
        : null;

    if (ro && mapDiv) ro.observe(mapDiv);

    return () => {
      if (timerId) clearTimeout(timerId);
      ro?.disconnect();
    };
  }, [map, visiblePins, regionFilter]);

  return null;
}

function RegionalDirectory({
  visiblePins,
  selectedPinId,
  highlightedPropertyId,
  onSelectPin,
  onSelectForTour,
}: {
  visiblePins: ResidenceMapPin[];
  selectedPinId: string | null;
  highlightedPropertyId: string;
  onSelectPin: (id: string) => void;
  onSelectForTour: (id: string) => void;
}) {
  return (
    <div className="h-full w-full bg-[#f5f5f2] p-5 sm:p-6 flex flex-col justify-between overflow-y-auto">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-stone-600">
            <MapPin className="w-4 h-4 text-[#4f6d1f]" aria-hidden="true" />
            <span>Regional Portfolio Directory</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-stone-500">
            {visiblePins.length} {visiblePins.length === 1 ? 'property' : 'properties'}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visiblePins.map((pin) => {
            const isAvailable = pin.availability === 'available';
            const isSelected = selectedPinId === pin.id || highlightedPropertyId === pin.id;
            return (
              <div
                key={pin.id}
                onClick={() => onSelectPin(pin.id)}
                className={`p-4 rounded-xl border bg-white text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#141b24] shadow-[0_8px_24px_-16px_rgba(20,27,36,0.3)]'
                    : 'border-stone-200 hover:border-stone-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#141b24]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isAvailable ? 'bg-[#4f6d1f]' : 'bg-slate-400'
                      }`}
                    />
                    {pin.statusLabel}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-stone-600">
                    {formatCurrency(pin.price)}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#141b24] truncate">{pin.title}</div>
                <div className="text-xs text-stone-500 mt-0.5">
                  {pin.location} · {pin.solarKw} kW · {pin.batteryKwh} kWh
                </div>
                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-stone-100">
                  <span className="text-[11px] font-mono tabular-nums text-stone-400">
                    {pin.coordinates.lat.toFixed(2)}°N, {Math.abs(pin.coordinates.lng).toFixed(2)}°W
                  </span>
                  {isAvailable ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectForTour(pin.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4f6d1f] hover:text-[#141b24] transition-colors cursor-pointer"
                    >
                      <span>Select</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-stone-400">Delivered {pin.yearCompleted}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InteractiveMapViewport({
  visiblePins,
  regionFilter,
  selectedPinId,
  highlightedPropertyId,
  onSelectPin,
  onCloseInfoWindow,
  onSelectForTour,
}: {
  visiblePins: ResidenceMapPin[];
  regionFilter: RegionFilter;
  selectedPinId: string | null;
  highlightedPropertyId: string;
  onSelectPin: (id: string) => void;
  onCloseInfoWindow: () => void;
  onSelectForTour: (propertyId: string) => void;
}) {
  const loadingStatus = useApiLoadingStatus();
  const mapId = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined) || undefined;

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <RegionalDirectory
        visiblePins={visiblePins}
        selectedPinId={selectedPinId}
        highlightedPropertyId={highlightedPropertyId}
        onSelectPin={onSelectPin}
        onSelectForTour={onSelectForTour}
      />
    );
  }

  return (
    <div className="relative w-full h-full">
      {loadingStatus !== APILoadingStatus.LOADED && (
        <div className="absolute inset-0 z-10 bg-stone-100 flex items-center justify-center text-xs font-mono uppercase tracking-[0.14em] text-stone-500">
          Loading Portfolio Map…
        </div>
      )}
      <GoogleMap
        mapId={mapId}
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={DEFAULT_ZOOM}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        style={{ width: '100%', height: '100%' }}
      >
        <MapBoundsController visiblePins={visiblePins} regionFilter={regionFilter} />
        {visiblePins.map((pin) => (
          <ResidencePinMarker
            key={pin.id}
            pin={pin}
            isSelected={selectedPinId === pin.id}
            isHighlighted={highlightedPropertyId === pin.id}
            onOpen={onSelectPin}
            onClose={onCloseInfoWindow}
            onSelectForTour={onSelectForTour}
          />
        ))}
      </GoogleMap>
    </div>
  );
}

export function ResidenceLocationMap({
  residences,
  selectedPropertyId,
  onSelectForTour,
}: ResidenceLocationMapProps) {
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const availableCount = useMemo(
    () => residences.filter((r) => r.availability === 'available').length,
    [residences],
  );
  const soldCount = useMemo(
    () => residences.filter((r) => r.availability === 'sold').length,
    [residences],
  );

  const visiblePins = useMemo(
    () =>
      residences.filter((pin) => {
        if (availabilityFilter !== 'all' && pin.availability !== availabilityFilter) return false;
        if (regionFilter !== 'All' && pin.regionCluster !== regionFilter) return false;
        return true;
      }),
    [residences, availabilityFilter, regionFilter],
  );

  const handleSelectPin = useCallback((id: string) => {
    setSelectedPinId(id);
  }, []);

  const handleCloseInfoWindow = useCallback(() => {
    setSelectedPinId(null);
  }, []);

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
      {/* Header + Controls */}
      <div className="p-5 sm:p-6 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-stone-500 mb-1">
            National Footprint
          </p>
          <h3 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#141b24]">
            Lumen Roof Residence Distribution
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-2">
          {/* Availability Filter */}
          <div
            className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-lg bg-stone-100 border border-stone-200"
            role="group"
            aria-label="Filter residences by availability"
          >
            {(
              [
                { value: 'all', label: `All (${residences.length})` },
                { value: 'available', label: `Available (${availableCount})` },
                { value: 'sold', label: `Sold (${soldCount})` },
              ] as const
            ).map((opt) => {
              const active = availabilityFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedPinId(null);
                    setAvailabilityFilter(opt.value);
                  }}
                  className={`min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#141b24] text-white'
                      : 'text-stone-700 hover:text-[#141b24]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Region Camera Jump */}
          <div
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0"
            role="group"
            aria-label="Filter by region"
          >
            {REGION_OPTIONS.map((reg) => {
              const active = regionFilter === reg.value;
              return (
                <button
                  key={reg.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedPinId(null);
                    setRegionFilter(reg.value);
                  }}
                  className={`min-h-[36px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#e8f2c8] text-[#283a0b] border-[#8bb43c]'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400 hover:text-[#141b24]'
                  }`}
                >
                  {reg.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Explicit-Height Map / Regional Directory Canvas */}
      <div
        data-testid="residence-location-map"
        className="relative w-full min-h-[340px] max-h-[460px] sm:h-[420px] sm:max-h-none bg-[#f5f5f2] overflow-y-auto"
      >
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en" region="US" libraries={['marker']}>
            <InteractiveMapViewport
              visiblePins={visiblePins}
              regionFilter={regionFilter}
              selectedPinId={selectedPinId}
              highlightedPropertyId={selectedPropertyId}
              onSelectPin={handleSelectPin}
              onCloseInfoWindow={handleCloseInfoWindow}
              onSelectForTour={onSelectForTour}
            />
          </APIProvider>
        ) : (
          <RegionalDirectory
            visiblePins={visiblePins}
            selectedPinId={selectedPinId}
            highlightedPropertyId={selectedPropertyId}
            onSelectPin={handleSelectPin}
            onSelectForTour={onSelectForTour}
          />
        )}
      </div>

      {/* Legend + Quick Strip */}
      <div className="px-5 py-3.5 sm:px-6 bg-[#fafaf8] border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-5">
          <div className="inline-flex items-center gap-2 font-medium text-[#141b24]">
            <span
              className="w-3 h-3 rounded-full bg-[#4f6d1f] border-2 border-[#141b24] inline-block"
              aria-hidden="true"
            />
            <span>Available Residences ({availableCount})</span>
          </div>
          <div className="inline-flex items-center gap-2 font-medium text-stone-600">
            <span
              className="w-3 h-3 rounded-full bg-[#64748b] border-2 border-[#334155] inline-block"
              aria-hidden="true"
            />
            <span>Sold Residences ({soldCount})</span>
          </div>
        </div>
        <p className="text-stone-500">
          Select any available residence to prefill your private viewing request.
        </p>
      </div>
    </div>
  );
}
