// Local persistence module for ClaimLoops territory & run history

import { MODE_CONFIG } from './modes';

// Saved territory is now drawn as route lines from cell IDs.
// Old grid-square saves (v1) are cleared on load instead of migrated. Fine for a demo.
const CELLS_STORAGE_KEY = 'claimloops_cells_v2';
const LEGACY_CELLS_STORAGE_KEY = 'claimloops_cells_v1';
const HISTORY_STORAGE_KEY = 'claimloops_history_v1';
const MODE_STORAGE_KEY = 'claimloops_mode_v1';
const CELL_ID_PATTERN = /^-?\d+:-?\d+$/;

/**
 * Load the last mode picked by the player (defaults to Free Run)
 */
export function loadLastMode() {
  if (typeof window === 'undefined') return 'free';
  try {
    const mode = localStorage.getItem(MODE_STORAGE_KEY);
    if (mode && MODE_CONFIG[mode]) return mode;
  } catch (err) {
    console.warn('Failed to load last mode:', err);
  }
  return 'free';
}

/**
 * Remember the last mode picked by the player
 */
export function saveLastMode(mode) {
  if (typeof window === 'undefined' || !MODE_CONFIG[mode]) return;
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch (err) {
    console.warn('Failed to save last mode:', err);
  }
}

/**
 * Load saved cells from localStorage
 */
export function loadSavedCells() {
  if (typeof window === 'undefined') return null;
  try {
    if (localStorage.getItem(LEGACY_CELLS_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_CELLS_STORAGE_KEY);
      console.info('ClaimLoops: cleared old grid-square cells (v1). Routes are now drawn as lines.');
    }
    const raw = localStorage.getItem(CELLS_STORAGE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    if (Array.isArray(list)) {
      // Keep only cells that can be drawn as route lines (valid id + owner).
      const drawable = list.filter(
        (c) => c && CELL_ID_PATTERN.test(c.id) && (c.owner === 'player' || c.owner === 'rival')
      );
      if (drawable.length === 0) return null;
      return new Map(drawable.map((c) => [c.id, c]));
    }
  } catch (err) {
    console.warn('Failed to load saved cells:', err);
  }
  return null;
}

/**
 * Persist cells map to localStorage
 */
let saveCellsTimeout = null;

export function saveCells(cellsMap) {
  if (typeof window === 'undefined' || !cellsMap) return;
  if (saveCellsTimeout) {
    clearTimeout(saveCellsTimeout);
    saveCellsTimeout = null;
  }
  try {
    const list = Array.from(cellsMap.values());
    localStorage.setItem(CELLS_STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Failed to persist cells:', err);
  }
}

/**
 * Debounced save to prevent blocking the UI thread on high-frequency GPS ticks
 */
export function saveCellsDebounced(cellsMap, delayMs = 1000) {
  if (typeof window === 'undefined' || !cellsMap) return;
  if (saveCellsTimeout) clearTimeout(saveCellsTimeout);
  saveCellsTimeout = setTimeout(() => {
    saveCells(cellsMap);
  }, delayMs);
}

/**
 * Clear all cells from storage (reset turf)
 */
export function clearSavedCells() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(CELLS_STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear cells:', err);
  }
}

/**
 * Load all recorded run summaries
 */
export function loadRunHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to load run history:', err);
    return [];
  }
}

/**
 * Save a new completed run to history
 */
export function saveRunToHistory(runData) {
  if (typeof window === 'undefined' || !runData) return [];
  try {
    const existing = loadRunHistory();
    const newEntry = {
      id: 'run_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      date: new Date().toISOString(),
      duration: runData.duration || 0,
      distance: runData.distance || 0,
      cellsClaimed: runData.cellsClaimed || 0,
      cellsStolen: runData.cellsStolen || 0,
      claimedCellIds: runData.claimedCellIds || [],
      path: runData.path || [],
      mode: runData.mode || 'free',
      modeLabel: runData.modeLabel || 'Free Run',
      score: runData.score ?? null,
      scoreLabel: runData.scoreLabel || null,
    };
    const updated = [newEntry, ...existing];
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to save run to history:', err);
    return [];
  }
}

/**
 * Delete a specific run from history
 */
export function deleteRunFromHistory(runId) {
  if (typeof window === 'undefined') return [];
  try {
    const existing = loadRunHistory();
    const updated = existing.filter((r) => r.id !== runId);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to delete run:', err);
    return [];
  }
}

/**
 * Calculate career cumulative stats from run history & cells
 */
export function calculateCareerStats(history = [], currentCellsMap = null) {
  let totalDistance = 0;
  let totalDuration = 0;
  let totalCellsStolen = 0;
  let longestRunMeters = 0;

  history.forEach((run) => {
    totalDistance += run.distance || 0;
    totalDuration += run.duration || 0;
    totalCellsStolen += run.cellsStolen || 0;
    if ((run.distance || 0) > longestRunMeters) {
      longestRunMeters = run.distance;
    }
  });

  let currentOwnedCount = 0;
  if (currentCellsMap) {
    currentCellsMap.forEach((c) => {
      if (c.owner === 'player') currentOwnedCount++;
    });
  }

  return {
    totalRuns: history.length,
    totalDistanceMeters: totalDistance,
    totalDurationSeconds: totalDuration,
    totalCellsStolen,
    longestRunMeters,
    currentOwnedCells: currentOwnedCount,
  };
}

