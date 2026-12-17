export type ArchitecturalStyle = 'Modern Farmhouse' | 'Hillside' | 'Courtyard' | 'Coastal';

export interface LatLngCoordinates {
  lat: number;
  lng: number;
}

export interface PropertyListing {
  id: string;
  title: string;
  location: string;
  region: string;
  regionCluster: 'Northern CA' | 'Central & SoCal' | 'Arizona' | 'Hudson Valley';
  coordinates: LatLngCoordinates;
  style: ArchitecturalStyle;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lotAcres: number;
  solarKw: number;
  batteryKwh: number;
  sevenYearSavings: number;
  status: 'Available' | 'New Release' | 'Private Showing';
  yearBuilt: number;
  architect: string;
  image: string;
  gallery: { url: string; label: string }[];
  headline: string;
  description: string;
  highlights: string[];
}

export interface ResidenceMapPin {
  id: string;
  title: string;
  location: string;
  region: string;
  regionCluster: 'Northern CA' | 'Central & SoCal' | 'Arizona' | 'Hudson Valley';
  coordinates: LatLngCoordinates;
  style: ArchitecturalStyle;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  solarKw: number;
  batteryKwh: number;
  availability: 'available' | 'sold';
  statusLabel: 'Available' | 'New Release' | 'Private Showing' | 'Sold';
  yearCompleted: number;
}

export const HERO_MORNING_FULL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040259_1be34093-835e-4de4-b3a8-f875e6a74591.png&w=2560&q=85';

export const HERO_NIGHT_FULL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040211_c8fd4865-285e-4c1f-8a37-4bfe0771357b.png&w=2560&q=85';

export const INTERIOR_GREAT_ROOM = '/images/interior-great-room.jpg';

export const PROPERTIES: PropertyListing[] = [
  {
    id: 'alder-creek-farmhouse',
    title: 'Alder Creek Solar Farmhouse',
    location: 'Healdsburg, CA',
    region: 'Sonoma County',
    regionCluster: 'Northern CA',
    coordinates: { lat: 38.6105, lng: -122.8692 },
    style: 'Modern Farmhouse',
    price: 2890000,
    beds: 4,
    baths: 3.5,
    sqft: 3640,
    lotAcres: 2.4,
    solarKw: 16.4,
    batteryKwh: 40.5,
    sevenYearSavings: 38400,
    status: 'Available',
    yearBuilt: 2026,
    architect: 'Halvorsen & Reed Studio',
    image: HERO_NIGHT_FULL,
    gallery: [
      { url: HERO_NIGHT_FULL, label: 'Dusk Elevation' },
      { url: HERO_MORNING_FULL, label: 'Morning Light' },
      { url: INTERIOR_GREAT_ROOM, label: 'Great Room' },
    ],
    headline: 'Standing-seam charcoal metal roof fitted with 44 flush monocrystalline panels and a covered cedar entry porch.',
    description:
      'Set on 2.4 private acres of coastal oaks, Alder Creek pairs vertical cedar siding with a 16.4 kW standing-seam solar roof and three stacked LFP battery cabinets. The Smart Controller coordinates EV charging, hydronic radiant floors, and whole-home backup automatically.',
    highlights: [
      '44 flush black-on-black panels built into standing-seam steel',
      '40.5 kWh whole-home battery bank with 14ms grid-outage switchover',
      'Triple-pane aluminum-clad oak windows and radiant hydronic floors',
      '7-year $0 electricity contract transferable on resale',
    ],
  },
  {
    id: 'calistoga-ridge-house',
    title: 'Calistoga Ridge House',
    location: 'Calistoga, CA',
    region: 'Napa Valley',
    regionCluster: 'Northern CA',
    coordinates: { lat: 38.5788, lng: -122.5797 },
    style: 'Hillside',
    price: 3450000,
    beds: 4,
    baths: 4,
    sqft: 3980,
    lotAcres: 3.8,
    solarKw: 18.2,
    batteryKwh: 40.5,
    sevenYearSavings: 44100,
    status: 'New Release',
    yearBuilt: 2026,
    architect: 'Kestrel Architecture',
    image: '/images/ridge-house.jpg',
    gallery: [
      { url: '/images/ridge-house.jpg', label: 'Valley Elevation' },
      { url: INTERIOR_GREAT_ROOM, label: 'Douglas Fir Great Room' },
      { url: HERO_MORNING_FULL, label: 'Solar Roof Detail' },
    ],
    headline: 'Cantilevered zinc and western red cedar pavilion overlooking upper Napa Valley vineyards.',
    description:
      'Anchored into volcanic rock above Calistoga, this two-level residence draws evening canyon breezes through motorized clerestory glass while producing 132% of its annual electrical load from a split north-south solar canopy.',
    highlights: [
      '18.2 kW bifacial roof array with per-panel micro-inverter balancing',
      'Wrap-around Ipe terrace with sunken fire lounge and outdoor kitchen',
      'Air-to-water heat pump conditioning with ERV fresh-air filtration',
      'Two Level-2 bidirectional EV chargers in the lower motor court',
    ],
  },
  {
    id: 'sonoran-courtyard-villa',
    title: 'Saguaro Wash Courtyard',
    location: 'Scottsdale, AZ',
    region: 'Sonoran Foothills',
    regionCluster: 'Arizona',
    coordinates: { lat: 33.4942, lng: -111.9261 },
    style: 'Courtyard',
    price: 2340000,
    beds: 3,
    baths: 3.5,
    sqft: 3120,
    lotAcres: 1.6,
    solarKw: 15.6,
    batteryKwh: 27.0,
    sevenYearSavings: 36900,
    status: 'Available',
    yearBuilt: 2026,
    architect: 'Vero Desert Partners',
    image: '/images/courtyard-villa.jpg',
    gallery: [
      { url: '/images/courtyard-villa.jpg', label: 'Courtyard & Pool' },
      { url: INTERIOR_GREAT_ROOM, label: 'Living Pavilion' },
    ],
    headline: 'Board-formed concrete wings arranged around a shaded 50-foot saltwater lap pool.',
    description:
      'Built for peak desert cooling loads, Saguaro Wash stores daytime solar surplus inside insulated concrete thermal mass and 27 kWh of battery storage so summer HVAC runs off-grid through late-afternoon utility peaks.',
    highlights: [
      'Low-profile rooftop solar array concealed behind the parapet fascia',
      'Solar-heated saltwater lap pool with recessed motorized cover',
      '12-inch board-formed concrete walls for passive thermal lag',
      'Zero afternoon grid draw backed by our 7-year contract',
    ],
  },
  {
    id: 'hudson-meadow-pavilion',
    title: 'Millbrook Meadow Pavilion',
    location: 'Millbrook, NY',
    region: 'Hudson Valley',
    regionCluster: 'Hudson Valley',
    coordinates: { lat: 41.7851, lng: -73.6943 },
    style: 'Modern Farmhouse',
    price: 1980000,
    beds: 3,
    baths: 2.5,
    sqft: 2740,
    lotAcres: 5.2,
    solarKw: 13.8,
    batteryKwh: 27.0,
    sevenYearSavings: 31800,
    status: 'Available',
    yearBuilt: 2025,
    architect: 'Northwood Timber Collective',
    image: '/images/meadow-barn.jpg',
    gallery: [
      { url: '/images/meadow-barn.jpg', label: 'Meadow View' },
      { url: INTERIOR_GREAT_ROOM, label: 'Timber Great Room' },
    ],
    headline: 'Charred larch timber-frame barn with matte architectural solar shingles on five meadow acres.',
    description:
      'Finished with matte black solar shingles that read like natural slate from the drive, Millbrook Meadow Pavilion pairs a cathedral-ceiling glass great room with closed-loop geothermal heating sized for Hudson Valley winters.',
    highlights: [
      '13.8 kW architectural solar shingle roof rated for heavy snow and 140 mph winds',
      'Closed-loop vertical geothermal heat pump with radiant white oak floors',
      'Shou Sugi Ban charred larch exterior siding',
      '5.2-acre wildflower meadow with year-round creek frontage',
    ],
  },
  {
    id: 'big-sur-cypress-bluff',
    title: 'Garrapata Cypress Bluff',
    location: 'Carmel Highlands, CA',
    region: 'Central Coast',
    regionCluster: 'Central & SoCal',
    coordinates: { lat: 36.4897, lng: -121.9369 },
    style: 'Coastal',
    price: 4250000,
    beds: 4,
    baths: 4.5,
    sqft: 3820,
    lotAcres: 1.9,
    solarKw: 14.4,
    batteryKwh: 54.0,
    sevenYearSavings: 41200,
    status: 'Private Showing',
    yearBuilt: 2026,
    architect: 'Maren & Sato Architects',
    image: '/images/coastal-bluff.jpg',
    gallery: [
      { url: '/images/coastal-bluff.jpg', label: 'Coastal Bluff' },
      { url: INTERIOR_GREAT_ROOM, label: 'Oceanview Living' },
    ],
    headline: 'Weathered Alaskan yellow cedar cantilever above Pacific surf with 54 kWh storm reserve.',
    description:
      'Detailed for salt air and multi-day coastal fog, Garrapata Cypress Bluff combines marine-grade 316 stainless hardware, low-iron structural glazing, and a four-day autonomous battery bank.',
    highlights: [
      '54 kWh modular LFP storage sized for multi-day coastal fog',
      'Salt-mist certified monocrystalline roof array',
      'Cantilevered glass deck overlooking protected marine waters',
      'Whole-home rainwater catchment and UV filtration',
    ],
  },
  {
    id: 'sebastopol-orchard-house',
    title: 'Sebastopol Orchard House',
    location: 'Sebastopol, CA',
    region: 'West Sonoma',
    regionCluster: 'Northern CA',
    coordinates: { lat: 38.4021, lng: -122.8239 },
    style: 'Modern Farmhouse',
    price: 1795000,
    beds: 3,
    baths: 2.5,
    sqft: 2480,
    lotAcres: 1.4,
    solarKw: 12.6,
    batteryKwh: 27.0,
    sevenYearSavings: 28900,
    status: 'Available',
    yearBuilt: 2026,
    architect: 'Halvorsen & Reed Studio',
    image: HERO_MORNING_FULL,
    gallery: [
      { url: HERO_MORNING_FULL, label: 'Morning Exterior' },
      { url: HERO_NIGHT_FULL, label: 'Evening Glow' },
      { url: INTERIOR_GREAT_ROOM, label: 'Interior Timber Frame' },
    ],
    headline: 'Single-story courtyard farmhouse framed by heirloom Gravenstein apple trees.',
    description:
      'Our most compact residence carries the same Smart Controller, seven-year $0 electricity contract, and passive-house envelope in a single-level plan that opens directly to the orchard.',
    highlights: [
      '12.6 kW N-type solar roof with 25-year output warranty',
      '27 kWh home battery with automated time-of-use dispatch',
      'Detached cedar studio pre-wired for additional solar capacity',
      'Drip-irrigated apple orchard and native meadow border',
    ],
  },
];

export const SOLD_RESIDENCES: ResidenceMapPin[] = [
  {
    id: 'st-helena-glass-house',
    title: 'St. Helena Vineyard Residence',
    location: 'St. Helena, CA',
    region: 'Napa Valley',
    regionCluster: 'Northern CA',
    coordinates: { lat: 38.5052, lng: -122.4703 },
    style: 'Hillside',
    price: 3180000,
    beds: 4,
    baths: 3.5,
    sqft: 3420,
    solarKw: 15.8,
    batteryKwh: 40.5,
    availability: 'sold',
    statusLabel: 'Sold',
    yearCompleted: 2025,
  },
  {
    id: 'montecito-foothill-house',
    title: 'Montecito Oak Pavilion',
    location: 'Santa Barbara, CA',
    region: 'South Coast',
    regionCluster: 'Central & SoCal',
    coordinates: { lat: 34.4367, lng: -119.6321 },
    style: 'Coastal',
    price: 3950000,
    beds: 4,
    baths: 4,
    sqft: 3710,
    solarKw: 17.4,
    batteryKwh: 40.5,
    availability: 'sold',
    statusLabel: 'Sold',
    yearCompleted: 2025,
  },
  {
    id: 'paradise-valley-monolith',
    title: 'Camelback Solar Monolith',
    location: 'Paradise Valley, AZ',
    region: 'Sonoran Valley',
    regionCluster: 'Arizona',
    coordinates: { lat: 33.5312, lng: -111.9426 },
    style: 'Courtyard',
    price: 2790000,
    beds: 4,
    baths: 3.5,
    sqft: 3380,
    solarKw: 16.0,
    batteryKwh: 40.5,
    availability: 'sold',
    statusLabel: 'Sold',
    yearCompleted: 2025,
  },
  {
    id: 'rhinebeck-ridge-farmhouse',
    title: 'Rhinebeck Timber Farmhouse',
    location: 'Rhinebeck, NY',
    region: 'Hudson Valley',
    regionCluster: 'Hudson Valley',
    coordinates: { lat: 41.9268, lng: -73.9126 },
    style: 'Modern Farmhouse',
    price: 2140000,
    beds: 3,
    baths: 3,
    sqft: 2890,
    solarKw: 14.2,
    batteryKwh: 27.0,
    availability: 'sold',
    statusLabel: 'Sold',
    yearCompleted: 2024,
  },
];

export function getResidenceMapPins(listings: PropertyListing[] = PROPERTIES): ResidenceMapPin[] {
  const availablePins: ResidenceMapPin[] = listings.map((item) => ({
    id: item.id,
    title: item.title,
    location: item.location,
    region: item.region,
    regionCluster: item.regionCluster,
    coordinates: item.coordinates,
    style: item.style,
    price: item.price,
    beds: item.beds,
    baths: item.baths,
    sqft: item.sqft,
    solarKw: item.solarKw,
    batteryKwh: item.batteryKwh,
    availability: 'available',
    statusLabel: item.status,
    yearCompleted: item.yearBuilt,
  }));
  return [...availablePins, ...SOLD_RESIDENCES];
}

export const PERFORMANCE_METRICS = [
  { value: '$0', label: 'Guaranteed Electricity Bill', sub: 'Underwritten in writing for 7 years' },
  { value: '15.2 kW', label: 'Average Flush Solar Array', sub: 'Built into standing-seam steel roofs' },
  { value: '36 kWh', label: 'LFP Battery Reserve', sub: '48+ hours of storm backup capacity' },
  { value: '100%', label: 'Transferable Contract', sub: 'Passes to the next owner at resale' },
];

export const CASE_OUTCOMES = [
  {
    quote:
      'Through two Sonoma heatwaves and a 38-hour winter grid outage, our Smart Controller kept the heat pump, well pump, and both EVs running without a single billed kilowatt-hour.',
    author: 'Claire & Thomas Halstead',
    role: 'Homeowners, Healdsburg',
    metric: '$5,640 saved in Year 1 · 108% net generation',
  },
  {
    quote:
      'Having the seven-year $0 electricity agreement in writing removed utility guesswork when we moved up from San Francisco. Our monthly carrying cost came in $480 below comparable homes.',
    author: 'David Okonkwo',
    role: 'Homeowner, Calistoga Ridge',
    metric: '$480/mo net reduction vs. PG&E baseline',
  },
];

export const REGIONAL_OFFICES = [
  { city: 'Healdsburg', address: '312 Center Street, Suite B', phone: '(707) 555-0148' },
  { city: 'Carmel', address: 'Ocean Ave & San Carlos', phone: '(831) 555-0192' },
  { city: 'Scottsdale', address: '7144 E Stetson Drive', phone: '(480) 555-0163' },
  { city: 'Millbrook', address: '3286 Franklin Avenue', phone: '(845) 555-0124' },
];
