// Pemetaan foto lokasi hasil dokumentasi (Kemendikdasmen & Wikimedia Commons) + tautan Google Maps.
const FOTO_SEKOLAH = [
  [/sman\s*1\b|sma\s*negeri\s*1\b/i, '/img/lokasi/sman1.jpg', 'SMA Negeri 1 Pekanbaru'],
  [/sman\s*3\b|sma\s*negeri\s*3\b/i, '/img/lokasi/sman3.jpg', 'SMA Negeri 3 Pekanbaru'],
  [/smkn\s*5\b|smk\s*negeri\s*5\b/i, '/img/lokasi/smkn5.jpg', 'SMK Negeri 5 Pekanbaru'],
  [/smpn?\s*1\b|smp\s*negeri\s*1\b/i, '/img/lokasi/smpn1.jpg', 'SMP Negeri 1 Pekanbaru'],
  [/smpn?\s*4\b|smp\s*negeri\s*4\b/i, '/img/lokasi/smpn4.jpg', 'SMP Negeri 4 Pekanbaru'],
  [/smpn?\s*5\b|smp\s*negeri\s*5\b/i, '/img/lokasi/smpn5.jpg', 'SMP Negeri 5 Pekanbaru'],
  [/smpn?\s*6\b|smp\s*negeri\s*6\b/i, '/img/lokasi/smpn6.jpg', 'SMP Negeri 6 Pekanbaru'],
  [/smpn?\s*10\b|smp\s*negeri\s*10\b/i, '/img/lokasi/smpn10.jpg', 'SMP Negeri 10 Pekanbaru'],
  [/smpn?\s*14\b|smp\s*negeri\s*14\b/i, '/img/lokasi/smpn14.jpg', 'SMP Negeri 14 Pekanbaru'],
  [/sdn?\s*51\b|sd\s*negeri\s*51\b/i, '/img/lokasi/sdn51.jpg', 'SD Negeri 51 Pekanbaru'],
  [/sdn?\s*149\b|sd\s*negeri\s*149\b/i, '/img/lokasi/sdn149.jpg', 'SD Negeri 149 Pekanbaru'],
  [/al[\s-]*ittihad/i, '/img/lokasi/smpalittihad.jpg', 'Kompleks Pendidikan Al-Ittihad Pekanbaru'],
];

export const GALERI_LOKASI = [
  { src: '/img/lokasi/halte_tmp.jpg', judul: 'Bus & Halte Trans Metro Pekanbaru', ket: 'Angkutan umum koridor utama yang melayani pelajar di Kota Pekanbaru.' },
  { src: '/img/lokasi/sman1.jpg', judul: 'SMA Negeri 1 Pekanbaru', ket: 'Kawasan pusat kota (Kec. Lima Puluh), lokasi survei Ruang Belajar Hijau.' },
  { src: '/img/lokasi/smpn6.jpg', judul: 'SMP Negeri 6 Pekanbaru', ket: 'Kawasan Rumbai, lokasi survei kantin, laboratorium, main hall, lapangan, dan UKS.' },
  { src: '/img/lokasi/smpn5.jpg', judul: 'SMP Negeri 5 Pekanbaru', ket: 'Kawasan pusat kota, lokasi survei perpustakaan, pojok literasi, lapangan, dan UKS.' },
  { src: '/img/lokasi/smkn5.jpg', judul: 'SMK Negeri 5 Pekanbaru', ket: 'Kawasan Rumbai (Jl. Yos Sudarso), dekat Halte Stadion dan TechnoPark SMKN 5.' },
  { src: '/img/lokasi/smpn14.jpg', judul: 'SMP Negeri 14 Pekanbaru', ket: 'Jl. Hang Tuah, terhubung langsung dengan Halte SMPN 14.' },
  { src: '/img/lokasi/sdn51.jpg', judul: 'SD Negeri 51 Pekanbaru', ket: 'Sekolah dasar di kawasan pusat kota dengan area batas hasil survei.' },
  { src: '/img/lokasi/smpn10.jpg', judul: 'SMP Negeri 10 Pekanbaru', ket: 'Lokasi survei Rumah Baca SMP 10 dengan kecocokan batas area tertinggi.' },
];

export function fotoLokasi(nama, tipe, kategori) {
  const n = String(nama || '');
  for (const [rx, src, alt] of FOTO_SEKOLAH) {
    if (rx.test(n)) return { src, alt };
  }
  if (tipe === 'halte' || kategori === 'halte') {
    return { src: '/img/lokasi/halte_tmp.jpg', alt: 'Bus dan Halte Trans Metro Pekanbaru' };
  }
  return null;
}

export function gmapUrl(lon, lat) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lon.toFixed(6)}`;
}
