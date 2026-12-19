'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Swords, Flame, Check, RotateCcw, Download, Share2 } from 'lucide-react';
import { formatTime, formatDistance, formatPace, cellIdsToChains } from '@/lib/grid';
import { generateGpx, downloadGpxFile } from '@/lib/gpx';
import { generateShareCard } from '@/lib/shareCard';

export default function RunSummary({
  summary,
  onSaveRun,
  onNewRun,
}) {
  const {
    duration = 0,
    distance = 0,
    cellsClaimed = 0,
    cellsStolen = 0,
    claimedCellIds = [],
    modeLabel = 'Free Run',
    score = null,
    scoreLabel = null,
  } = summary || {};

  // Turn claimed cells into connected route lines for the thumbnail.
  const miniRoute = useMemo(() => {
    const { chains, dots } = cellIdsToChains(claimedCellIds || []);
    if (chains.length === 0 && dots.length === 0) return null;

    const points = [...chains.flat(), ...dots];

    const lats = points.map((p) => p[0]);
    const lngs = points.map((p) => p[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const spanLat = Math.max(0.0001, maxLat - minLat);
    const spanLng = Math.max(0.0001, maxLng - minLng);
    const width = 240;
    const height = 120;
    const pad = 18;
    const scale = Math.min((width - pad * 2) / spanLng, (height - pad * 2) / spanLat);
    const xOffset = (width - spanLng * scale) / 2;
    const yOffset = (height - spanLat * scale) / 2;

    const project = ([lat, lng]) => ({
      x: xOffset + (lng - minLng) * scale,
      y: yOffset + (maxLat - lat) * scale,
    });

    return {
      width,
      height,
      chains: chains.map((chain) => chain.map(project)),
      dots: dots.map(project),
    };
  }, [claimedCellIds]);

  const [isExported, setIsExported] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const handleExportGpx = () => {
    const gpx = generateGpx(summary.path || [], Date.now(), duration);
    const filename = `claimloops-run-${Math.round(distance)}m.gpx`;
    downloadGpxFile(gpx, filename);
    setIsExported(true);
    setTimeout(() => setIsExported(false), 2000);
  };

  const handleShareStoryCard = async () => {
    setIsSharing(true);
    try {
      await generateShareCard(summary);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-sm rounded-[24px] glass-panel bg-[rgba(14,20,28,0.92)] border border-[rgba(255,255,255,0.1)] p-6 flex flex-col gap-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-mine/20 flex items-center justify-center shadow-[0_0_16px_rgba(182,255,59,0.35)]">
            <Trophy className="w-5 h-5 text-mine" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-text tracking-tight">Run Complete</h2>
              <span className="px-2 py-0.5 rounded-full bg-mine/15 border border-mine/30 text-[10px] font-bold text-mine">
                {modeLabel}
              </span>
            </div>
            <p className="text-xs text-muted">
              {modeLabel === 'Raid'
                ? 'Raid score: cells owned at the end'
                : modeLabel === 'Sprint'
                ? 'Sprint score: new cells claimed this run'
                : 'Territory claimed and recorded'}
            </p>
          </div>
        </div>

        {/* Mini territory preview */}
        <div className="w-full h-36 bg-[rgba(11,15,20,0.8)] border border-[rgba(255,255,255,0.06)] rounded-2xl flex items-center justify-center overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(#3DE1FF12_1px,transparent_1px)] [background-size:12px_12px]" />
          {miniRoute ? (
            <svg
              width={miniRoute.width}
              height={miniRoute.height}
              className="relative z-10"
              viewBox={`0 0 ${miniRoute.width} ${miniRoute.height}`}
            >
              {miniRoute.chains.map((chain, i) => {
                const points = chain.map((p) => `${p.x},${p.y}`).join(' ');
                return (
                  <g key={i}>
                    <polyline
                      points={points}
                      fill="none"
                      stroke="#0B0F14"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={points}
                      fill="none"
                      stroke="var(--mine)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}
              {miniRoute.dots.map((d, i) => (
                <circle
                  key={`dot-${i}`}
                  cx={d.x}
                  cy={d.y}
                  r="3.5"
                  fill="var(--mine)"
                  stroke="#0B0F14"
                  strokeWidth="2"
                />
              ))}
            </svg>
          ) : (
            <div className="text-xs text-muted font-medium z-10 flex flex-col items-center gap-1">
              <span>No new cells claimed</span>
              <span className="text-[10px] text-muted/70">Keep moving next time to capture ground</span>
            </div>
          )}
          <span className="absolute bottom-2 right-3 text-[10px] text-muted/60 font-mono tracking-wider">
            SECTOR PREVIEW
          </span>
        </div>

        {/* 4 Key Run Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
              <Zap className="w-3.5 h-3.5 text-mine" />
              <span>{scoreLabel || 'Cells claimed'}</span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-mine tabular-nums">
              {score ?? cellsClaimed}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
              <Swords className="w-3.5 h-3.5 text-rival" />
              <span>Cells stolen</span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-rival tabular-nums">
              {cellsStolen}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
              <Flame className="w-3.5 h-3.5 text-path" />
              <span>Distance</span>
            </div>
            <div className="text-xl font-bold tracking-tight text-text tabular-nums">
              {formatDistance(distance)}{' '}
              <span className="text-xs font-normal text-muted">km</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
              <span>Time & Pace</span>
            </div>
            <div className="text-base font-bold tracking-tight text-text tabular-nums">
              {formatTime(duration)}
            </div>
            <div className="text-[11px] text-muted font-mono">
              {formatPace(distance, duration)} /km
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-1">
          <div className="flex gap-2">
            <button
              onClick={handleExportGpx}
              className="flex-1 h-12 rounded-btn bg-white/10 hover:bg-white/15 text-text font-semibold text-xs tracking-tight flex items-center justify-center gap-1.5 border border-white/10 active:scale-[0.98] transition-all"
              title="Download GPX file for Strava & Garmin"
            >
              <Download className="w-3.5 h-3.5 text-path" />
              <span>{isExported ? 'GPX Saved!' : 'GPX'}</span>
            </button>

            <button
              onClick={handleShareStoryCard}
              disabled={isSharing}
              className="flex-1 h-12 rounded-btn bg-white/10 hover:bg-white/15 text-text font-semibold text-xs tracking-tight flex items-center justify-center gap-1.5 border border-white/10 active:scale-[0.98] transition-all"
              title="Generate Instagram Story summary image"
            >
              <Share2 className="w-3.5 h-3.5 text-mine" />
              <span>{isSharing ? 'Rendering...' : 'Share Card'}</span>
            </button>

            <button
              onClick={onNewRun}
              className="px-3.5 h-12 rounded-btn bg-white/5 text-muted hover:text-text hover:bg-white/10 font-medium text-xs tracking-tight flex items-center justify-center gap-1.5 border border-white/10 active:scale-[0.98] transition-all"
              title="Discard & Start Fresh"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onSaveRun}
            className="w-full h-13 py-3.5 rounded-btn bg-mine text-[#0B0F14] font-bold text-sm tracking-tight flex items-center justify-center gap-2 shadow-glowMine hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            Save to History
          </button>
        </div>
      </motion.div>
    </div>
  );
}

