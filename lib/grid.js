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

/**
 * Computes grid line segments as an array of segments [[p1, p2], ...]
 * for drawing as a single Leaflet multi-polyline.
 * Only rendered at zoom >= 15 with a cap on cell count (~8000).
 */
export function getVisibleGridLines(bounds, zoom, maxCells = 8000) {
  if (zoom < 15 || !bounds) return [];

  const south = bounds.getSouth();
  const north = bounds.getNorth();
  const west = bounds.getWest();
  const east = bounds.getEast();

  const minRow = Math.floor(south / DELTA_LAT);
  const maxRow = Math.ceil(north / DELTA_LAT);

  const midLat = (south + north) / 2;
  const dLng = getDeltaLng(midLat);

  const minCol = Math.floor(west / dLng);
  const maxCol = Math.ceil(east / dLng);

  const cellCount = (maxRow - minRow + 1) * (maxCol - minCol + 1);
  if (cellCount > maxCells || cellCount <= 0) {
    return [];
  }

  const lines = [];

  // Horizontal lines across latitude steps
  for (let r = minRow; r <= maxRow; r++) {
    const lat = r * DELTA_LAT;
    lines.push([
      [lat, minCol * dLng],
      [lat, maxCol * dLng],
    ]);
  }

  // Vertical lines across longitude steps
  for (let c = minCol; c <= maxCol; c++) {
    const lng = c * dLng;
    lines.push([
      [minRow * DELTA_LAT, lng],
      [maxRow * DELTA_LAT, lng],
    ]);
  }

  return lines;
}

const CELL_ID_PATTERN = /^-?\d+:-?\d+$/;

function parseCellId(id) {
  const [row, col] = id.split(':').map((v) => parseInt(v, 10));
  return { row, col };
}

function areCellsAdjacent(a, b) {
  const p = parseCellId(a);
  const q = parseCellId(b);
  return Math.abs(p.row - q.row) <= 1 && Math.abs(p.col - q.col) <= 1;
}

function centerDistance(a, b) {
  const dLat = a[0] - b[0];
  const dLng = (a[1] - b[1]) * Math.cos(((a[0] + b[0]) / 2) * (Math.PI / 180));
  return dLat * dLat + dLng * dLng;
}

/**
 * Orders an array of { id, claimedAt } cells into route chains (polylines of
 * cell centers). Cells are placed in claim order; cells claimed at the same
 * time are chained by nearest neighbor. A cell connects to the last cell of a
 * touching chain. If it touches an earlier placed cell, it starts a short
 * connecting chain. Isolated single cells are returned as dots.
 */
function orderCellsIntoChains(entries) {
  const sorted = entries
    .slice()
    .sort((a, b) => (a.claimedAt || 0) - (b.claimedAt || 0) || (a.id < b.id ? -1 : 1));

  // Order cells with the same timestamp by nearest neighbor so they form one line.
  const ordered = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i + 1;
    while (j < sorted.length && (sorted[j].claimedAt || 0) === (sorted[i].claimedAt || 0)) j++;
    const batch = sorted.slice(i, j);
    if (batch.length > 1) {
      const remaining = batch.slice(1);
      let current = batch[0];
      ordered.push(current);
      while (remaining.length > 0) {
        const currentCenter = cellIdToCenter(current.id);
        let bestIdx = 0;
        let bestDist = Infinity;
        remaining.forEach((candidate, idx) => {
          const d = centerDistance(currentCenter, cellIdToCenter(candidate.id));
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        current = remaining.splice(bestIdx, 1)[0];
        ordered.push(current);
      }
    } else {
      ordered.push(batch[0]);
    }
    i = j;
  }

  const chains = [];
  const placed = new Map(); // cell id -> chain index

  ordered.forEach(({ id }) => {
    const center = cellIdToCenter(id);
    let touching = null; // { chainIdx, placedId }
    placed.forEach((chainIdx, placedId) => {
      if (areCellsAdjacent(id, placedId)) touching = { chainIdx, placedId };
    });

    if (touching) {
      const { chainIdx, placedId } = touching;
      const chain = chains[chainIdx];
      if (chain.__lastId === placedId && areCellsAdjacent(id, placedId)) {
        chain.push(center);
        chain.__lastId = id;
        placed.set(id, chainIdx);
      } else {
        // Connect to the touching cell so the line stays continuous.
        const connector = [cellIdToCenter(placedId), center];
        connector.__lastId = id;
        chains.push(connector);
        placed.set(id, chains.length - 1);
      }
    } else {
      const chain = [center];
      chain.__lastId = id;
      chains.push(chain);
      placed.set(id, chains.length - 1);
    }
  });

  const lines = [];
  const dots = [];
  chains.forEach((chain) => {
    if (chain.length > 1) lines.push(chain.map((p) => [p[0], p[1]]));
    else dots.push(chain[0]);
  });
  return { chains: lines, dots };
}

/**
 * Turns a list of cell IDs into connected route line chains (arrays of cell
 * centers) for the run summary and share card. Touching cells are grouped
 * into components, then chained by nearest neighbor. Single cells become dots.
 */
export function cellIdsToChains(cellIds = []) {
  const ids = [...new Set(cellIds)].filter((id) => CELL_ID_PATTERN.test(id)).sort();
  const idSet = new Set(ids);
  const visited = new Set();
  const chains = [];
  const dots = [];

  const neighborsOf = (id) => {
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
  };

  ids.forEach((startId) => {
    if (visited.has(startId)) return;

    // Collect the connected component (8-way touching cells).
    const component = [];
    const queue = [startId];
    visited.add(startId);
    while (queue.length > 0) {
      const cur = queue.shift();
      component.push(cur);
      neighborsOf(cur).forEach((nid) => {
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

    // Start at an endpoint (a cell with the fewest touching neighbors).
    let start = component[0];
    let bestDegree = Infinity;
    component.forEach((id) => {
      const degree = neighborsOf(id).length;
      if (degree < bestDegree) {
        bestDegree = degree;
        start = id;
      }
    });

    // Greedy nearest-neighbor chain through the component.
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
 * Builds map route lines from the live cells map, grouped by current owner.
 * Cells still hold all area, stats, and leaderboard math. On the map each
 * owner's cells become one connected route line in the owner's color, so if
 * a rival takes a cell on your line, that part moves to the rival's line and
 * color.
 *
 * cellsById: Map<string, cell>
 * Returns groups: { key, isMine, color, chains, dots }
 */
export function buildRouteLines(cellsById) {
  const buckets = new Map();

  cellsById.forEach((cell, id) => {
    if (!cell || !CELL_ID_PATTERN.test(id)) return;
    if (cell.owner !== 'player' && cell.owner !== 'rival') return;
    const isMine = cell.owner === 'player';
    const key = isMine ? 'player' : `rival:${cell.rivalId || cell.color || 'rival'}`;
    if (!buckets.has(key)) {
      buckets.set(key, {
        key,
        isMine,
        color: isMine ? '#B6FF3B' : cell.color || '#FF4D8D',
        entries: [],
      });
    }
    buckets.get(key).entries.push({ id, claimedAt: cell.claimedAt || 0 });
  });

  const groups = [];
  buckets.forEach((bucket) => {
    const { chains, dots } = orderCellsIntoChains(bucket.entries);
    if (chains.length === 0 && dots.length === 0) return;
    groups.push({
      key: bucket.key,
      isMine: bucket.isMine,
      color: bucket.color,
      chains,
      dots,
    });
  });

  // Draw rivals first so the player line sits on top.
  return groups.sort((a, b) => Number(a.isMine) - Number(b.isMine));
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
