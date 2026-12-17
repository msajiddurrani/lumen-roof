import { useEffect, useRef } from 'react';
import {
  CASE_OUTCOMES,
  INTERIOR_GREAT_ROOM,
  PERFORMANCE_METRICS,
} from '../data/properties';
import { computeSectionParallax } from '../utils/scroll';
import { ScrollReveal } from './ScrollReveal';

const STANDARDS = [
  {
    num: '01.',
    title: 'Flush Standing-Seam Solar Roofs',
    body: 'Instead of bolted racks over asphalt shingles, every Lumen Roof home sets matte black monocrystalline panels flush into heavy-gauge standing-seam steel or architectural shingles.',
  },
  {
    num: '02.',
    title: 'Smart Controller & LFP Storage',
    body: 'Our home energy controller tracks local solar forecasts, pre-cools thermal mass before peak utility windows, and holds 27–54 kWh of cobalt-free LFP battery capacity for multi-day outages.',
  },
  {
    num: '03.',
    title: 'Passive Envelope & Seven-Year Contract',
    body: 'Triple-pane glazing, airtight vapor control, and heat-pump hydronics cut baseline electrical loads by 58%, letting us underwrite a written $0 electricity bill for seven full years.',
  },
];

export function ArchitectureSection() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const frame = frameRef.current;
      const img = imgRef.current;
      if (!frame || !img) return;
      if (window.innerWidth < 768) {
        img.style.transform = 'none';
        return;
      }
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
      const offset = computeSectionParallax(rect.top, rect.height, window.innerHeight, 26);
      img.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.09)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="architecture" className="bg-white text-[#141b24] py-14 sm:py-20 lg:py-28 border-b border-stone-200">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-stretch">
          <ScrollReveal variant="scale" className="lg:col-span-7 flex">
            <div
              ref={frameRef}
              className="relative rounded-2xl overflow-hidden bg-stone-100 aspect-[4/3] sm:aspect-auto sm:min-h-[340px] w-full"
            >
              <img
                ref={imgRef}
                src={INTERIOR_GREAT_ROOM}
                alt="Sunlit Douglas fir great room inside a Lumen Roof residence"
                loading="lazy"
                className="w-full h-full object-cover will-change-transform"
              />
            </div>
          </ScrollReveal>

          <div className="lg:col-span-5 flex flex-col justify-between">
            <ScrollReveal>
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-stone-500 mb-2.5">
                  Building Standard
                </p>
                <h2 className="text-[28px] sm:text-4xl font-medium tracking-[-0.028em] leading-[1.1] text-[#141b24] mb-6 sm:mb-8 text-balance">
                  Built as one thermal and solar system
                </h2>
              </div>
            </ScrollReveal>

            <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
              {STANDARDS.map((item, idx) => (
                <ScrollReveal key={item.num} delayMs={idx * 80}>
                  <div className="group py-5 transition-colors duration-200">
                    <h3 className="text-[17px] sm:text-lg font-medium text-[#141b24] mb-1.5 flex items-baseline">
                      <span className="font-mono text-sm text-stone-400 group-hover:text-[#4f6d1f] transition-colors mr-2.5">
                        {item.num}
                      </span>
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-[15px] sm:text-sm leading-relaxed text-stone-600">{item.body}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Performance Strip */}
        <ScrollReveal delayMs={80}>
          <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 border border-stone-200 rounded-2xl bg-[#fafaf8] overflow-hidden">
            {PERFORMANCE_METRICS.map((m, idx) => (
              <div
                key={m.label}
                className={`p-5 sm:p-7 transition-colors duration-200 hover:bg-white ${
                  idx % 2 === 1 ? 'border-l border-stone-200' : ''
                } ${idx >= 2 ? 'border-t border-stone-200 lg:border-t-0 lg:border-l' : ''}`}
              >
                <div className="font-mono tabular-nums text-2xl sm:text-4xl font-medium tracking-tight text-[#141b24] mb-1.5 sm:mb-2">
                  {m.value}
                </div>
                <div className="text-[13.5px] sm:text-sm font-medium text-[#141b24] mb-1">{m.label}</div>
                <div className="text-xs leading-snug text-stone-500">{m.sub}</div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* Homeowner Notes */}
        <div className="mt-14 grid md:grid-cols-2 gap-7">
          {CASE_OUTCOMES.map((item, idx) => (
            <ScrollReveal key={item.author} delayMs={idx * 90} className="h-full">
              <blockquote className="p-7 sm:p-8 rounded-2xl border border-stone-200 bg-white flex flex-col justify-between gap-6 h-full transition-all duration-300 hover:border-stone-300 hover:shadow-[0_14px_34px_-24px_rgba(20,27,36,0.2)]">
                <p className="text-base leading-relaxed text-stone-700">“{item.quote}”</p>
                <footer className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-[#141b24]">{item.author}</div>
                    <div className="text-xs text-stone-500">{item.role}</div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-[#4f6d1f] font-medium">
                    {item.metric}
                  </div>
                </footer>
              </blockquote>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
