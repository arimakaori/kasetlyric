# Data romanisasi Mandarin — `pinyin.json`

Berkas ini berisi bacaan Hanyu Pinyin yang dipakai mesin
`src/lib/romaji/mandarin.ts`. Ia **data**, bukan kode: lisensinya berbeda dari
kode KasetLyric.

- `pinyin.json` — 3.287.892 byte mentah, 1.272.833 byte gzip, 940.511 byte
  brotli. Dibangun dari dua sumber di bawah, lalu di-commit. Build produksi
  **tidak** mengunduh apa pun.
- `LICENSE` — teks lisensi data ini (CC BY-SA 4.0) dan lisensi Unihan.
- `README.md` — berkas ini.

## Sumber

| Sumber | Versi / tanggal | Berkas | SHA-256 |
| --- | --- | --- | --- |
| CC-CEDICT (MDGB) | `2026-12-15T05:09:30Z`, 125.591 entri | `cedict_1_0_ts_utf-8_mdbg.txt.gz` | `820C3572AF885355920C52600A320750A3D5CD90C4C4E786EC8EB5C38AD8FE6F` |
| Unihan (Unicode) | Unicode 18.0.0, 2026-07-31 | `Unihan.zip` (`Unihan_Readings.txt`, `Unihan_Variants.txt`) | `4C93EA9C1F636451729A840978F1667A53886AF37BA854FDCCE109721C63D43E` |

URL yang di-pin ada di `scripts/siapkan-data-mandarin.mjs`:

- `https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz`
- `https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip`

Hash dicocokkan setiap kali skrip dijalankan. Bila sumber berubah, skrip
**berhenti**, bukan diam-diam memakai data baru: bacaan bisa berubah dan golden
set harus diperiksa ulang lebih dulu.

## Cara membangun

```powershell
node scripts/siapkan-data-mandarin.mjs            # bangun ulang dari cache
node scripts/siapkan-data-mandarin.mjs --unduh    # paksa unduh ulang
node scripts/siapkan-data-mandarin.mjs --periksa  # cek provenans keluaran
```

Skrip ini **tidak** dipanggil `npm run build`, `predev`, atau
`.github/workflows/pages.yml`. Tidak ada langkah jaringan di build produksi.
Kebijakan regenerasi ada di `docs/LIMITATIONS.md`.

## Isi dan modifikasi

Berkas keluaran adalah basis data turunan, bukan salinan kamus. Tidak ada glosa
(definisi) yang disalin; yang disimpan hanya bacaan per aksara dan per kata
dalam bentuk suku kata bernomor nada yang diintern.

Yang dikerjakan skrip:

1. **Bacaan aksara** dari `kMandarin` Unihan, ditambah bacaan dari entri
   CC-CEDICT.
2. **Peta tradisional → sederhana** dari `kSimplifiedVariant` dan kebalikan
   `kTraditionalVariant` Unihan, bukan dari pasangan di CC-CEDICT (CC-CEDICT
   memuat padanan varian langka seperti 么 → 幺 yang merusak kata umum).
3. **Pemilihan satu bacaan per kata** bila CC-CEDICT punya beberapa entri:
   entri berglosa `variant of`/`surname`/`abbr.`/`see ...` dan entri berpinyin
   huruf kapital (nama diri) dibuang selama masih ada alternatif; sisanya entri
   pertama di berkas.
4. **Penyaring tambahan** yang berasal dari pengukuran lirik: entri `(slang)`
   yang dimulai pronomina (我去, 我靠) tidak dipakai sebagai kata, dan nama diri
   yang berakhir partikel gramatikal (美的 "Midea") tidak dipakai sebagai kata.
5. **Daftar pengecualian** (`kecuali`) untuk bacaan tradisional yang berbeda
   dari bentuk sederhananya, dan daftar `verba` (aksara yang glosanya dimulai
   "to ...") untuk memutuskan 过 aspektual.
6. **Override kecil** yang terdokumentasi: 多少, 或多或少, 结果.

Aturan pemilihan bacaan, daftar penyaring, dan buktinya dijelaskan di
`docs/SUMBER-GOLDEN-MANDARIN.md` §3–§9. Angka akurasi di
`docs/AKURASI-MANDARIN.md`.

## Lisensi

- Data turunan CC-CEDICT: **Creative Commons Attribution-ShareAlike 4.0
  International** (CC BY-SA 4.0). Berkas `pinyin.json` disebarkan di bawah
  lisensi yang sama; lihat `LICENSE` dan `NOTICE` di akar repo.
- Data turunan Unihan: **Unicode License V3**, copyright © 1991-2026 Unicode,
  Inc.
- Kode KasetLyric (termasuk `src/lib/romaji/mandarin.ts` dan skrip pembangun)
  tetap **MIT**. MIT hanya berlaku untuk kode, bukan untuk `pinyin.json`.

Kewajiban share-alike: siapa pun yang menyebarkan `pinyin.json` atau versi
modifikasinya harus menyebarkannya di bawah CC BY-SA 4.0 (atau lisensi yang
kompatibel) dan mencantumkan atribusi ke CC-CEDICT/MDBG serta Unicode.
