// Earth radius and cell dimension constants
const EARTH_RADIUS_METERS = 6371000;
export const CELL_SIZE_METERS = 44; // ~44 meter cells

// Approximate latitude degrees per meter: 1 deg lat = (pi * R) / 180 meters
export const DELTA_LAT = CELL_SIZE_METERS / ((Math.PI * EARTH_RADIUS_METERS) / 180);

/**
 * Returns longitude step in degrees for a given latitude to keep cells square (~44m)
 */
export function getDeltaLng(lat) {
  const rad = (lat * Math.PI) / 180;
  const cosLat = Math.max(0.01, Math.cos(rad));
  return DELTA_LAT / cosLat;
}

/**
 * Converts a (lat, lng) coordinate to a global deterministic cell ID "row:col"
 */
export function latLngToCellId(lat, lng) {
  const row = Math.floor(lat / DELTA_LAT);
  const centerLat = (row + 0.5) * DELTA_LAT;
  const dLng = getDeltaLng(centerLat);
  const col = Math.floor(lng / dLng);
  return `${row}:${col}`;
}

/**
 * Given a cell ID "row:col", returns the Leaflet LatLngBounds [[south, west], [north, east]]
 */
export function cellIdToBounds(cellId) {
  const [rowStr, colStr] = cellId.split(':');
  const row = parseInt(rowStr, 10);
  const col = parseInt(colStr, 10);

  const south = row * DELTA_LAT;
  const north = (row + 1) * DELTA_LAT;
  const centerLat = (row + 0.5) * DELTA_LAT;
  const dLng = getDeltaLng(centerLat);
  const west = col * dLng;
  const east = (col + 1) * dLng;

  return [
    [south, west],
    [north, east],
  ];
}

/**
 * Given a cell ID "row:col", returns the center [lat, lng]
 */
export function cellIdToCenter(cellId) {
  const [rowStr, colStr] = cellId.split(':');
  const row = parseInt(rowStr, 10);
  const col = parseInt(colStr, 10);

  const centerLat = (row + 0.5) * DELTA_LAT;
  const dLng = getDeltaLng(centerLat);
  const centerLng = (col + 0.5) * dLng;

  return [centerLat, centerLng];
}

const CELL_ID_PATTERN = /^-?\d+:-?\d+$/;

function parseCellId(id) {
  const [row, col] = id.split(':').map(Number);
  return { row, col };
}

function neighborIds(id, idSet) {
  const { row, col } = parseCellId(id);
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nid = `${row + dr}:${col + dc}`;
      if (idSet.has(nid)) out.push(nid);
    }
  }
  return out;
}

function centerDistance(a, b) {
  const dLat = a[0] - b[0];
  const dLng = (a[1] - b[1]) * Math.cos(((a[0] + b[0]) / 2) * (Math.PI / 180));
  return dLat * dLat + dLng * dLng;
}

/**
 * Turns cell IDs into connected route lines (polylines of cell centers).
 * Touching cells (8-way) form one component. Each component is chained by
 * nearest neighbor from an endpoint. Single cells are returned as dots.
 */
export function cellIdsToChains(cellIds = []) {
  const ids = [...new Set(cellIds)].filter((id) => CELL_ID_PATTERN.test(id)).sort();
  const idSet = new Set(ids);
  const visited = new Set();
  const chains = [];
  const dots = [];

  ids.forEach((startId) => {
    if (visited.has(startId)) return;

    // Collect the connected component.
    const component = [];
    const queue = [startId];
    visited.add(startId);
    while (queue.length > 0) {
      const cur = queue.shift();
      component.push(cur);
      neighborIds(cur, idSet).forEach((nid) => {
        if (!visited.has(nid)) {
          visited.add(nid);
          queue.push(nid);
        }
      });
    }

    if (component.length === 1) {
      dots.push(cellIdToCenter(component[0]));
      return;
    }

    // Start at an endpoint (the cell with the fewest touching neighbors).
    let start = component[0];
    let bestDegree = Infinity;
    component.forEach((id) => {
      const degree = neighborIds(id, idSet).length;
      if (degree < bestDegree) {
        bestDegree = degree;
        start = id;
      }
    });

    const remaining = new Set(component);
    remaining.delete(start);
    const chain = [cellIdToCenter(start)];
    let current = start;
    while (remaining.size > 0) {
      const currentCenter = cellIdToCenter(current);
      let bestId = null;
      let bestDist = Infinity;
      remaining.forEach((id) => {
        const d = centerDistance(currentCenter, cellIdToCenter(id));
        if (d < bestDist) {
          bestDist = d;
          bestId = id;
        }
      });
      remaining.delete(bestId);
      chain.push(cellIdToCenter(bestId));
      current = bestId;
    }
    chains.push(chain);
  });

  return { chains, dots };
}

/**
 * Builds map route lines from the live cells array, grouped by current owner.
 * Each owner's cells become route lines in that owner's color. When a rival
 * takes a cell, that cell moves to the rival's group and color.
 */
export function buildRouteLines(cells = []) {
  const idsByOwner = new Map();

  cells.forEach((cell) => {
    if (!cell || !CELL_ID_PATTERN.test(cell.id)) return;
    const isMine = cell.owner === 'player';
    if (!isMine && cell.owner !== 'rival') return;
    const key = isMine ? 'player' : `rival:${cell.rivalId || cell.color || 'rival'}`;
    if (!idsByOwner.has(key)) {
      idsByOwner.set(key, {
        key,
        isMine,
        color: isMine ? '#B6FF3B' : cell.color || '#FF4D8D',
        ids: [],
      });
    }
    idsByOwner.get(key).ids.push(cell.id);
  });

  return Array.from(idsByOwner.values())
    .map(({ ids, ...group }) => ({ ...group, ...cellIdsToChains(ids) }))
    .sort((a, b) => Number(a.isMine) - Number(b.isMine));
}

/**
 * Returns adjacent cell IDs (8-way or 4-way neighbors)
 */
export function getNeighborCellIds(cellId, includeDiagonals = false) {
  const [rowStr, colStr] = cellId.split(':');
  const row = parseInt(rowStr, 10);
  const col = parseInt(colStr, 10);

  const deltas = includeDiagonals
    ? [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1],
      ]
    : [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];

  return deltas.map(([dr, dc]) => `${row + dr}:${col + dc}`);
}

/**
 * Haversine formula in meters between two lat/lng pairs
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = EARTH_RADIUS_METERS;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Formats seconds into hh:mm:ss (or mm:ss if under an hour)
 */
export function formatTime(seconds) {
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  if (h > 0) {
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  return `${pad(m)}:${pad(s)}`;
}

/**
 * Formats distance in km with 2 decimals
 */
export function formatDistance(meters) {
  const km = meters / 1000;
  return km.toFixed(2);
}

/**
 * Calculates average pace: min / km as mm'ss"
 */
export function formatPace(meters, seconds) {
  if (meters < 10 || seconds < 1) return `--'--"`;
  const km = meters / 1000;
  const paceSecondsPerKm = seconds / km;
  if (paceSecondsPerKm > 3600) return `>60'00"`;
  const m = Math.floor(paceSecondsPerKm / 60);
  const s = Math.floor(paceSecondsPerKm % 60);
  return `${m}'${String(s).padStart(2, '0')}"`;
}
