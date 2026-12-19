'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Zap, ChevronDown, LogOut, Play, X } from 'lucide-react';
import { loadUser, saveUser, clearUser } from '@/lib/auth';

export default function Header() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState(null); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setUser(loadUser());
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const openAuth = (mode) => {
    setName('');
    setAuthMode(mode);
    setMenuOpen(false);
  };

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setUser(saveUser(clean));
    setAuthMode(null);
  };

  const handleSignOut = () => {
    clearUser();
    setUser(null);
    setMenuOpen(false);
  };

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

        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 pl-2 pr-3 h-9 rounded-full glass-panel bg-[rgba(14,20,28,0.8)] border border-white/10 text-xs font-semibold text-text active:scale-95 transition-all"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              <span className="w-6 h-6 rounded-full bg-mine text-[#0B0F14] flex items-center justify-center text-[11px] font-bold">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[96px] truncate">{user.name}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-muted transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 p-1.5 rounded-2xl glass-panel bg-[rgba(14,20,28,0.95)] border border-white/10 shadow-2xl flex flex-col"
              >
                <div className="px-3 py-2 border-b border-white/5 mb-1">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Signed in as
                  </p>
                  <p className="text-xs font-semibold text-text truncate">
                    {user.name}
                  </p>
                </div>
                <Link
                  href="/play"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-text hover:bg-white/5"
                >
                  <Play className="w-3.5 h-3.5 text-mine" /> Play
                </Link>
                <button
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rival hover:bg-white/5 text-left"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => openAuth('login')}
              className="h-9 px-3.5 rounded-full text-xs font-semibold text-text/90 hover:text-text hover:bg-white/5 border border-white/10 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => openAuth('signup')}
              className="h-9 px-3.5 rounded-full text-xs font-bold bg-mine text-[#0B0F14] shadow-glowMine active:scale-95 transition-all"
            >
              Sign up
            </button>
          </div>
        )}
      </div>

      {authMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="absolute inset-0" onClick={() => setAuthMode(null)} />
          <form
            onSubmit={handleAuthSubmit}
            className="relative z-10 w-full max-w-sm rounded-[24px] glass-panel bg-[rgba(14,20,28,0.95)] border border-white/10 p-5 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-text">
                  {authMode === 'signup' ? 'Create account' : 'Login'}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Accounts are saved on this device in this demo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthMode(null)}
                className="w-8 h-8 shrink-0 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted hover:text-text"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5 text-xs text-muted">
              <span>{authMode === 'signup' ? 'Choose a name' : 'Your name'}</span>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Runner name"
                maxLength={24}
                className="h-11 px-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-text placeholder:text-muted/60 outline-none focus:border-mine/50"
              />
            </label>
            <button
              type="submit"
              disabled={!name.trim()}
              className="h-11 rounded-btn bg-mine text-[#0B0F14] font-bold text-sm disabled:opacity-40 active:scale-[0.98] transition-all"
            >
              {authMode === 'signup' ? 'Create account' : 'Continue'}
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
