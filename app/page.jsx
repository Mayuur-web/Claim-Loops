'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Github } from 'lucide-react';
import { Instrument_Serif } from 'next/font/google';
import { MODE_LIST } from '@/lib/modes';
import mapShot from '../docs/screenshot-map.png';

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
});

const RUN_FACTS = [
  { value: '44', suffix: 'm', label: 'Per cell', text: 'Each cell is about 44 metres wide.' },
  { value: '1', suffix: null, label: 'Live line', text: 'Your route draws itself as you move.' },
  { value: '3', suffix: null, label: 'Modes', text: 'Free walk, sprint, or raid.' },
  { value: '0', suffix: null, label: 'Accounts', text: 'No sign up. Just press start.' },
];

const FAQ = [
  {
    q: 'What is ClaimLoops?',
    a: 'A web game that turns your walk or run into a territory map. Every new grid cell you cross joins your line.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. There is no sign up and no login. Your runs and cells stay in your browser.',
  },
  {
    q: 'Do I need an app?',
    a: 'No. It runs in the browser. Allow location access and press Start.',
  },
  {
    q: 'How do I claim cells?',
    a: 'Walk or run. Each cell is about 44m wide. A new cell you cross becomes yours.',
  },
  {
    q: 'Is it multiplayer?',
    a: 'No. The rivals are bots in this demo. There are no other real players on your map.',
  },
];

function modeTime(mode) {
  return mode.durationMs > 0 ? `${Math.round(mode.durationMs / 60000)} min` : 'No timer';
}

function Reveal({ children, rootRef }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        });
      },
      { root: rootRef.current || null, threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootRef]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {children}
    </div>
  );
}

function LiveCountdown() {
  const [seconds, setSeconds] = useState(44);

  // Look-only countdown, same tick as StatusStrip.
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev <= 1 ? 44 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return `00:${String(seconds).padStart(2, '0')}`;
}

const HEADING = `${serif.className} italic text-4xl sm:text-5xl tracking-tight text-text`;
const SECTION = 'px-5 sm:px-8 py-16 md:py-24';
const PILL = 'rounded-full';

export default function HomePage() {
  const scrollRef = useRef(null);

  return (
    <main
      ref={scrollRef}
      className="relative w-full h-[100dvh] overflow-y-auto overflow-x-hidden bg-bg text-text"
    >
      {/* HERO */}
      <section className="relative min-h-[100svh] w-full flex flex-col overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center blur-[2px] scale-105 opacity-60"
            style={{ backgroundImage: `url(${mapShot.src})` }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/30"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(182,255,59,0.18),transparent_65%)]"
            aria-hidden="true"
          />
        </div>

        {/* Floating header */}
        <header className="absolute top-0 inset-x-0 z-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2 text-text" aria-label="ClaimLoops home">
              <span className="w-2 h-2 rounded-full bg-mine shadow-glowMine" />
              <span className="text-sm font-bold tracking-tight">ClaimLoops</span>
            </Link>

            <nav className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-text/85 whitespace-nowrap">
              <a href="#modes" className={`px-2.5 sm:px-3 py-1.5 ${PILL} border border-white/15 hover:border-mine/50 hover:text-mine transition-colors`}>
                Modes
              </a>
              <a href="#how-to-play" className={`px-2.5 sm:px-3 py-1.5 ${PILL} border border-white/15 hover:border-mine/50 hover:text-mine transition-colors`}>
                How to play
              </a>
              <a
                href="https://github.com/Mayuur-web/Claim-Loops"
                target="_blank"
                rel="noreferrer"
                className={`px-2.5 sm:px-3 py-1.5 ${PILL} border border-white/15 hover:border-mine/50 hover:text-mine transition-colors inline-flex items-center gap-1.5`}
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            </nav>
          </div>
        </header>

        {/* Hero poster copy */}
        <div className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-5xl mx-auto px-5 sm:px-8 pt-28 pb-32">
          <h1 className={`${serif.className} text-6xl sm:text-8xl lg:text-9xl leading-[0.9] tracking-tight text-text`}>
            Walk it.
            <br />
            <span className="italic text-mine">Claim it.</span>
          </h1>
          <p className="mt-6 max-w-md text-base sm:text-lg text-text/75">
            A walking game that turns your streets into territory.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/play"
              className={`px-7 py-3.5 ${PILL} bg-mine text-[#0B0F14] font-bold text-sm sm:text-base tracking-tight inline-flex items-center justify-center gap-2 shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all`}
            >
              Play in your browser
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-to-play"
              className={`px-7 py-3.5 ${PILL} border border-white/25 text-text font-semibold text-sm sm:text-base tracking-tight inline-flex items-center justify-center hover:border-mine/60 hover:text-mine transition-colors`}
            >
              How to play
            </a>
          </div>
        </div>

        {/* LIVE STRIP */}
        <div className="absolute bottom-0 inset-x-0 z-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-text/85">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-mine shadow-glowMine" />
              Follow the chase
            </span>
            <span className="flex items-center gap-3 sm:gap-5 font-mono tabular-nums">
              <span>
                <LiveCountdown />
              </span>
              <span className="text-text/60">Rivals near 3</span>
            </span>
          </div>
        </div>
      </section>

      {/* MODES */}
      <section id="modes" className={SECTION}>
        <Reveal rootRef={scrollRef}>
          <div className="max-w-5xl mx-auto">
            <h2 className={HEADING}>Pick your mode.</h2>
            <div className="mt-10 grid gap-4 sm:gap-5 sm:grid-cols-3">
              {MODE_LIST.map((mode) => (
                <Link
                  key={mode.id}
                  href={`/play?mode=${mode.id}`}
                  data-mode-link={mode.id}
                  className={`group min-h-[300px] sm:min-h-[340px] rounded-3xl bg-white/[0.02] border border-white/10 p-6 sm:p-7 flex flex-col hover:border-mine/30 hover:shadow-glowSoft active:scale-[0.99] transition-all`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className={`${serif.className} text-3xl sm:text-4xl leading-none text-text`}>
                      {mode.label}
                    </h3>
                    <ArrowRight className="mt-1 w-4 h-4 text-muted group-hover:text-mine transition-colors" />
                  </div>
                  <p className="mt-4 text-sm text-muted leading-relaxed">{mode.rule}</p>
                  <div className="mt-auto pt-8 text-[11px] font-mono uppercase tracking-[0.2em] text-muted/80">
                    {modeTime(mode)} &middot; Rival {mode.rivalSpeed}x
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* HOW A RUN PLAYS */}
      <section id="how-to-play" className={SECTION}>
        <Reveal rootRef={scrollRef}>
          <div className="max-w-5xl mx-auto">
            <h2 className={HEADING}>How a run plays.</h2>
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
              {RUN_FACTS.map((fact) => (
                <div key={fact.label} className="flex flex-col">
                  <div className="flex items-baseline gap-1">
                    <span className="text-6xl font-bold tabular-nums tracking-tight text-mine leading-none">
                      {fact.value}
                    </span>
                    {fact.suffix && (
                      <span className="text-2xl font-bold text-mine/80">{fact.suffix}</span>
                    )}
                  </div>
                  <span className="mt-4 text-[11px] font-mono uppercase tracking-[0.2em] text-muted">
                    {fact.label}
                  </span>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{fact.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* TAKE IT BACK */}
      <section className={SECTION}>
        <Reveal rootRef={scrollRef}>
          <div className="max-w-5xl mx-auto">
            <h2 className={`${serif.className} text-4xl sm:text-6xl tracking-tight leading-[1.02] text-text`}>
              A rival cut your line?
              <br />
              <span className="italic text-mine">Take it back.</span>
            </h2>
            <Link
              href="/play?mode=raid"
              className={`mt-8 inline-flex items-center gap-2 h-12 px-6 ${PILL} border border-white/25 text-text font-semibold text-sm tracking-tight hover:border-mine/60 hover:text-mine active:scale-[0.98] transition-all`}
            >
              Play Raid
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" className={SECTION}>
        <Reveal rootRef={scrollRef}>
          <div className="max-w-5xl mx-auto">
            <h2 className={HEADING}>FAQ</h2>
            <div className="mt-10 divide-y divide-white/10 border-t border-white/10">
              {FAQ.map((item) => (
                <details key={item.q} className="group py-6">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-base sm:text-xl font-semibold text-text">
                    {item.q}
                    <span className="text-muted text-2xl leading-none font-light group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-5 sm:px-8 py-24 md:py-32 text-center">
        <Reveal rootRef={scrollRef}>
          <h2 className={`${serif.className} italic text-5xl sm:text-7xl tracking-tight leading-[0.95] text-text`}>
            Lace up. Claim the map.
          </h2>
          <Link
            href="/play"
            className={`mt-8 inline-flex items-center gap-2 px-8 py-4 ${PILL} bg-mine text-[#0B0F14] font-bold text-base tracking-tight shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all`}
          >
            Play in your browser
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs text-muted">
          <a
            href="https://github.com/Mayuur-web/Claim-Loops"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-muted hover:text-text transition-colors"
          >
            <Github className="w-3.5 h-3.5" /> GitHub
          </a>
          <span>MIT license</span>
          <span>Built by Mayur</span>
        </div>
      </footer>
    </main>
  );
}
