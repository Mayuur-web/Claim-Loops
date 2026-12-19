import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Github, Swords } from 'lucide-react';
import Header from '@/components/Header';
import StatusStrip from '@/components/StatusStrip';
import { MODE_LIST } from '@/lib/modes';
import mapShot from '../docs/screenshot-map.png';

const RUN_FACTS = [
  { value: '44', unit: 'M', text: 'per cell' },
  { value: '1', unit: 'LINE', text: 'your route' },
  { value: '3', unit: 'MODES', text: 'to play' },
  { value: '0', unit: 'ACCOUNTS', text: 'need to start' },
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

export default function HomePage() {
  return (
    <main className="w-full h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#0B0F14] text-text">
      <Header />

      {/* HERO */}
      <section className="relative px-5 pt-10 pb-12 sm:pt-16 sm:pb-16">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(182,255,59,0.12),transparent_65%)]" />
        <div className="relative max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col items-start">
            <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-text leading-[0.98]">
              Your city is the scoreboard.
            </h1>
            <p className="mt-5 text-lg sm:text-xl font-semibold text-text/90">
              Walk or run to claim streets.
            </p>

            <StatusStrip />

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/play"
                className="h-14 min-w-[190px] px-7 rounded-btn bg-mine text-[#0B0F14] font-bold text-base tracking-tight flex items-center justify-center gap-2 shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all"
              >
                Start a run
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-to-play"
                className="text-sm text-muted hover:text-text underline decoration-white/20 underline-offset-4 transition-colors"
              >
                How to play
              </a>
            </div>

            <p className="mt-5 text-xs text-muted">Rivals are bots in this demo.</p>
          </div>

          <div className="relative flex justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[330px] rounded-[28px] overflow-hidden border border-white/10 shadow-2xl bg-[rgba(14,20,28,0.8)]">
              <Image
                src={mapShot}
                alt="ClaimLoops map with a green route line traced by a walk"
                sizes="(max-width: 768px) 80vw, 330px"
                priority
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* MODES */}
      <section id="modes" className="px-5 py-12 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            Pick your mode.
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {MODE_LIST.map((mode) => (
              <Link
                key={mode.id}
                href={`/play?mode=${mode.id}`}
                data-mode-link={mode.id}
                className="group rounded-2xl glass-panel bg-[rgba(14,20,28,0.6)] border border-white/10 p-5 flex flex-col gap-3 hover:border-mine/40 hover:bg-mine/[0.04] active:scale-[0.99] transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-text">{mode.label}</h3>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-mine transition-colors" />
                </div>
                <p className="text-xs text-muted leading-relaxed">{mode.rule}</p>
                <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-5 font-mono text-[11px]">
                  <span className="flex flex-col">
                    <span className="text-muted/70 tracking-wider">TIME</span>
                    <span className="text-text font-bold">{modeTime(mode)}</span>
                  </span>
                  <span className="flex flex-col">
                    <span className="text-muted/70 tracking-wider">RIVAL SPEED</span>
                    <span className="text-text font-bold">{mode.rivalSpeed}x</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW A RUN PLAYS */}
      <section id="how-to-play" className="px-5 py-12 border-t border-white/5 scroll-mt-14">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            How a run plays.
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {RUN_FACTS.map((fact) => (
              <div
                key={fact.text}
                className="rounded-2xl bg-white/[0.03] border border-white/5 p-5 flex flex-col gap-1"
              >
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-mine tabular-nums">
                    {fact.value}
                  </span>
                  <span className="text-[11px] font-mono tracking-wider text-muted">
                    {fact.unit}
                  </span>
                </div>
                <span className="text-xs text-muted">{fact.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TAKE IT BACK */}
      <section className="px-5 py-12 border-t border-white/5">
        <div className="max-w-3xl mx-auto rounded-3xl glass-panel bg-[rgba(14,20,28,0.6)] border border-white/10 p-7 sm:p-9 text-center flex flex-col items-center gap-4">
          <Swords className="w-7 h-7 text-rival" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text">
            A rival cut your line? Take it back.
          </h2>
          <Link
            href="/play?mode=raid"
            className="h-12 px-6 rounded-btn bg-rival text-white font-bold text-sm tracking-tight flex items-center justify-center gap-2 shadow-glowRival hover:brightness-105 active:scale-[0.98] transition-all"
          >
            Play Raid
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-5 py-12 border-t border-white/5">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">FAQ</h2>
          <div className="mt-6 flex flex-col gap-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3"
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-semibold text-text">
                  {item.q}
                  <span className="text-muted text-lg leading-none group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-xs text-muted leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-5 py-16 border-t border-white/5 text-center">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text">
          Lace up. Claim the map.
        </h2>
        <Link
          href="/play"
          className="mt-7 inline-flex h-14 px-8 rounded-btn bg-mine text-[#0B0F14] font-bold text-base tracking-tight items-center justify-center gap-2 shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all"
        >
          Start a run
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="px-5 py-8 border-t border-white/5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs text-muted">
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
