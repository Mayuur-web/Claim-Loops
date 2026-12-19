'use client';

import React, { useEffect, useMemo, useRef, useCallback } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Pane,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { haversineDistance } from '@/lib/grid';

const LINE_DARK = '#0B0F14';
const LINE_WIDTH = 6;
const OUTLINE_WIDTH = LINE_WIDTH + 4;
const PLAYER_COLOR = '#B6FF3B';
const ROUTE_PANE = 'routePane';
const ROUTE_PANE_Z = 450;
const PATH_JUMP_METERS = 200;

// Split the traced path at big gaps so a GPS jump is never drawn as a line.
function splitPath(path) {
  if (!Array.isArray(path) || path.length === 0) return [];
  const segments = [];
  let current = [path[0]];

  for (let i = 1; i < path.length; i += 1) {
    const prev = path[i - 1];
    const next = path[i];
    const step = haversineDistance(prev[0], prev[1], next[0], next[1]);
    if (step > PATH_JUMP_METERS) {
      segments.push(current);
      current = [next];
    } else {
      current.push(next);
    }
  }

  segments.push(current);
  return segments.filter((segment) => segment.length > 1);
}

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

const OUTLINE_OPTIONS = {
  color: LINE_DARK,
  weight: OUTLINE_WIDTH,
  opacity: 0.85,
  lineCap: 'round',
  lineJoin: 'round',
  interactive: false,
  pane: ROUTE_PANE,
};

const LINE_OPTIONS = {
  weight: LINE_WIDTH,
  opacity: 0.95,
  lineCap: 'round',
  lineJoin: 'round',
  interactive: false,
  pane: ROUTE_PANE,
};

// Route line with a slight dark outline so it reads on the map.
function RouteLine({ positions, color }) {
  return (
    <>
      <Polyline positions={positions} pathOptions={OUTLINE_OPTIONS} />
      <Polyline positions={positions} pathOptions={{ ...LINE_OPTIONS, color }} />
    </>
  );
}

export default function MapLayers({
  initialCenter = [37.7749, -122.4194],
  playerPos,
  path = [],
  collectibles = [],
  isFollowUser = true,
  onUserPan,
}) {
  const playerIcon = useMemo(() => createPlayerIcon(), []);
  const pathSegments = useMemo(() => splitPath(path), [path]);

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

        {/* Only the traced GPS path is drawn as a line. It sits in its own
            pane so nothing covers it, and stays after the run ends. */}
        <Pane name={ROUTE_PANE} style={{ zIndex: ROUTE_PANE_Z }}>
          {pathSegments.map((segment, index) => (
            <RouteLine
              key={`segment-${index}`}
              positions={segment}
              color={PLAYER_COLOR}
            />
          ))}
        </Pane>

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
