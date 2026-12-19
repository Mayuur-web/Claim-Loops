'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { X, Timer, Route, Swords } from 'lucide-react';
import { MODE_LIST } from '@/lib/modes';

const MODE_ICONS = {
  free: Route,
  sprint: Timer,
  raid: Swords,
};

export default function ModePicker({ isOpen, mode, onSelect, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md">
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="relative z-10 w-full max-w-md rounded-t-[28px] sm:rounded-[28px] glass-panel bg-[rgba(14,20,28,0.96)] border border-white/10 p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-text tracking-tight">
              Pick a mode
            </h2>
            <p className="text-xs text-muted mt-0.5">
              One game loop, three ways to score. Change it before the next run.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close mode picker"
            className="w-8 h-8 shrink-0 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {MODE_LIST.map((m) => {
            const Icon = MODE_ICONS[m.id] || Route;
            const selected = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => onSelect(m.id)}
                data-mode={m.id}
                className={`w-full text-left p-4 rounded-2xl border flex items-start gap-3 transition-all active:scale-[0.99] ${
                  selected
                    ? 'bg-mine/10 border-mine/50 shadow-glowMine'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                }`}
              >
                <div
                  className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${
                    selected ? 'bg-mine/20 text-mine' : 'bg-white/5 text-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-text">{m.label}</span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                      {m.badge}
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed mt-1">
                    {m.rule}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
