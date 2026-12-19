import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Zap,
  Shield,
  ArrowRight,
  Route,
  Timer,
  Swords,
  Github,
} from 'lucide-react';
import Header from '@/components/Header';
import HowToPlay from '@/components/HowToPlay';
import { MODE_LIST } from '@/lib/modes';
import mapShot from '../docs/screenshot-map.png';

const HOW_IT_WORKS = [
  {
    icon: MapPin,
    title: 'Track your walk',
    text: 'Your phone GPS draws your route as one connected line on the map.',
  },
  {
    icon: Zap,
    title: 'Claim cells as you move',
    text: 'Every new grid cell you cross joins your territory and your score.',
  },
  {
    icon: Shield,
    title: 'Defend your line from rivals',
    text: 'Rival bots take open cells. Shields and power-ups help you hold ground.',
  },
];

const MODE_ICONS = {
  free: Route,
  sprint: Timer,
  raid: Swords,
};

export default function HomePage() {
  return (
    <main className="w-full h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#0B0F14] text-text">
      <Header />

      {/* HERO */}
      <section className="relative px-5 pt-10 pb-10 sm:pt-16 sm:pb-14">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(182,255,59,0.12),transparent_65%)]" />
        <div className="relative max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col items-start">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-white/10 text-[11px] font-semibold text-mine mb-5">
              <MapPin className="w-3 h-3" /> Real-world territory game
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-text leading-[1.02]">
              ClaimLoops
            </h1>
            <p className="mt-4 text-lg sm:text-xl font-semibold text-text/90">
              Walk. Run. Claim the map.
            </p>
            <p className="mt-2 text-sm text-muted">
              Rivals are bots in this demo.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/play"
                className="h-14 min-w-[160px] px-7 rounded-btn bg-mine text-[#0B0F14] font-bold text-base tracking-tight flex items-center justify-center gap-2 shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all"
              >
                Start
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-to-play"
                className="h-14 px-6 rounded-btn bg-white/5 hover:bg-white/10 border border-white/10 text-text font-semibold text-sm flex items-center justify-center transition-colors"
              >
                How to play
              </a>
            </div>
          </div>

          <div className="relative flex justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[330px] rounded-[28px] overflow-hidden border border-white/10 shadow-2xl bg-[rgba(14,20,28,0.8)]">
              <Image
                src={mapShot}
                alt="ClaimLoops map showing a claimed route line and rival lines"
                sizes="(max-width: 768px) 80vw, 330px"
                priority
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-10 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            How it works
          </h2>
          <div className="mt-6 grid sm:grid-cols-3 gap-4">
            {HOW_IT_WORKS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl glass-panel bg-[rgba(14,20,28,0.6)] border border-white/10 p-5 flex flex-col gap-2"
              >
                <div className="w-9 h-9 rounded-xl bg-mine/15 border border-mine/25 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-mine" />
                </div>
                <h3 className="text-sm font-bold text-text mt-1">{title}</h3>
                <p className="text-xs text-muted leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW TO PLAY */}
      <section
        id="how-to-play"
        className="px-5 py-10 border-t border-white/5 scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            How to play
          </h2>
          <p className="mt-2 text-sm text-muted">
            Five steps from opening the map to saving your run.
          </p>
          <HowToPlay className="mt-6" />
        </div>
      </section>

      {/* MODES */}
      <section id="modes" className="px-5 py-10 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            Modes
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pick a mode on the play screen before each run.
          </p>
          <div className="mt-6 grid sm:grid-cols-3 gap-4">
            {MODE_LIST.map((m) => {
              const Icon = MODE_ICONS[m.id] || Route;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl glass-panel bg-[rgba(14,20,28,0.6)] border border-white/10 p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-mine" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-text mt-1">
                    {m.label}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">{m.rule}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-5 py-8 border-t border-white/5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>ClaimLoops</span>
          <div className="flex items-center gap-5">
            <a
              href="https://github.com/Mayuur-web/Claim-Loops"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-muted hover:text-text transition-colors"
            >
              <Github className="w-3.5 h-3.5" /> GitHub
            </a>
            <span>MIT licensed</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
