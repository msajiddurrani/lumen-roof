import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { createInitialState, stepTransition } from '../clock';
import { HERO_MORNING_FULL, HERO_NIGHT_FULL } from '../data/properties';
import {
  NAV_SECTIONS,
  computeHeroParallax,
  navigateToSection,
  type SectionId,
} from '../utils/scroll';

const SKY_MORNING =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040343_a73684b4-3f71-4613-a843-c8be80fb1211.png&w=1600&q=80';
const SKY_NIGHT =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040308_f31964ab-ed8e-4ea4-90eb-3226c0859936.png&w=1600&q=80';
const CUT_MORNING =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040416_e3b05fa4-cc80-4a43-afde-8a0a053933e9.png&w=2560&q=85';
const CUT_NIGHT =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_040415_2ab95096-8c39-449f-b36c-17c2813815a4.png&w=2560&q=85';

interface HeroFogProps {
  activeSection: SectionId | null;
  savedCount: number;
  onOpenSaved: () => void;
  onScheduleTour: () => void;
}

export function HeroFog({
  activeSection,
  savedCount,
  onOpenSaved,
  onScheduleTour,
}: HeroFogProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const setMRef = useRef<HTMLDivElement | null>(null);
  const setNRef = useRef<HTMLDivElement | null>(null);
  const pickFnRef = useRef<(n: 0 | 1) => void>(() => {});
  const [isNight, setIsNight] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement.style;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = createInitialState();

    let visible = true;
    let rafId = 0;

    const cv = canvasRef.current;
    const gl = cv
      ? cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
      : null;
    const U: Record<string, WebGLUniformLocation | null> = {};

    if (gl) {
      const vs = `#version 300 es
      void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
      const fs = `#version 300 es
      precision highp float;
      uniform vec2 R;uniform float T,S,K;out vec4 O;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);p=mat2(.8,.6,-.6,.8)*p+5.3;for(int i=0;i<5;i++){s+=a*n(p);p=m*p;a*=.5;}return s;}
      void main(){
        vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;
        float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);
        float t=T*.05;
        vec2 w=vec2(fbm(p*1.3+vec2(t,-t*.6)),fbm(p*1.3+vec2(-t*.8,t)+7.));
        float d=fbm(p*1.9+w*1.7+vec2(t*1.6,-t*1.1+S*.5));
        float e=fbm(p*.9-w+vec2(-t,t*.5)+3.);
        float low=smoothstep(.70,1.04,uv.y+(d-.5)*.34);
        float side=smoothstep(.2,.0,uv.x+(e-.5)*.28)+smoothstep(.8,1.,uv.x+(e-.5)*.28);
        side*=smoothstep(.25,.6,uv.y)*.2;
        float wisps=smoothstep(.5,.78,d)*smoothstep(.22,.5,uv.y)*smoothstep(.86,.6,uv.y)*.18;
        float rest=clamp(low+side+wisps,0.,1.);
        float front=1.02-S*.68;
        float rise=smoothstep(front-.02,front+.26,uv.y+(d-.5)*.5);
        float haze=S*(.3+.46*d);
        float a=clamp(max(rest,max(rise*.97,haze)),0.,1.);
        vec3 dayA=vec3(.97,.93,.84),dayB=vec3(.79,.78,.71);
        vec3 nitA=vec3(.40,.45,.57),nitB=vec3(.15,.19,.29);
        vec3 c=mix(mix(dayB,dayA,d*1.15),mix(nitB,nitA,d*1.1),K);
        float porch=exp(-dot((uv-vec2(.72,.74))*vec2(1.7,2.6),(uv-vec2(.72,.74))*vec2(1.7,2.6))*3.2);
        c=mix(c,vec3(.86,.55,.27),K*porch*.42*(1.-S));
        O=vec4(c*a,a);
      }`;
      const compile = (t: number, s: string) => {
        const o = gl.createShader(t)!;
        gl.shaderSource(o, s);
        gl.compileShader(o);
        return o;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      gl.useProgram(pr);
      for (const u of ['R', 'T', 'S', 'K']) U[u] = gl.getUniformLocation(pr, u);
    }

    const size = () => {
      if (!gl || !cv) return;
      const isMobile = window.innerWidth <= 820;
      const maxW = isMobile ? Math.min(window.innerWidth * 0.62, 460) : Math.min(window.innerWidth, 960);
      const w = Math.max(180, Math.round(maxW));
      const h = Math.max(180, Math.round((w * window.innerHeight) / window.innerWidth));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    window.addEventListener('resize', size, { passive: true });
    size();

    const show = (n: number) => {
      setMRef.current?.classList.toggle('is-on', !n);
      setNRef.current?.classList.toggle('is-on', !!n);
    };

    const begin = (n: number, now: number) => {
      state.target = n;
      state.from = state.k;
      state.start = now;
      state.swapped = false;
      state.animating = true;
      startLoop();
    };

    const frame = (now: number) => {
      rafId = 0;
      if (!visible && !state.animating) return;

      const out = stepTransition(state, now);
      if (out.shouldSwap) show(state.target);
      if (out.finished && state.queued !== null && state.queued !== state.target) {
        const q = state.queued;
        state.queued = null;
        begin(q, now);
      } else if (out.finished) {
        state.queued = null;
      }

      const heroH = heroRef.current?.offsetHeight || window.innerHeight;
      const heroP = calm ? 0 : computeHeroParallax(window.scrollY, heroH);
      root.setProperty('--hero-p', heroP.toFixed(4));
      root.setProperty('--sink', `${(out.y * window.innerHeight).toFixed(1)}px`);
      root.setProperty('--k', out.k.toFixed(3));
      root.setProperty('--k2', out.k2.toFixed(3));
      root.setProperty('--dip', out.dip.toFixed(3));

      if (gl && cv) {
        gl.uniform2f(U.R, cv.width, cv.height);
        gl.uniform1f(U.T, now / 1000);
        gl.uniform1f(U.S, out.s);
        gl.uniform1f(U.K, out.k);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      if (visible || state.animating) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(frame);
    };

    pickFnRef.current = (n: 0 | 1) => {
      if (n === state.target && state.queued === null) return;
      setIsNight(n === 1);
      if (calm) {
        state.target = n;
        state.night = n;
        state.k = n;
        show(n);
        root.setProperty('--k', String(n));
        root.setProperty('--k2', String(n));
        return;
      }
      if (state.animating) state.queued = n;
      else begin(n, performance.now());
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
      },
      { threshold: 0.01 },
    );
    if (heroRef.current) observer.observe(heroRef.current);

    startLoop();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', size);
      observer.disconnect();
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: SectionId | 'top') => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigateToSection(id);
  };

  return (
    <section ref={heroRef} className="hero" aria-label="Featured Solar Residence Showcase">
      <div className="layer sky">
        <img id="skyM" alt="" src={SKY_MORNING} referrerPolicy="no-referrer" />
        <img id="skyN" alt="" src={SKY_NIGHT} referrerPolicy="no-referrer" />
      </div>

      <div className="layer home">
        <div ref={setMRef} className="set" id="setM">
          <div className="layer ground">
            <img alt="" src={HERO_MORNING_FULL} referrerPolicy="no-referrer" />
          </div>
          <img
            className="cut"
            alt="Charcoal farmhouse with flush solar roof in morning light"
            src={CUT_MORNING}
            referrerPolicy="no-referrer"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%' }}
          />
        </div>
        <div ref={setNRef} className="set is-on" id="setN">
          <div className="layer ground">
            <img alt="" src={HERO_NIGHT_FULL} referrerPolicy="no-referrer" />
          </div>
          <img
            className="cut"
            alt="Charcoal farmhouse at dusk with warm interior light"
            src={CUT_NIGHT}
            referrerPolicy="no-referrer"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%' }}
          />
        </div>
      </div>

      <div className="tilt" />
      <canvas ref={canvasRef} id="fog" aria-hidden="true" data-testid="fog-canvas" />

      <div className="ui">
        <header className="bar hero-enter-bar">
          <a
            className="logo"
            href="#top"
            aria-label="Lumen Roof"
            onClick={(e) => handleNavClick(e, 'top')}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <g fill="color-mix(in srgb,#6d8f2a calc((1 - var(--k))*100%),#d8ee8e)">
                <circle cx="20" cy="20" r="0" />
                <path id="ray" d="M18.3 3.5h3.4l.9 8.4h-5.2Z" />
                <use href="#ray" transform="rotate(30 20 20)" />
                <use href="#ray" transform="rotate(60 20 20)" />
                <use href="#ray" transform="rotate(90 20 20)" />
                <use href="#ray" transform="rotate(120 20 20)" />
                <use href="#ray" transform="rotate(150 20 20)" />
                <use href="#ray" transform="rotate(180 20 20)" />
                <use href="#ray" transform="rotate(210 20 20)" />
                <use href="#ray" transform="rotate(240 20 20)" />
                <use href="#ray" transform="rotate(270 20 20)" />
                <use href="#ray" transform="rotate(300 20 20)" />
                <use href="#ray" transform="rotate(330 20 20)" />
              </g>
            </svg>
            Lumen Roof
          </a>

          <nav aria-label="Primary navigation">
            <ul className="links">
              {NAV_SECTIONS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      data-active={isActive ? 'true' : 'false'}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(e) => handleNavClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="side">
            <button
              type="button"
              onClick={onOpenSaved}
              className="side-saved cursor-pointer"
              aria-label={`Saved residences (${savedCount})`}
            >
              Saved ({savedCount})
            </button>
            <button type="button" onClick={onScheduleTour} className="cta cursor-pointer">
              Schedule Tour
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              className="mobile-nav-btn cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile hero navigation"
            className="hero-mobile-menu"
          >
            <ul>
              {NAV_SECTIONS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSaved();
              }}
              className="hero-mobile-saved cursor-pointer"
            >
              Saved Residences ({savedCount})
            </button>
          </nav>
        )}

        <div className="hero-scroll-stage">
          <div className="hero-enter-title">
            <h1>
              <span className="l1">$0 Electricity Bills</span>
              <span>
                <i>for the next</i> <span className="y">7 Years</span>
              </span>
            </h1>
          </div>

          <div className="dock hero-enter-dock">
            <div className="toggle" role="group" aria-label="Time of day">
              <button
                type="button"
                id="bm"
                aria-pressed={!isNight}
                onClick={() => pickFnRef.current(0)}
              >
                <b>Morning</b>
                <small>$0 for Electricity</small>
              </button>
              <button
                type="button"
                id="bn"
                aria-pressed={isNight}
                onClick={() => pickFnRef.current(1)}
              >
                <b>Night</b>
                <small>$0 for Electricity</small>
              </button>
            </div>
            <p className="cap">
              Architectural homes built for energy independence. Every Lumen{' '}
              <br />
              residence pairs a flush solar roof with a 7-year $0 electricity contract.
            </p>
            <a
              href="#properties"
              className="scroll-cue"
              onClick={(e) => handleNavClick(e, 'properties')}
            >
              <span>Explore Available Residences</span>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
