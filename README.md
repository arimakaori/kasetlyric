# KasetLyric

Ubah lirik Jepang berformat `.lrc` menjadi **romaji** berbasis **UniDic**. Semua
pemrosesan berjalan di browser — tidak ada server, tidak ada akun, tidak ada
basis data lirik.

> Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi dengan
> pihak mana pun, termasuk aplikasi Kaset. KasetLyric adalah proyek mandiri.

## Status

**Tahap 1 — kerangka.** Yang sudah ada: token desain, tata letak tiga panel,
komponen dasar, opsi gaya, perakit keluaran LRC, dan unit test untuk modul
tersebut. Mesin romanisasi UniDic, pengunduh kamus, pencarian LRCLIB, dan
pengunduh `.lrc`/`.zip` dipasang pada tahap berikutnya.

## Kebutuhan

- Node.js 20.19+ atau 22.12+ (diuji pada Node 22.17)
- npm 10+

## Menjalankan di Windows / PowerShell

```powershell
cd D:\KasetLyric
npm install
npm run dev
```

Buka alamat yang dicetak Vite (biasanya `http://localhost:5173`).

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Server pengembangan dengan hot reload |
| `npm run build` | Typecheck lalu build produksi ke `dist/` |
| `npm run preview` | Sajikan hasil build seperti produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Unit test (Vitest) |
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
disimpan di repo**. Berkas akan diunduh saat build oleh skrip ber-pin SHA-256
ke `public/kamus/` (folder ini masuk `.gitignore`). Di sisi pengguna, unduhan
pertama selalu lewat konfirmasi eksplisit, lalu disimpan di perangkat.

## Privasi & hak cipta

- Lirik hanya diproses di memori tab. Tidak diunggah, tidak disimpan, tidak
  diindeks.
- Repo ini tidak memuat koleksi lirik berhak cipta. Golden set pengujian
  memakai kalimat sintetis atau kutipan domain publik.
- Kamus UniDic dipakai di bawah lisensi BSD-3-Clause. Lihat `NOTICE`.

## Lisensi

Kode KasetLyric: MIT — lihat `LICENSE`.
