'use client';

import React, { useEffect, useState } from 'react';

const START_SECONDS = 44;

export default function StatusStrip() {
  const [seconds, setSeconds] = useState(START_SECONDS);

  // Look-only countdown. It ticks down and resets.
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev <= 1 ? START_SECONDS : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const clock = `00:${String(seconds).padStart(2, '0')}`;

  const items = [
    { key: 'next', label: 'NEXT CELL', value: clock },
    { key: 'rivals', label: 'RIVALS NEAR', value: '3' },
    { key: 'cells', label: 'YOUR CELLS', value: '0' },
  ];

  return (
    <div className="mt-7 inline-flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono text-[11px] sm:text-xs tracking-wider">
      {items.map((item) => (
        <span key={item.key} className="flex items-center gap-2">
          <span className="text-muted/70">{item.label}</span>
          <span className="text-mine font-bold tabular-nums">{item.value}</span>
        </span>
      ))}
    </div>
  );
}
