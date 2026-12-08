// Perhitungan rating 1-10 dan perangkingan zona sekolah per kecamatan.
// Dipakai bersama oleh API (/api/analysis?type=zona) dan analisis cadangan (src/lib/local.js).

const r1 = (x) => (x === null || x === undefined ? null : Math.round(Number(x) * 10) / 10);
const r3 = (x) => Math.round(Number(x) * 1000) / 1000;

export const JARAK_MAKS_M = 3000;
export const BOBOT_ZONA = { cakupan: 0.55, jarak: 0.30, halte: 0.15 };

export function kategoriRating(rating) {
  if (rating === null || rating === undefined) return 'Belum ada data';
  if (rating >= 8.0) return 'Sangat Baik';
  if (rating >= 6.0) return 'Baik';
  if (rating >= 4.0) return 'Cukup';
  if (rating >= 2.5) return 'Kurang';
  return 'Prioritas Tinggi';
}

export function hitungZonaRating(items, radius) {
  const scored = items.map((item) => {
    const total = Number(item.total_sekolah) || 0;
    const terlayani = Number(item.terlayani) || 0;
    const halte = Number(item.jumlah_halte) || 0;
    const avg = item.jarak_rata_m === null || item.jarak_rata_m === undefined ? null : r1(item.jarak_rata_m);
    const persen = total ? r1((terlayani / total) * 100) : 0;

    let skor = null;
    let rating = null;
    if (total > 0) {
      const sCakupan = terlayani / total;
      const sJarak = avg === null ? 0 : Math.max(0, 1 - avg / JARAK_MAKS_M);
      const sHalte = Math.min(1, halte / Math.max(1, total * 0.5));
      skor = r3(BOBOT_ZONA.cakupan * sCakupan + BOBOT_ZONA.jarak * sJarak + BOBOT_ZONA.halte * sHalte);
      rating = r1(1 + 9 * skor);
    }

    return {
      ...item,
      total_sekolah: total,
      terlayani,
      belum_terlayani: total - terlayani,
      persen,
      jarak_rata_m: avg,
      jumlah_halte: halte,
      skor,
      rating,
      kategori_rating: kategoriRating(rating),
    };
  });

  scored.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1)
    || b.persen - a.persen
    || (a.jarak_rata_m ?? 1e9) - (b.jarak_rata_m ?? 1e9)
    || a.nama.localeCompare(b.nama, 'id'));

  let rank = 0;
  for (const s of scored) {
    if (s.total_sekolah > 0) {
      rank += 1;
      s.rank = rank;
    } else {
      s.rank = null;
    }
  }

  const bersekolah = scored.filter((s) => s.total_sekolah > 0);
  const rataRating = bersekolah.length
    ? r1(bersekolah.reduce((acc, s) => acc + s.rating, 0) / bersekolah.length)
    : null;

  return {
    radius,
    items: scored,
    ringkasan: {
      total_zona: scored.length,
      zona_bersekolah: bersekolah.length,
      rata_rating: rataRating,
      terbaik: bersekolah.length ? bersekolah[0].nama : null,
      terendah: bersekolah.length ? bersekolah[bersekolah.length - 1].nama : null,
    },
  };
}
