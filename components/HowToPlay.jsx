'use client';

import React from 'react';

export const HOW_TO_PLAY_STEPS = [
  {
    title: 'Allow location',
    text: 'Allow location access so the map can follow your walk or run.',
  },
  {
    title: 'Pick a mode',
    text: 'Choose Free Run, Sprint, or Raid before the run starts.',
  },
  {
    title: 'Press Start',
    text: 'Press Start run on the map screen.',
  },
  {
    title: 'Move to claim',
    text: 'Walk or run. Every new cell you cross joins your route line.',
  },
  {
    title: 'Finish to save and share',
    text: 'Press Finish, save the run, then export GPX or make a share card.',
  },
];

export default function HowToPlay({ className = '' }) {
  return (
    <ol className={`flex flex-col gap-2.5 ${className}`}>
      {HOW_TO_PLAY_STEPS.map((step, index) => (
        <li
          key={step.title}
          className="flex items-start gap-3 rounded-2xl bg-white/[0.03] border border-white/5 p-3.5"
        >
          <span className="w-7 h-7 shrink-0 rounded-full bg-mine/15 border border-mine/30 text-mine text-xs font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <div>
            <p className="text-sm font-semibold text-text">{step.title}</p>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
