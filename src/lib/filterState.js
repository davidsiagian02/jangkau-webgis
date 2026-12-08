// Penyimpanan bersama state filter & peta agar pilihan di navbar kiri Peta tetap bertahan saat pindah halaman
// dan hasil filternya otomatis sinkron ke halaman Data untuk diunduh.
import { JENJANG, RADIUS } from './config.js';

const STORAGE_KEY = 'jangkau-peta-state-v1';

export const DEFAULT_LAYERS = {
  sekolah: true,
  sekolah_survei: true,
  halte: true,
  fasilitas: true,
  literasi: true,
  area_osm: true,
  area_survei: true,
  rute: true,
  jalur: true,
  jalan: false,
  buffer: true,
  rekomendasi: true,
  kecamatan: true,
  heatmap: false,
};

export function defaultState() {
  return {
    cari: '',
    jenjang: Object.keys(JENJANG),
    sumber: ['survei', 'osm'],
    layers: { ...DEFAULT_LAYERS },
    basemap: null,
    radius: RADIUS.default,
    tab: 'layer',
    view: null,
  };
}

export function loadFilterState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    const allJenjang = Object.keys(JENJANG);
    return {
      cari: typeof parsed.cari === 'string' ? parsed.cari : '',
      jenjang: Array.isArray(parsed.jenjang) ? parsed.jenjang.filter((j) => allJenjang.includes(j)) : base.jenjang,
      sumber: Array.isArray(parsed.sumber) ? parsed.sumber.filter((s) => s === 'survei' || s === 'osm') : base.sumber,
      layers: { ...DEFAULT_LAYERS, ...(parsed.layers && typeof parsed.layers === 'object' ? parsed.layers : {}) },
      basemap: typeof parsed.basemap === 'string' ? parsed.basemap : null,
      radius: Number.isFinite(Number(parsed.radius)) ? Number(parsed.radius) : RADIUS.default,
      tab: parsed.tab === 'analisis' ? 'analisis' : 'layer',
      view: parsed.view && Array.isArray(parsed.view.center) && Number.isFinite(parsed.view.zoom) ? parsed.view : null,
    };
  } catch {
    return base;
  }
}

export function saveFilterState(patch) {
  const cur = loadFilterState();
  const next = {
    ...cur,
    ...patch,
    layers: patch.layers ? { ...cur.layers, ...patch.layers } : cur.layers,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* penyimpanan diblokir: state tetap berjalan di memori halaman saat ini */
  }
  return next;
}

export function resetFilterState() {
  const fresh = defaultState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* abaikan */ }
  return fresh;
}
