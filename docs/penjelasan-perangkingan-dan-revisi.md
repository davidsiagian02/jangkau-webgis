# Penjelasan Sistem Perangkingan Zona Sekolah & Daftar Perubahan WebGIS Jangkau

Dokumen ini berisi dua bagian utama untuk kebutuhan proposal dan dokumentasi revisi:
1. **Penjelasan Sistem Perangkingan Zona Sekolah per Kecamatan (Rating 1–10)**
2. **Ringkasan Lengkap Seluruh Perubahan yang Dilakukan**

---

## 1. Sistem Perangkingan Zona Sekolah per Kecamatan (Rating 1–10)

### 1.1 Konsep Pembagian Zona
Analisis spasial keterjangkauan halte pada WebGIS **Jangkau** dibagi ke dalam **15 zona administratif kecamatan se-Kota Pekanbaru** sesuai pemekaran wilayah terbaru (Binawidya, Bukit Raya, Kulim, Lima Puluh, Marpoyan Damai, Payung Sekaki, Pekanbaru Kota, Rumbai, Rumbai Barat, Rumbai Timur, Sail, Senapelan, Sukajadi, Tenayan Raya, dan Tuah Madani).

Setiap sekolah pada unit analisis (`220` sekolah bernama yang telah dibersihkan dari sekolah tanpa nama) dipetakan ke kecamatan tempatnya berada menggunakan operasi *spatial join* titik-dalam-poligon (`ST_Intersects` di PostGIS dan `booleanPointInPolygon` di Turf.js). Demikian pula seluruh halte (`62` halte survei dan OpenStreetMap) dihitung persebarannya pada masing-masing zona kecamatan.

### 1.2 Parameter Penilaian (Rating 1–10)
Setiap zona kecamatan dinilai dengan sistem **rating skala 1,0 sampai 10,0**, di mana:
- **Rating 10,0** menunjukkan kondisi akses transportasi umum terbaik (persentase sekolah terjangkau tinggi, jarak ke halte dekat, dan ketersediaan halte memadai).
- **Rating 1,0** menunjukkan kondisi keterjangkauan paling rendah sehingga menjadi **prioritas utama** penambahan halte atau rute bus baru.

Rating dihitung dari gabungan tiga indikator spasial berbobot:

1. **Persentase Sekolah Terjangkau ($S_{\text{cakupan}}$) — Bobot 55%**
   Mengukur proporsi sekolah di dalam kecamatan yang berada pada jarak jalan kaki $\le R$ (bawaan $R = 500\text{ m}$, dinamis mengikuti penggeser radius 100–1000 m) dari halte terdekat:
   $$S_{\text{cakupan}} = \frac{\text{jumlah sekolah terjangkau}}{\text{total sekolah di kecamatan}}$$

2. **Kedekatan Rata-rata ke Halte ($S_{\text{jarak}}$) — Bobot 30%**
   Mengukur rata-rata jarak garis lurus ($\bar{d}$, dalam meter) seluruh sekolah di kecamatan ke halte terdekat terhadap batas jarak acuan kota $D_{\text{maks}} = 3000\text{ m}$:
   $$S_{\text{jarak}} = \max\left(0,\; 1 - \frac{\bar{d}}{3000}\right)$$
   Semakin dekat rata-rata jarak sekolah ke halte, semakin tinggi nilainya (mendekati $1$).

3. **Ketersediaan Halte di Zona ($S_{\text{halte}}$) — Bobot 15%**
   Mengukur kecukupan jumlah halte yang berada di dalam wilayah kecamatan terhadap jumlah sekolahnya (titik jenuh $1$ halte per $2$ sekolah):
   $$S_{\text{halte}} = \min\left(1,\; \frac{\text{jumlah halte di kecamatan}}{\max(1,\; 0{,}5 \times \text{total sekolah})}\right)$$

### 1.3 Rumus Skor Gabungan, Rating, dan Kategori
Ketiga indikator dijumlahkan menjadi skor komposit $S \in [0, 1]$, lalu dipetakan secara linear ke rentang **1,0 – 10,0**:

$$S = 0{,}55 \cdot S_{\text{cakupan}} + 0{,}30 \cdot S_{\text{jarak}} + 0{,}15 \cdot S_{\text{halte}}$$

$$\text{Rating} = \text{round}\big(1 + 9 \times S,\; 1\big)$$

Zona tanpa data sekolah (`total_sekolah = 0`, yaitu Kecamatan Rumbai Barat pada dataset saat ini) diberi keterangan **Belum ada data** dan tidak ikut dalam pemeringkatan numerik agar tidak menghasilkan pembagian nol atau skor bias.

Kategori mutu keterjangkauan zona dikelompokkan sebagai berikut:

| Rentang Rating | Kategori | Makna Perencanaan |
|---|---|---|
| `8,0 – 10,0` | **Sangat Baik** | Mayoritas sekolah mudah dijangkau dengan berjalan kaki; fokus pada pemeliharaan halte. |
| `6,0 – 7,9` | **Baik** | Akses cukup merata; penambahan halte cukup dilakukan pada titik-titik tertentu. |
| `4,0 – 5,9` | **Cukup** | Sebagian sekolah masih di luar jangkauan jalan kaki; perlu penguatan koridor pengumpan. |
| `2,5 – 3,9` | **Kurang** | Banyak sekolah jauh dari halte; perlu penambahan titik halte baru. |
| `1,0 – 2,4` | **Prioritas Tinggi** | Hampir seluruh sekolah belum terjangkau; prioritas utama pembangunan halte & perluasan rute. |

### 1.4 Contoh Perhitungan (Kecamatan Pekanbaru Kota, Radius 500 m)
- Total sekolah = `5`, sekolah terjangkau ($\le 500\text{ m}$) = `4`, rata-rata jarak $\bar{d} = 328{,}2\text{ m}$, jumlah halte = `8`.
- $S_{\text{cakupan}} = 4 / 5 = 0{,}800$
- $S_{\text{jarak}} = 1 - (328{,}2 / 3000) = 0{,}891$
- $S_{\text{halte}} = \min(1,\; 8 / \max(1,\; 0{,}5 \times 5)) = \min(1,\; 3{,}2) = 1{,}000$
- $S = 0{,}55(0{,}800) + 0{,}30(0{,}891) + 0{,}15(1{,}000) = 0{,}440 + 0{,}267 + 0{,}150 = 0{,}857$
- $\text{Rating} = 1 + 9 \times 0{,}857 = \mathbf{8{,}7 / 10}$ (**Sangat Baik**, Peringkat #1).

### 1.5 Hasil Pemeringkatan 15 Kecamatan (Radius Bawaan 500 m)

| Peringkat | Kecamatan | Sekolah | Terjangkau | Persentase | Jarak Rata-rata | Halte | Rating (1–10) | Kategori |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | Pekanbaru Kota | 5 | 4 | 80,0% | 328 m | 8 | **8,7** | Sangat Baik |
| 2 | Lima Puluh | 16 | 10 | 62,5% | 684 m | 2 | **6,5** | Baik |
| 3 | Sail | 17 | 8 | 47,1% | 464 m | 2 | **5,9** | Cukup |
| 4 | Rumbai | 25 | 10 | 40,0% | 709 m | 6 | **5,7** | Cukup |
| 5 | Tuah Madani | 11 | 3 | 27,3% | 1,16 km | 8 | **5,4** | Cukup |
| 6 | Bukit Raya | 22 | 7 | 31,8% | 970 m | 6 | **5,1** | Cukup |
| 7 | Marpoyan Damai | 28 | 3 | 10,7% | 1,01 km | 15 | **4,7** | Cukup |
| 8 | Binawidya | 20 | 3 | 15,0% | 1,37 km | 7 | **4,2** | Cukup |
| 9 | Sukajadi | 18 | 1 | 5,6% | 1,21 km | 2 | **3,2** | Kurang |
| 10 | Kulim | 14 | 2 | 14,3% | 1,64 km | 1 | **3,1** | Kurang |
| 11 | Senapelan | 15 | 0 | 0,0% | 1,32 km | 2 | **2,9** | Kurang |
| 12 | Payung Sekaki | 14 | 0 | 0,0% | 1,89 km | 2 | **2,4** | Prioritas Tinggi |
| 13 | Tenayan Raya | 14 | 0 | 0,0% | 3,04 km | 1 | **1,2** | Prioritas Tinggi |
| 14 | Rumbai Timur | 1 | 0 | 0,0% | 3,14 km | 0 | **1,0** | Prioritas Tinggi |
| – | Rumbai Barat | 0 | 0 | – | – | 0 | **–** | Belum ada data |

---

## 2. Daftar Lengkap Perubahan yang Dilakukan

1. **Pembersihan Data Sekolah Tanpa Nama**
   - `scripts/build_data.py`: Membuang 25 poligon sekolah OpenStreetMap yang tidak memiliki nama (`Sekolah tanpa nama`) serta menjaga agar hanya sekolah bernama yang masuk ke unit analisis (`220` sekolah bernama bersih).
   - `db/schema.sql`: Memperbarui view `v_sekolah_analisis` agar otomatis menyaring baris sekolah tanpa nama dan melakukan *spatial join* kecamatan.
   - `public/data/area.geojson`, `public/data/sekolah_analisis.geojson`, `public/data/titik.geojson`, `db/seed.sql`: Dibangun ulang lewat `npm run data:build`.

2. **Pembagian Zona Sekolah per Kecamatan se-Pekanbaru & Rating 1–10**
   - `data/source/kecamatan_pekanbaru.geojson` & `public/data/kecamatan.geojson`: Menambahkan batas administratif 15 kecamatan Kota Pekanbaru dari OpenStreetMap.
   - `db/schema.sql`, `scripts/setup-db.js`, `scripts/siapkan-db.js`: Menambahkan tabel `kecamatan` beserta indeks GiST-nya.
   - `src/lib/zona.js`: Modul perhitungan rating 1–10 dan pemeringkatan zona yang dipakai bersama oleh API dan mode cadangan.
   - `api/_lib/sql.js`, `api/analysis.js`, `src/lib/local.js`, `src/lib/api.js`: Menambahkan layer `kecamatan` dan analisis `type=zona` (PostGIS & Turf.js).
   - `src/lib/map.js`: Menambahkan pewarnaan poligon zona kecamatan berdasarkan rating 1–10 (`zonaStyle` & `zonaColor`).

3. **Penjelasan Fasilitas Pendukung, Fitur, dan Galeri Foto di Beranda**
   - `index.html`, `src/styles/home.css`, `src/pages/home.js`: Menambahkan bagian khusus **Fasilitas pendukung & literasi** (kantin, lab biologi/fisika, lapangan, main hall, masjid, UKS, TechnoPark, serta perpustakaan, pojok literasi, rumah baca, dan ruang belajar hijau), memperbarui daftar **Yang bisa Anda lakukan** agar mencakup pencarian sekolah, filter jenjang, rating zona 1–10, foto lokasi, dan unduh data tersaring, serta menambahkan galeri **Foto lokasi & halte**.

4. **Foto Lokasi & Tautan Google Maps di Popup Peta**
   - `public/img/lokasi/`: Menyimpan foto asli sekolah-sekolah survei (dari Data Kemendikdasmen) dan foto Bus/Halte Trans Metro Pekanbaru (dari Wikimedia Commons).
   - `src/lib/fotos.js` & `src/pages/peta.js`: Menampilkan foto lokasi di popup saat sekolah, halte, atau fasilitas diklik, serta menyertakan tautan langsung **Lihat foto & lokasi di Google Maps** untuk setiap titik/area.

5. **Pemindahan Pencarian Sekolah ke Navbar Kiri Peta & Penyimpanan Filter Antar-Halaman**
   - `src/lib/filterState.js`: Menyimpan state filter (`cari`, `jenjang`, layer toggle, sumber data, basemap, radius, tab aktif, dan posisi/zoom peta) di `localStorage` agar tidak reset saat berpindah halaman.
   - `peta.html`, `src/styles/peta.css`, `src/pages/peta.js`: Memindahkan kotak pencarian sekolah (`[data-peta-cari]`) ke panel kiri Peta tepat di atas filter jenjang sekolah, lengkap dengan daftar lompat cepat hasil pencarian dan tombol pilih/hapus semua jenjang.

6. **Penghapusan Badge "Data Terkini" di Kanan Atas & Pembaruan Legenda Peta**
   - `peta.html`, `src/styles/peta.css`, `src/pages/peta.js`: Menghapus elemen `<span class="badge map-badge" data-sumber-badge>` dari pojok kanan atas peta dan menyesuaikan posisi tombol zoom.
   - `peta.html`: Memperbarui panel **Keterangan** (legenda) agar lengkap memuat simbol sekolah per jenjang, sekolah belum terjangkau, sekolah survei, halte, fasilitas pendukung, perpustakaan & literasi, usulan halte baru, zona jalan kaki, zona kecamatan (rating 1–10), batas sekolah, rute/jalur/jalan, dan kepadatan sekolah.

7. **Sinkronisasi Filter & Unduh Hasil Filter di Halaman Data**
   - `data.html`, `src/styles/data.css`, `src/pages/data.js`: Menghapus input pencarian & dropdown jenjang dari halaman Data dan menggantinya dengan ringkasan **Filter aktif dari Peta** (sinkron otomatis dengan pencarian dan jenjang dari navbar kiri Peta). Menambahkan tombol **Unduh hasil filter (CSV)**, **Unduh hasil filter (berkas peta / GeoJSON)**, serta tabel dan tombol unduh **Peringkat zona sekolah per kecamatan (Rating 1–10)**.

8. **Pembaruan Pengujian**
   - `tests/local.test.js`, `tests/apiclient.test.js`, `tests/api.test.js`, `tests/db.test.js`, `tests/test_build_data.py`, `tests/test_ui.py`: Memperbarui skenario tes untuk fitur zona rating 1–10, pembersihan sekolah tanpa nama, penghapusan badge kanan atas, dan persistensi filter lintas halaman.
