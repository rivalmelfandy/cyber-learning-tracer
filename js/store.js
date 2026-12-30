/**
 * Manajemen state & localStorage dengan error handling dan Export/Import JSON
 */

import { createInitialState } from './seed.js';
import { getTodayISO } from './utils/date.js';

const STORAGE_KEY = 'cyber_learning_tracer_v1';

let memoryState = null;
let storageAvailable = true;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function validateStateShape(data) {
  if (!data || typeof data !== 'object') return false;
  if (!data.settings || typeof data.settings !== 'object') return false;
  if (!Array.isArray(data.roadmap)) return false;
  if (!Array.isArray(data.dailyLogs)) return false;
  if (!Array.isArray(data.labCtf)) return false;
  if (!Array.isArray(data.notes)) return false;
  if (!Array.isArray(data.portfolio)) return false;
  if (!Array.isArray(data.certificates)) return false;
  if (!data.skillMatrix || !Array.isArray(data.skillMatrix.areas)) return false;
  if (!Array.isArray(data.weeklyReviews)) return false;
  return true;
}

export function isStorageAvailable() {
  return storageAvailable;
}

export function loadState() {
  if (memoryState) return memoryState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryState = createInitialState();
      saveState(memoryState);
      return memoryState;
    }

    const parsed = JSON.parse(raw);
    if (!validateStateShape(parsed)) {
      throw new Error('Struktur data tersimpan tidak valid.');
    }
    memoryState = parsed;
    return memoryState;
  } catch (err) {
    console.warn('Gagal membaca localStorage, memakai state awal:', err);
    storageAvailable = testLocalStorageWritable();
    memoryState = createInitialState();
    return memoryState;
  }
}

function testLocalStorageWritable() {
  try {
    const testKey = '__clt_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function saveState(nextState) {
  memoryState = nextState;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    storageAvailable = true;
    return { ok: true };
  } catch (err) {
    storageAvailable = false;
    const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Penyimpanan browser (localStorage) penuh. Segera Export JSON dan hapus beberapa data lama.'
        : 'Gagal menyimpan ke localStorage browser.',
    };
  }
}

export function getState() {
  return loadState();
}

export function updateState(updater) {
  const current = clone(loadState());
  const updated = updater(current) || current;
  const result = saveState(updated);
  return { state: updated, ...result };
}

export function resetStateToSeed() {
  const fresh = createInitialState();
  const result = saveState(fresh);
  return { state: fresh, ...result };
}

export function exportStateJSON() {
  const data = loadState();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cyber-tracer-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importStateFromJSONText(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    if (!validateStateShape(parsed)) {
      return { ok: false, error: 'Format JSON tidak sesuai dengan struktur backup CyberTracer.' };
    }
    const saveRes = saveState(parsed);
    if (!saveRes.ok) return saveRes;
    return { ok: true, state: parsed };
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' };
  }
}
