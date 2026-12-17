'use client';

import React, { useEffect, useMemo, useRef, useCallback } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { buildRouteLines } from '@/lib/grid';

const LINE_DARK = '#0B0F14';
const LINE_WIDTH = 6;
const OUTLINE_WIDTH = LINE_WIDTH + 4;
const PLAYER_COLOR = '#B6FF3B';

// Custom player pulsing marker icon
function createPlayerIcon() {
  return L.divIcon({
    className: 'player-marker-container',
    html: `
      <div style="position: relative; width: 44px; height: 44px; pointer-events: none;">
        <div class="player-marker-pulse"></div>
        <div class="player-marker-core"></div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

// Custom glowing collectible power-up drop icon
function createCollectibleIcon(item) {
  return L.divIcon({
    className: 'collectible-drop-container',
    html: `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; inset: 0; border-radius: 50%; background: ${item.color}35; border: 1.5px solid ${item.color}; animation: pulse-ring 1.8s infinite;"></div>
        <div style="position: relative; width: 26px; height: 26px; border-radius: 50%; background: #0E141C; border: 1.5px solid ${item.color}; display: flex; align-items: center; justify-content: center; font-size: 13px; box-shadow: 0 0 12px ${item.color}99;">
          ${item.badge}
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

// Controller component to handle user panning, zoom events, and camera follow
function MapController({
  playerPos,
  isFollowUser,
  onUserPan,
}) {
  const map = useMap();
  const isPannedByUserRef = useRef(false);

  useMapEvents({
    dragstart: () => {
      isPannedByUserRef.current = true;
      onUserPan();
    },
    movestart: (e) => {
      // If user drags or pinches
      if (e.originalEvent) {
        isPannedByUserRef.current = true;
        onUserPan();
      }
    },
  });

  // Center on player when follow mode is active or user clicks "Center on me"
  useEffect(() => {
    if (!playerPos) return;

    if (isFollowUser) {
      isPannedByUserRef.current = false;
      map.setView(playerPos, map.getZoom() < 16 ? 17 : map.getZoom(), {
        animate: true,
        duration: 0.6,
      });
    }
  }, [playerPos, isFollowUser, map]);

  return null;
}

const outlineOptions = {
  color: LINE_DARK,
  weight: OUTLINE_WIDTH,
  opacity: 0.85,
  lineCap: 'round',
  lineJoin: 'round',
  interactive: false,
};

const lineOptions = (color) => ({
  color,
  weight: LINE_WIDTH,
  opacity: 0.95,
  lineCap: 'round',
  lineJoin: 'round',
  interactive: false,
});

export default function MapLayers({
  initialCenter = [37.7749, -122.4194],
  playerPos,
  path = [],
  cells = [],
  collectibles = [],
  isFollowUser = true,
  onUserPan,
}) {
  const playerIcon = useMemo(() => createPlayerIcon(), []);

  // Claimed territory is drawn as connected route lines, grouped by current owner.
  // Cells still hold all area, stats, and leaderboard math in the background.
  const routeGroups = useMemo(() => {
    const cellsById = new Map(cells.map((cell) => [cell.id, cell]));
    return buildRouteLines(cellsById);
  }, [cells]);

  return (
    <div className="relative w-full h-full select-none">
      <MapContainer
        center={initialCenter}
        zoom={17}
        minZoom={13}
        maxZoom={19}
        zoomControl={false}
        attributionControl={true}
        className="w-full h-full"
        style={{ background: '#0B0F14' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          maxZoom={19}
        />

        <MapController
          playerPos={playerPos}
          isFollowUser={isFollowUser}
          onUserPan={onUserPan}
        />

        {/* Live GPS path: thick line in player color with a dark outline */}
        {path.length > 1 && (
          <>
            <Polyline positions={path} pathOptions={outlineOptions} />
            <Polyline positions={path} pathOptions={lineOptions(PLAYER_COLOR)} />
          </>
        )}

        {/* Claimed routes as connected lines, colored by each cell's current owner */}
        {routeGroups.map((group) => (
          <React.Fragment key={group.key}>
            {group.chains.map((chain, idx) => (
              <React.Fragment key={`${group.key}-chain-${idx}`}>
                <Polyline positions={chain} pathOptions={outlineOptions} />
                <Polyline positions={chain} pathOptions={lineOptions(group.color)} />
              </React.Fragment>
            ))}
            {group.dots.map((pos, idx) => (
              <CircleMarker
                key={`${group.key}-dot-${idx}`}
                center={pos}
                radius={4.5}
                pathOptions={{
                  color: LINE_DARK,
                  weight: 2.5,
                  fillColor: group.color,
                  fillOpacity: 1,
                  interactive: false,
                }}
              />
            ))}
          </React.Fragment>
        ))}

        {/* Collectible map drops / power-ups */}
        {collectibles.map((item) => (
          <Marker
            key={item.id}
            position={[item.lat, item.lng]}
            icon={createCollectibleIcon(item)}
            zIndexOffset={500}
          />
        ))}

        {/* Player marker with pulse ring */}
        {playerPos && (
          <Marker position={playerPos} icon={playerIcon} zIndexOffset={1000} />
        )}
      </MapContainer>
    </div>
  );
}
