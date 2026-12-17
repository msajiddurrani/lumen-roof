import test from 'node:test';
import assert from 'node:assert/strict';
import { PROPERTIES } from '../data/properties.ts';
import {
  filterAndSortProperties,
  calculateMortgageAndSolarSavings,
  validateTourForm,
  formatCurrency,
} from './realestate.ts';

test('filters by architectural style, beds, and search query', () => {
  const farmhouses = filterAndSortProperties(PROPERTIES, {
    search: '',
    style: 'Modern Farmhouse',
    minBeds: 4,
    maxPrice: null,
    sort: 'featured',
  });
  assert.equal(farmhouses.length, 1);
  assert.equal(farmhouses[0].id, 'alder-creek-farmhouse');

  const bigSur = filterAndSortProperties(PROPERTIES, {
    search: 'carmel',
    style: 'All',
    minBeds: 3,
    maxPrice: null,
    sort: 'featured',
  });
  assert.equal(bigSur.length, 1);
  assert.equal(bigSur[0].id, 'big-sur-cypress-bluff');
});

test('sorts by price and solar output accurately', () => {
  const sortedAsc = filterAndSortProperties(PROPERTIES, {
    search: '',
    style: 'All',
    minBeds: 0,
    maxPrice: null,
    sort: 'price-asc',
  });
  assert.ok(sortedAsc[0].price <= sortedAsc[1].price);
  assert.equal(sortedAsc[0].id, 'sebastopol-orchard-house');

  const sortedSolar = filterAndSortProperties(PROPERTIES, {
    search: '',
    style: 'All',
    minBeds: 0,
    maxPrice: null,
    sort: 'solar-desc',
  });
  assert.equal(sortedSolar[0].id, 'calistoga-ridge-house');
});

test('calculates monthly mortgage and 7-year solar savings cleanly', () => {
  const est = calculateMortgageAndSolarSavings({
    homePrice: 2500000,
    downPaymentPct: 20,
    interestRatePct: 6.25,
    solarKw: 15,
    utilityRatePerKwh: 0.36,
  });
  assert.equal(est.loanAmount, 2000000);
  assert.ok(est.monthlyPrincipalAndInterest > 11000 && est.monthlyPrincipalAndInterest < 13000);
  assert.ok(est.monthlySolarSavings > 600);
  assert.equal(est.netMonthlyCost, est.grossMonthlyCost - est.monthlySolarSavings);
  assert.ok(est.sevenYearGuaranteedSavings > 50000);
  assert.equal(formatCurrency(2890000), '$2,890,000');
});

test('validates private tour form inputs properly', () => {
  const bad = validateTourForm({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    propertyId: '',
    viewingWindow: 'Morning (9am–12pm)',
    notes: '',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.email);
  assert.ok(bad.phone);
  assert.ok(bad.propertyId);

  const good = validateTourForm({
    fullName: 'Claire Halstead',
    email: 'claire@halstead.co',
    phone: '(707) 555-0188',
    propertyId: 'alder-creek-farmhouse',
    viewingWindow: 'Dusk Lighting (5pm–7pm)',
    notes: 'Interested in battery specs',
  });
  assert.deepEqual(good, {});
});
