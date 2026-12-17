import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHeroParallax,
  computeScrollProgress,
  computeSectionParallax,
  detectActiveSection,
} from './scroll.ts';

test('computes document scroll progress clamped between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 3000, 900), 0);
  assert.equal(computeScrollProgress(1050, 3000, 900), 0.5);
  assert.equal(computeScrollProgress(2500, 3000, 900), 1);
  assert.equal(computeScrollProgress(100, 900, 900), 0);
});

test('computes hero parallax progress from y=0 across hero height', () => {
  assert.equal(computeHeroParallax(0, 900), 0);
  assert.equal(computeHeroParallax(450, 900), 0.5);
  assert.equal(computeHeroParallax(1200, 900), 1);
});

test('computes centered section parallax offset symmetrically', () => {
  const centered = computeSectionParallax(100, 500, 700, 24);
  assert.equal(centered, 0);

  const pastCenter = computeSectionParallax(-100, 500, 700, 24);
  assert.ok(Math.abs(pastCenter - 8) < 0.001);

  const entering = computeSectionParallax(700, 500, 700, 24);
  assert.equal(entering, -24);

  const leaving = computeSectionParallax(-500, 500, 700, 24);
  assert.equal(leaving, 24);
});

test('detects active navigation section based on viewport anchor line', () => {
  const snapshots = [
    { id: 'properties' as const, top: 800, bottom: 1800 },
    { id: 'architecture' as const, top: 1800, bottom: 2600 },
    { id: 'calculator' as const, top: 2600, bottom: 3400 },
    { id: 'tour' as const, top: 3400, bottom: 4400 },
  ];

  // At top of hero, no section active
  assert.equal(detectActiveSection(snapshots, 900), null);

  // Scrolled into architecture (anchor line = 900 * 0.32 = 288)
  const inArchitecture = [
    { id: 'properties' as const, top: -900, bottom: 100 },
    { id: 'architecture' as const, top: 100, bottom: 900 },
    { id: 'calculator' as const, top: 900, bottom: 1700 },
    { id: 'tour' as const, top: 1700, bottom: 2700 },
  ];
  assert.equal(detectActiveSection(inArchitecture, 900), 'architecture');
});
