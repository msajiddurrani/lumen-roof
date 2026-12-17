import { useEffect, useRef, useState, type ReactNode } from 'react';

type RevealCallback = () => void;

const callbacks = new WeakMap<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.96) {
            const cb = callbacks.get(entry.target);
            if (cb) {
              cb();
              callbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -4% 0px' },
    );
  }
  return sharedObserver;
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  distancePx?: number;
  variant?: 'up' | 'fade' | 'scale';
}

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  distancePx = 26,
  variant = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = getSharedObserver();
    callbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [visible]);

  const variantClass =
    variant === 'scale'
      ? 'scroll-reveal-scale'
      : variant === 'fade'
        ? 'scroll-reveal-fade'
        : 'scroll-reveal';

  return (
    <div
      ref={ref}
      className={`${variantClass} ${visible ? 'is-visible' : ''} ${className}`}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
        ['--reveal-y' as string]: `${distancePx}px`,
      }}
    >
      {children}
    </div>
  );
}
