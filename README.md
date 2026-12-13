# KasetLyric

Ubah lirik Jepang berformat `.lrc` menjadi **romaji** berbasis **UniDic**. Semua
pemrosesan berjalan di browser — tidak ada server, tidak ada akun, tidak ada
basis data lirik.

> Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi dengan
> pihak mana pun, termasuk aplikasi Kaset. KasetLyric adalah proyek mandiri.

## Status

**Tahap 5 — terpasang.** Situs berjalan di
<https://arimakaori.github.io/kasetlyric/>. Yang sudah jalan: cari lagu lewat
LRCLIB, unggah/tempel `.lrc`, parser LRC, unduhan kamus UniDic dengan konfirmasi
dan progres, romanisasi di Web Worker, pratinjau yang bisa disunting per baris,
unduh `.lrc` tiga mode, dan batch `.zip` untuk banyak berkas sekaligus.

Deploy otomatis dari `main` lewat GitHub Actions (`.github/workflows/pages.yml`):
lint, test, build dengan `VITE_BASE=/kasetlyric/`, lalu unggah artefak. Kamus
44 MB diunduh dan diverifikasi SHA-256 saat build, tidak pernah masuk repo.

## Antarmuka

- **Bahasa**: English dan Indonesia. Pilihan disimpan di
  `localStorage` (`kasetlyric:bahasa`); tanpa pilihan tersimpan,
  `navigator.languages` dipakai — tag `id*` jadi Indonesia, selain itu English.
  Semua teks berasal dari `src/lib/i18n/`, tidak ada string UI di komponen.
- **Tema**: `SISTEM | GELAP | TERANG`, bawaan mengikuti sistem, disimpan di
  `kasetlyric:tema`. Palet dan skala huruf mengikuti `theme.rs` aplikasi Kaset;
  kuning tidak pernah dipakai sebagai warna teks di tema terang.
- **Grid latar** bisa dimatikan dari header (`kasetlyric:grid`).
- **Nama unduhan**: `Judul - Artis.lrc`, judul dan artis diromankan lebih dulu.
  Bila romanisasi nama gagal, teks asli yang sudah dibersihkan dipakai.

## Arsitektur singkat

- **Worker** (`src/worker/romanisasi.worker.ts`) memegang WASM dan tokenizer.
  UI tidak pernah menyentuh analyzer secara langsung.
- **Kamus** diunduh sekali, diekstrak, lalu disimpan di OPFS lewat
  `lindera-wasm/opfs`. Kunjungan berikutnya tidak mengunduh lagi.
- **Lirik** hanya ada di memori tab. Tidak ada backend, tidak ada penyimpanan
  lirik di mana pun.

## Kebutuhan

- Node.js 20.19+ atau 22.12+ (diuji pada Node 22.17)
- npm 10+

## Menjalankan di Windows / PowerShell

```powershell
cd D:\KasetLyric
npm install
npm run dev
```

`npm run dev` otomatis menjalankan `scripts/siapkan-kamus.mjs` lebih dulu
(hook `predev`), jadi kamus 44 MB diunduh sekali di awal. Bila sudah ada,
langkah ini hanya memverifikasi SHA-256 dan selesai dalam hitungan detik.

Buka alamat yang dicetak Vite (biasanya `http://localhost:5173`).

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Server pengembangan dengan hot reload |
| `npm run build` | Typecheck lalu build produksi ke `dist/` |
| `npm run preview` | Sajikan hasil build seperti produksi |
| `npm run kamus` | Unduh + verifikasi + ekstrak kamus UniDic |
| `npm run evaluasi` | Ukur akurasi golden set, tulis `docs/AKURASI.md` |
| `npm run uji:browser` | Uji asap di Chrome headless: tempel LRC, unduh kamus, romanisasi |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Unit test + evaluasi golden set (Vitest) |
| `npm run format` | Cek format Prettier |
| `npm run format:write` | Rapikan format otomatis |

Pratinjau produksi lokal:

```powershell
npm run build
npm run preview
```

## Base path

`base` Vite diatur lewat variabel lingkungan, supaya situs bisa dipindah ke
sub-path tanpa mengubah kode:

```powershell
$env:VITE_BASE = "/KasetLyric/"
npm run build
```

## Kamus UniDic

Kamus UniDic berukuran **44 MB** (190 MB setelah diekstrak) dan **tidak
disimpan di repo**. `scripts/siapkan-kamus.mjs` mengunduh berkas ber-pin
SHA-256, menyimpannya ke `public/kamus/` agar disajikan same-origin, lalu
mengekstraknya ke `.kamus/unidic/` untuk dipakai evaluasi di Node. Kedua folder
masuk `.gitignore`.

Di sisi pengguna, unduhan pertama selalu lewat konfirmasi eksplisit
("Unduh kamus 44 MB?"), lalu disimpan di perangkat.

## Akurasi

Ringkasan terbaru ada di [`docs/AKURASI.md`](docs/AKURASI.md), batasan yang
diketahui di [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md).

Angka dipisah tiga: set pengembangan (dipakai menyetel aturan), set terpisah
(ditulis tanpa melihat keluaran mesin, dipakai ambang CI), dan set tahan
(ditulis setelah aturan selesai, tidak pernah dipakai menyetel). Tidak ada klaim
100%; yang ada angka terukur beserta cara mengukurnya.

## Privasi & hak cipta

- Lirik hanya diproses di memori tab. Tidak diunggah, tidak disimpan, tidak
  diindeks.
- Pencarian lagu memakai LRCLIB dan mengirim kata kunci saja. Tidak ada akun,
  tidak ada token.
- Repo ini tidak memuat koleksi lirik berhak cipta. Golden set pengujian
  memakai kalimat sintetis atau kutipan domain publik.
- Kamus UniDic dipakai di bawah lisensi BSD-3-Clause. Lihat `NOTICE`.

## Lisensi

Kode KasetLyric: MIT — lihat `LICENSE`.
