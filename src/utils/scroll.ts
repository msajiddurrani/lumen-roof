export type SectionId = 'properties' | 'architecture' | 'calculator' | 'tour';

export interface NavSectionItem {
  id: SectionId;
  label: string;
}

export const NAV_SECTIONS: NavSectionItem[] = [
  { id: 'properties', label: 'Residences' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'tour', label: 'Advisors' },
];

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number,
): number {
  const maxScroll = scrollHeight - innerHeight;
  if (maxScroll <= 0) return 0;
  return clamp01(scrollY / maxScroll);
}

export function computeHeroParallax(scrollY: number, heroHeight: number): number {
  if (heroHeight <= 0) return 0;
  return clamp01(scrollY / heroHeight);
}

export function computeSectionParallax(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
  maxOffsetPx = 28,
): number {
  const totalTravel = viewportHeight + rectHeight;
  if (totalTravel <= 0) return 0;
  const progress = clamp01((viewportHeight - rectTop) / totalTravel);
  return (progress - 0.5) * 2 * maxOffsetPx;
}

export interface SectionRectSnapshot {
  id: SectionId;
  top: number;
  bottom: number;
}

export function detectActiveSection(
  snapshots: SectionRectSnapshot[],
  viewportHeight: number,
): SectionId | null {
  if (snapshots.length === 0 || viewportHeight <= 0) return null;
  const anchorLine = viewportHeight * 0.32;

  for (const section of snapshots) {
    if (section.top <= anchorLine && section.bottom > anchorLine) {
      return section.id;
    }
  }

  let fallback: SectionId | null = null;
  for (const section of snapshots) {
    if (section.top <= anchorLine) {
      fallback = section.id;
    }
  }
  return fallback;
}

export function navigateToSection(id: SectionId | 'top'): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const behavior: ScrollBehavior = calm ? 'auto' : 'smooth';

  if (id === 'top') {
    window.scrollTo({ top: 0, behavior });
    if (window.location.hash !== '#top') {
      window.history.replaceState(null, '', '#top');
    }
    return;
  }

  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
  }
}
