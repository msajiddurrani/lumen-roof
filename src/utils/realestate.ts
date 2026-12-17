import type { ArchitecturalStyle, PropertyListing } from '../data/properties';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'solar-desc';

export interface PropertyFilter {
  search: string;
  style: ArchitecturalStyle | 'All';
  minBeds: number;
  maxPrice: number | null;
  sort: SortOption;
}

export function filterAndSortProperties(
  listings: PropertyListing[],
  filter: PropertyFilter,
): PropertyListing[] {
  const q = filter.search.trim().toLowerCase();

  const filtered = listings.filter((item) => {
    if (filter.style !== 'All' && item.style !== filter.style) return false;
    if (item.beds < filter.minBeds) return false;
    if (filter.maxPrice !== null && item.price > filter.maxPrice) return false;
    if (q) {
      const hay = `${item.title} ${item.location} ${item.region} ${item.style} ${item.architect}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filter.sort === 'featured') return filtered;

  return [...filtered].sort((a, b) => {
    if (filter.sort === 'price-asc') return a.price - b.price;
    if (filter.sort === 'price-desc') return b.price - a.price;
    if (filter.sort === 'solar-desc') return b.solarKw - a.solarKw;
    return 0;
  });
}

export interface MortgageEstimate {
  loanAmount: number;
  monthlyPrincipalAndInterest: number;
  monthlyTaxAndInsurance: number;
  grossMonthlyCost: number;
  monthlySolarSavings: number;
  netMonthlyCost: number;
  sevenYearGuaranteedSavings: number;
}

export function calculateMortgageAndSolarSavings(params: {
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  termYears?: number;
  solarKw: number;
  utilityRatePerKwh: number;
}): MortgageEstimate {
  const termYears = params.termYears ?? 30;
  const downFraction = Math.min(Math.max(params.downPaymentPct, 5), 80) / 100;
  const loanAmount = Math.round(params.homePrice * (1 - downFraction));

  const monthlyRate = params.interestRatePct / 100 / 12;
  const numPayments = termYears * 12;

  let monthlyPrincipalAndInterest = 0;
  if (monthlyRate <= 0) {
    monthlyPrincipalAndInterest = loanAmount / numPayments;
  } else {
    const factor = Math.pow(1 + monthlyRate, numPayments);
    monthlyPrincipalAndInterest = (loanAmount * (monthlyRate * factor)) / (factor - 1);
  }

  // Approximate annual property tax (1.15%) + solar-resilient homeowner insurance (0.32%)
  const monthlyTaxAndInsurance = (params.homePrice * 0.0147) / 12;
  const grossMonthlyCost = monthlyPrincipalAndInterest + monthlyTaxAndInsurance;

  // Average ~1,520 kWh produced per installed kW per year
  const annualKwh = params.solarKw * 1520;
  const monthlySolarSavings = (annualKwh * params.utilityRatePerKwh) / 12;
  const sevenYearGuaranteedSavings = Math.round(monthlySolarSavings * 12 * 7);
  const netMonthlyCost = Math.max(0, grossMonthlyCost - monthlySolarSavings);

  return {
    loanAmount,
    monthlyPrincipalAndInterest: Math.round(monthlyPrincipalAndInterest),
    monthlyTaxAndInsurance: Math.round(monthlyTaxAndInsurance),
    grossMonthlyCost: Math.round(grossMonthlyCost),
    monthlySolarSavings: Math.round(monthlySolarSavings),
    netMonthlyCost: Math.round(netMonthlyCost),
    sevenYearGuaranteedSavings,
  };
}

export interface TourFormInput {
  fullName: string;
  email: string;
  phone: string;
  propertyId: string;
  viewingWindow: 'Morning (9am–12pm)' | 'Afternoon (1pm–4pm)' | 'Dusk Lighting (5pm–7pm)';
  notes: string;
}

export type TourFormErrors = Partial<Record<keyof TourFormInput, string>>;

export function validateTourForm(input: TourFormInput): TourFormErrors {
  const errors: TourFormErrors = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Please enter a 10-digit phone number.';
  }
  if (!input.propertyId) {
    errors.propertyId = 'Please select a residence.';
  }
  return errors;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
