import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[rgba(11,15,20,0.82)] backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-text"
          aria-label="ClaimLoops home"
        >
          <span className="w-6 h-6 rounded-full bg-mine/15 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-mine fill-current" />
          </span>
          <span className="text-base font-bold tracking-tight">ClaimLoops</span>
        </Link>
      </div>
    </header>
  );
}
