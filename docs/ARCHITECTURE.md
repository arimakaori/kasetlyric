# ARCHITECTURE — KasetLyric

> Status: **Tahap 0 selesai, menunggu persetujuan.** Belum ada kode aplikasi,
> belum ada `git init`, belum ada deploy.
>
> Bagian 1–13 sengaja dibiarkan sebagai arsip keputusan perencanaan. Struktur
> rute dan halaman yang berlaku sekarang ada di **§14**, ditambahkan pada
> Tahap 6.
>
> Semua angka di dokumen ini hasil pengukuran atau kutipan dokumentasi resmi
> pada 28 November 2026. Sumber ditulis di tempatnya supaya bisa diperiksa ulang.

## 1. Ringkasan keputusan

| Keputusan | Pilihan | Alasan singkat |
| --- | --- | --- |
| Bentuk aplikasi | Situs statis (Vite + React + TypeScript), tanpa backend | Mengikat dari pemilik proyek; target GitHub Pages |
| Analyzer Jepang | `lindera-wasm@7.0.0` + kamus UniDic | Satu-satunya jalur UniDic yang berjalan di browser tanpa server |
| Versi kamus | `lindera-unidic-7.0.0.zip` (UniDic **2.1.2**, 44,21 MB) | Versi CWJ 3.1.x berukuran 709 MB terkompresi — tidak muat untuk browser/Pages |
| Distribusi kamus | Diunduh saat build oleh skrip ber-pin, disajikan **same-origin**; unduhan pertama di sisi pengguna lewat konfirmasi 44 MB | Release asset GitHub **tidak** mengirim header CORS (dibuktikan, §5.2) |
| Cache kamus | OPFS lewat helper resmi `lindera-wasm/opfs` | Unduh sekali, ekstrak, simpan; ada callback progres |
| Eksekusi analyzer | Web Worker | Tokenisasi 190 MB kamus tidak boleh memblokir UI |
| Konversi kana → romaji | Kode sendiri (tabel Hepburn) | Butuh kendali penuh atas vokal panjang, partikel, dan gaya ejaan |
| Pencarian lirik | LRCLIB v1 `/api/search` + `/api/get/{id}` langsung dari browser | CORS `*` terverifikasi; tanpa backend, tanpa API key |
| Deploy | **Belum.** `base` Vite lewat env, tanpa workflow Pages | Perintah pemilik proyek: dicek lokal dulu |

## 2. Batasan yang mengikat

1. Tanpa backend, tanpa server, tanpa akun, tanpa telemetri.
2. Analyzer UniDic wajib berjalan di browser (WASM) di dalam Web Worker.
3. Tidak ada basis data lirik. Lirik hanya diproses sementara di memori tab.
4. Repo `Greeezzz/Kaset-E` **tidak disentuh** dalam bentuk apa pun. Salinan lokal
   `D:\Kaset-E` hanya dibaca (desain, parser LRC, cara Kaset menampilkan lirik).
5. Deploy, workflow Pages, dan branch `gh-pages` tidak dibuat sampai ada perintah
   eksplisit "siap deploy".

## 3. Referensi desain

Gaya visual mengikuti `DESIGN-ENDFIELD.md` milik Kaset-E (MIT): tema gelap,
aksen kuning, tipografi mono untuk label, seksi bernomor `01 / UNGGAH`, sudut
terpotong (chamfer), kontras tajam. Token lengkap untuk KasetLyric ada di
`docs/DESIGN.md`, bukan disalin mentah dari repo Kaset.

Yang dipelajari dari Kaset (read-only) dan relevan untuk keluaran:

- Parser LRC Kaset menerima `[mm:ss.xx]`, `[mm:ss.xxx]`, dan `[mm:ss]`, membaca
  tag metadata (`[ti:]`, `[ar:]`, `[al:]`, `[offset:]`, `[by:]`, `[re:]`) dan
  menyimpannya apa adanya. Baris tanpa timestamp dianggap lirik teks polos.
- Dua baris dengan timestamp sama ditampilkan sebagai satu grup (dipakai untuk
  mode "asli lalu romaji"). Ini yang membuat mode keluaran (b) aman untuk Kaset.
- `[offset:]` dihormati sebagai pergeseran global, jadi KasetLyric tidak boleh
  menormalkan atau menghapusnya.
- Baris yang masih mengandung CJK tidak ditampilkan sebagai romaji oleh Kaset
  (fallback ke teks asli). Artinya: lebih baik kita menghasilkan romaji yang
  sedikit salah daripada mengembalikan aksara Jepang.

## 4. Riset analyzer UniDic

### 4.1 Kandidat yang diperiksa

| Opsi | Bahasa | Kamus | Ukuran | Bisa di browser? | Putusan |
| --- | --- | --- | --- | --- | --- |
| `fugashi` + `unidic`/`unidic-lite` | Python | UniDic 3.x / 2.1.2 | 45 MB (lite) s.d. 576 MB | Tidak — butuh proses Python | **Gugur** (melanggar "tanpa backend") |
| MeCab + `unidic-mecab` | C++ | UniDic 2.1.2 | 134 MiB sumber | Tidak — perlu proses native | **Gugur** |
| `kuromoji.js` / `kuroshiro` | JS | **IPADIC** 2.7.0-20070801 | ± 17 MB | Ya | **Gugur** — bukan UniDic |
| `lindera-wasm` + `embed-unidic` | Rust → WASM | UniDic 2.1.2 | WASM ikut membengkak | Ya, tapi kamus menyatu dengan biner | Cadangan |
| `lindera-wasm` + kamus OPFS | Rust → WASM | UniDic 2.1.2 | WASM 2,17 MB + kamus 44,21 MB | **Ya** | **Dipilih** |
| `lindera-wasm` + UniDic CWJ/CSJ | Rust → WASM | UniDic 3.1.x | 709,57 MB / 722,73 MB (zip) | Tidak realistis | **Gugur** |

Catatan penting soal versi: `lindera-unidic` membawa **unidic-mecab 2.1.2**
(bukan UniDic CWJ 3.1.1 yang terbaru). Dokumentasi Lindera menyebut UniDic CWJ
dan CSJ masing-masing memakan **1,2 GB** setelah dikompilasi sehingga tidak
disediakan sebagai fitur `embed-*`. Untuk romanisasi lirik, yang kita butuhkan
adalah segmentasi kata + kolom bacaan, dan keduanya ada di 2.1.2. Konsekuensinya
dicatat di §11.

### 4.2 Ukuran kamus (diukur sendiri, bukan dari ingatan)

`lindera-unidic-7.0.0.zip` — 46.359.996 byte (44,21 MB), SHA-256
`e87a6364c78a0531be59db291eb85f125a694cd687a4ca70a5faae6652099c6e`.

Isi setelah diekstrak (190,08 MB total):

| Berkas | Ukuran |
| --- | --- |
| `dict.words` | 101,41 MB |
| `matrix.mtx` | 68,23 MB |
| `dict.trie` | 8,02 MB |
| `dict.vals` | 7,21 MB |
| `dict.wordsidx` | 2,89 MB |
| `dict.valsidx` | 2,17 MB |
| `metadata.json` | 0,14 MB |
| `char_def.bin`, `unk.bin`, `NOTICE.txt` | < 0,01 MB |

Format token UniDic (`lindera-unidic`, indeks kolom resmi): `10 = 語彙素読み`
(bacaan katakana), `13 = 発音形出現形`, `15 = 発音形基本形`. Di `token.details`
milik lindera, kolom mulai dari `品詞大分類`, jadi **bacaan = `details[6]`**,
bentuk fonologis = `details[9]`, dasar fonologis = `details[11]`. Ini yang
dipakai sebagai bahan konversi ke romaji.

### 4.3 Lisensi

- `lindera-wasm@7.0.0`: **MIT** (tertulis di `package.json` paket npm).
- UniDic (unidic-mecab 2.1.2): lisensi ganda **GPLv2 / LGPLv2.1 / BSD-3-Clause**.
  Kami memilih **BSD-3-Clause** agar lisensi MIT proyek ini tetap sah.
  Teksnya sudah ada di dalam zip (`NOTICE.txt`), salinan wajib ikut di repo:
  `Copyright (c) 2011-2017, The UniDic Consortium`.
- Konsekuensi: `NOTICE` wajib memuat teks BSD tersebut, dan UI/README wajib
  menyebut UniDic sebagai sumber kamus. Tidak boleh memakai nama UniDic/NINJAL
  untuk mempromosikan produk ini.

## 5. Riset distribusi kamus dan batas hosting

### 5.1 Batas GitHub Pages (docs.github.com, halaman "GitHub Pages limits")

- Ukuran situs yang dipublikasikan: **maksimum 1 GB**.
- Ukuran repo sumber: **rekomendasi 1 GB**.
- Bandwidth: **soft limit 100 GB/bulan**.
- Build: **soft limit 10 build/jam** (tidak berlaku bila memakai workflow Actions sendiri).
- Deploy timeout: **10 menit**.
- Batas berkas GitHub: 100 MB per berkas (di atas itu perlu Git LFS).

### 5.2 Temuan penting: release asset GitHub tidak bisa di-`fetch` lintas-origin

Rencana awal "kamus ditaruh di GitHub Releases, diunduh browser" **gugur**.
Hasil pengukuran dengan `curl -H "Origin: https://example.github.io"`:

```
HTTP/1.1 302 Found   (github.com → release-assets.githubusercontent.com)
HTTP/1.1 200 OK
Content-Length: 46359996
Content-Disposition: attachment; filename=lindera-unidic-7.0.0.zip
```

Tidak ada `Access-Control-Allow-Origin` di respons akhir, jadi `fetch()` dari
halaman lain akan diblokir browser. Contoh di dokumentasi Lindera yang memakai
URL release langsung hanya bekerja bila dijalankan same-origin atau lewat proxy.

**Keputusan:** kamus disajikan **same-origin dari situs itu sendiri**
(`/kamus/lindera-unidic-7.0.0.zip`). Same-origin tidak butuh header CORS.

### 5.3 Cara kamus masuk ke situs

Berkas 44 MB **tidak di-commit** (riwayat git tidak bisa dikempiskan). Sebagai
gantinya `scripts/siapkan-kamus.mjs`:

1. cek `public/kamus/lindera-unidic-7.0.0.zip`; kalau ada dan SHA-256 cocok, selesai;
2. kalau belum, unduh dari URL ber-pin, verifikasi SHA-256, tulis ke `public/kamus/`;
3. gagal verifikasi = hentikan build, jangan pakai berkas ragu.

Skrip dijalankan otomatis lewat `predev` dan `prebuild`. Folder `public/kamus/`
masuk `.gitignore`. URL kamus bisa ditimpa lewat env (`VITE_URL_KAMUS`) supaya
nanti gampang pindah ke CDN/Cloudflare R2 tanpa mengubah kode.

**Di sisi pengguna**, unduhan pertama tidak boleh diam-diam. Sebelum
`downloadDictionary()` dipanggil, UI menampilkan konfirmasi eksplisit:

```
KAMUS UNIDIC · 44 MB
Situs ini butuh kamus UniDic (44 MB) sekali saja. Setelah itu tersimpan
di perangkat dan situs bisa dipakai offline.

[ UNDUH KAMUS ]   [ NANTI ]
```

Tombol `NANTI` membiarkan pengguna memakai unggah/tempel teks, tapi
`ROMANISASI` tetap nonaktif dengan alasan yang jelas. Persetujuan disimpan di
`localStorage` supaya tidak ditanya berulang kali, dan unduhan yang gagal
menampilkan tombol `COBA LAGI` tanpa meminta konfirmasi ulang.

Hitungan kasar: 44,21 MB × ~2.270 kunjungan pertama/bulan = 100 GB. Kunjungan
berikutnya tidak mengunduh ulang (OPFS), jadi batas bandwidth Pages realistis
untuk proyek pribadi.

## 6. Riset LRCLIB

Sumber: `https://lrclib.net/docs` (dibaca 28 Nov 2026) + pengukuran header.

- **CORS**: `Access-Control-Allow-Origin: *` pada `OPTIONS` dan `GET`
  (terukur). Panggilan langsung dari browser **boleh**.
- **Identifikasi klien wajib**: `User-Agent` tidak bisa diubah dari JavaScript,
  jadi pakai header alternatif yang resmi didukung: `X-User-Agent` atau
  `Lrclib-Client`. Keduanya ada di `Access-Control-Allow-Headers` (terukur).
  Nilai: `KasetLyric/0.1 (+https://github.com/<akun>/KasetLyric)` — tanpa data
  pribadi apa pun.
- **Batas laju**: klien generik ±45 permintaan/menit per IP; klien
  teridentifikasi ±90/menit. Wajib menghormati `Retry-After` pada 429, kirim
  permintaan berurutan, jeda 200–500 ms untuk operasi massal.
- **Endpoint**: `/api/search` (maks 20 hasil, tanpa paginasi) mengembalikan
  `syncedLyrics` + `plainLyrics`; `/api/get/{id}` untuk satu rekaman penuh;
  `/api/get` butuh `duration` yang cocok ±2 detik. `/api/v2/search` (beta)
  hanya metadata — dipakai kalau kita butuh daftar kandidat tanpa membawa lirik.
- **Kebijakan isi**: tidak ada basis data lirik di repo/server kita. Lirik yang
  diambil hanya hidup di memori tab, diproses, lalu diunduh pengguna.

## 7. Arsitektur yang dipilih

```
┌──────────────────────────── UI (React, main thread) ─────────────────────────┐
│ 01 / UNGGAH     unggah .lrc · tempel teks · cari lagu (LRCLIB)               │
│ 02 / PRATINJAU  daftar baris (waktu · asli · romaji), editor per baris       │
│ 03 / UNDUH      mode keluaran, nama berkas, .zip untuk batch                 │
└───────────────▲───────────────────────────────┬─────────────────────────────┘
                │ postMessage                   │ postMessage
┌───────────────┴───────────────────────────────▼─────────────────────────────┐
│ Worker (romaji.worker.ts)                                                   │
│  • init WASM (lindera-wasm)                                                 │
│  • kamus: OPFS → loadDictionaryFromBytes → Dictionary                       │
│  • tokenisasi → bacaan → kana→romaji → spasi/gaya → string                  │
└───────────────┬─────────────────────────────────────────────────────────────┘
                │ fetch (same-origin)
        /kamus/lindera-unidic-7.0.0.zip  ──► OPFS (sekali, lalu offline)
```

Modul inti (disusun supaya bahasa lain bisa menyusul):

| Modul | Tanggung jawab |
| --- | --- |
| `src/lib/lrc/parse.ts` | Parse LRC → `{ metadata, baris[] }`; timestamp & tag dipertahankan |
| `src/lib/lrc/tulis.ts` | Rakit ulang LRC untuk tiga mode keluaran |
| `src/lib/romaji/jepang.ts` | Implementasi `Romanizer` bahasa Jepang (analyzer + kana→romaji) |
| `src/lib/romaji/kana.ts` | Tabel Hepburn, sokuon, ん, digraf, vokal panjang |
| `src/lib/romaji/gaya.ts` | Opsi gaya (partikel, vokal panjang, spasi, kapital) |
| `src/lib/romaji/index.ts` | Antarmuka `Romanizer` + registri per bahasa |
| `src/lib/overrides.ts` | Terapkan `data/overrides.json` secara deterministik |
| `src/worker/romaji.worker.ts` | Protokol pesan, siklus hidup kamus |
| `scripts/siapkan-kamus.mjs` | Unduh + verifikasi kamus saat build |

Antarmuka `Romanizer` (dipakai UI, bukan detail analyzer):

```ts
export interface Romanizer {
  bahasa: "ja";
  siap(): Promise<void>;
  romanisasi(baris: string, opsi: OpsiGaya): Promise<string>;
}
```

## 8. Pipeline romanisasi

1. **Parse LRC.** Timestamp `[mm:ss.xx]`, `[mm:ss.xxx]`, `[mm:ss]`; tag metadata
   disimpan berurutan agar bisa ditulis ulang apa adanya.
2. **Deteksi skrip per baris.** Ada kana/Han → Jepang. Hanya Latin/angka/tanda
   baca → lolos apa adanya ("YES YES" tidak diubah).
3. **Kamus pengecualian.** Pencocokan terpanjang atas permukaan baris, sebelum
   analyzer. Nilai entri boleh katakana/hiragana (dibaca lalu dikonversi) atau
   romaji literal (untuk ejaan artistik seperti `End roll`).
4. **Tokenisasi** (`Mode.normal`, whitespace tidak dibuang dari permukaan).
5. **Bacaan per token** dari `details[6]`; partikel `は/へ/を` diputuskan dari
   permukaan, bukan dari bacaan kamus.
6. **Kana → romaji** dengan tabel sendiri: Hepburn modifikasi/tradisional,
   sokuon (っ), ん, digraf (きゃ, ティ, ヴァ), dan aturan vokal panjang
   (`ou` / `oo` / `ō`).
7. **Perakitan**: spasi antarkata (opsional), normalisasi tanda baca Jepang
   (「」→ kutip ASCII, 、→ `,`, 。→ `.`), kapitalisasi awal baris (opsional).
8. **Keluaran**: (a) romaji saja, (b) dua baris pada timestamp sama, (c) romaji
   saja + tag `[re:KasetLyric]`.

Opsi gaya disimpan di `localStorage` (satu kunci, versi skema eksplisit).

## 9. Pengukuran akurasi

- **Golden set** `tests/golden/*.jsonl`: satu objek per baris
  `{ "jp": "...", "romaji": "...", "catatan": "..." }`. Isinya kalimat sintetis
  dan kutipan pendek domain publik — **bukan lirik penuh berhak cipta**. Alasannya
  ditulis di `tests/golden/README.md`.
- **Normalisasi sebelum dibandingkan**: huruf kecil, spasi dirapikan, varian
  vokal panjang disamakan, tanda baca diseragamkan.
- **Metrik**: akurasi baris (persen baris identik setelah normalisasi) dan
  akurasi kata (perbandingan token, dihitung dengan LCS agar sisip/hapus tidak
  dihitung dua kali).
- **Laporan**: `npm run evaluasi` mencetak ringkasan + 20 baris terburuk beserta
  selisihnya, dan menulis `docs/AKURASI.md`.
- **Target**: **92% baris** dan **97% kata** pada golden set. Angka ini target,
  bukan klaim. Tidak ada klaim 100%.
- **Ambang CI**: diambil dari **angka terukur pertama dikurangi 2 poin**, lalu
  dinaikkan bertahap setiap kali golden set bertambah dan akurasi nyata naik.
  CI gagal bila akurasi turun di bawah ambang, atau bila ada baris yang regresi
  dari baseline.
- Setiap kesalahan wajib berakhir di salah satu dari tiga tempat: perbaikan
  aturan, entri `data/overrides.json`, atau `docs/LIMITATIONS.md`.

## 10. Struktur repo dan perintah

```
D:\KasetLyric
├─ docs/            ARCHITECTURE.md, DESIGN.md, LIMITATIONS.md, AKURASI.md
├─ data/            overrides.json
├─ public/kamus/    (gitignored) kamus hasil unduhan skrip
├─ scripts/         siapkan-kamus.mjs
├─ src/             app, lib, worker, styles
├─ tests/golden/    golden set
└─ README.md, LICENSE, NOTICE, CONTRIBUTING.md
```

Perintah yang direncanakan: `npm run dev`, `npm run build`, `npm run preview`,
`npm run lint`, `npm run typecheck`, `npm run test`, `npm run evaluasi`.

## 11. Risiko dan batasan yang sudah terlihat

1. **Memori.** Kamus 190 MB masuk ke memori linear WASM; perkiraan 300–500 MB
   per tab. Desktop aman, ponsel kelas menengah berisiko. Akan diukur di Tahap 2;
   kalau gagal, opsinya: peringatan di UI, atau kamus ringkas khusus lirik
   (pekerjaan baru, perlu persetujuan).
2. **UniDic 2.1.2, bukan 3.1.1.** Kosakata lebih tua; kata baru/istilah internet
   bisa salah segmentasi. Dampaknya ditekan lewat kamus pengecualian.
3. **Kualitas bacaan.** UniDic memberi bacaan leksikal, bukan pelafalan gaya
   lirik (ateji, 本気 → "maji"). Ini tepat sasaran kamus pengecualian.
4. **Bundling WASM di Vite + Worker** belum diuji. Dokumentasi Lindera memakai
   target `web` (`new URL(..., import.meta.url)`); perlu `optimizeDeps.exclude`
   dan format worker ES. Diverifikasi di Tahap 1, bukan diasumsikan.
5. **Bandwidth Pages.** 44 MB per kunjungan pertama; 100 GB/bulan ≈ 2.270
   kunjungan. Kalau ramai, pindah ke Cloudflare R2/Pages (sudah disiapkan lewat
   `VITE_URL_KAMUS`).
6. **Lirik berhak cipta.** Tidak disimpan, tidak diindeks, tidak dibagikan. Situs
   hanya mengubah berkas yang pengguna berikan.

## 12. Yang secara sadar TIDAK dikerjakan

- Backend, akun, basis data lirik, telemetri.
- Deploy, workflow Pages, branch `gh-pages`.
- Sinkronisasi otomatis dengan aplikasi Kaset (tombol di app menunggu pemiliknya).

## 13. Keputusan yang sudah disetujui (28 November 2026)

| # | Keputusan |
| --- | --- |
| 1 | Kamus 44 MB **diunduh saat build**, disajikan **same-origin**, **tidak di-commit**. Di sisi pengguna, unduhan pertama harus lewat konfirmasi eksplisit "Unduh kamus 44 MB?" (§5.3). |
| 2 | Memakai **UniDic 2.1.2 + kamus pengecualian**. Riset kamus 3.x yang dipangkas hanya eksperimen lanjutan, **bukan syarat MVP**. |
| 3 | Nama repo: **KasetLyric** di akun GitHub pemilik proyek. `git remote -v` wajib ditunjukkan dan dikonfirmasi sebelum push pertama. Header LRCLIB: `KasetLyric/0.1 (+URL repo)`, tanpa data pribadi. |
| 4 | Target akurasi **92% baris / 97% kata**. Ambang CI awal = **angka terukur pertama − 2 poin**, dinaikkan bertahap. Tidak ada klaim 100%. |
| 5 | Bahasa UI: **Indonesia dengan istilah teknis Inggris**, mengikuti gaya label Kaset (`CARI`, `PRATINJAU`, `UNDUH`, `KAMUS`, `ROMANISASI`). |

Sisa yang belum final dan akan dikonfirmasi saat dibutuhkan: URL repo lengkap
(untuk `README`/`NOTICE`) dan akun pemilik saat `git remote -v` ditunjukkan
sebelum push pertama. Browser minimum mengikuti kebutuhan teknis
(`DecompressionStream`): Chrome/Edge 111+, Firefox 113+, Safari 16.4+, dan
dicatat di `docs/LIMITATIONS.md` pada Tahap 4.

## 14. Rute dan halaman (Tahap 6)

### 14.1 Kenapa hash

GitHub Pages menyajikan berkas statis tanpa penulisan ulang path: membuka
`/kasetlyric/ja` langsung menghasilkan 404 dari Pages, bukan `index.html`. Rute
hash (`#/ja`) selalu sampai ke `index.html` yang sama, jadi satu-satunya pilihan
yang tidak butuh server, tidak butuh `404.html` berisi pengalihan, dan tidak
menyentuh `base` Vite. Aset tetap lewat `import.meta.env.BASE_URL`.

Router ditulis tangan, tanpa dependensi baru:

| Modul | Tanggung jawab |
| --- | --- |
| `src/lib/rute.ts` | `KODE_LAGU`, `uraiHash`, `hashUntuk`; hash tak dikenal → beranda |
| `src/app/useRute.ts` | Berlangganan `hashchange`, kembalikan rute aktif, gulir ke atas tiap perpindahan |

Bentuk yang diterima: `#/`, `#/ja`, `#/ja/`, `#/JA`, dan hash kosong. Garis
miring berlebih, spasi di tepi, dan besar kecil huruf diabaikan. Apa pun yang
tidak dikenal jatuh ke beranda — halaman kosong lebih buruk daripada beranda.

### 14.2 Peta halaman dan pemisahan chunk

| Rute | Komponen | Chunk | Worker/WASM/kamus |
| --- | --- | --- | --- |
| `#/` | `app/beranda/Beranda.tsx` | di `index` | tidak pernah |
| `#/ja` | `app/jepang/HalamanJepang.tsx` (lazy) | `HalamanJepang` | ya, satu-satunya |
| `#/ko` | `app/korea/HalamanKorea.tsx` (lazy) | `HalamanKorea` | tidak pernah |
| `#/zh` | `app/mandarin/HalamanMandarin.tsx` (lazy) | `HalamanMandarin` | Worker sendiri, data pinyin 3,29 MB hanya setelah disetujui |
| `#/en` | `app/bahasa/HalamanBahasa.tsx` (lazy) | `HalamanBahasa` | tidak pernah |

`HalamanJepang` memuat `useRomanisasi`, yang membuat Worker di `useEffect` —
jadi chunk berisi Worker + `lindera-wasm`, dan kamus baru diunduh setelah
pengguna menekan tombol konfirmasi. `HalamanBahasa` sekarang hanya dipakai
Inggris: cari/unggah lirik bersinkron lalu unduh byte apa adanya.

Halaman Korea dipisah dari `HalamanBahasa` karena ia punya langkah romanisasi
sendiri: mesin RR berjalan langsung di UI (tanpa Worker, tanpa kamus, tanpa
jaringan), opsi gayanya berbeda, dan unduhannya ditulis lewat `rakitLrc`.
Halaman Mandarin juga dipisah, dengan chunk sendiri: Worker terpisah
(`src/worker/mandarin.worker.ts`) memegang unduhan, `JSON.parse`, pembangunan
indeks kata/aksara, dan romanisasi, sedangkan UI tidak pernah memegang data
3,29 MB. Data hanya diminta setelah tombol Romanisasi ditekan **dan** dialog
ukuran disetujui; sesudah itu tersimpan di Cache Storage (`kasetlyric-data-mandarin-v1`)
supaya kunjungan berikutnya tidak menanyakan lagi. Tombol Romanisasi di
`PanelSumber` dan `PanelPratinjau` yang dipakai bersama tetap dipakai ulang, jadi
tidak ada salinan alur.

Kartu di beranda digambar dari `KODE_LAGU`, jadi tidak mungkin ada tautan ke
halaman yang belum ada.

### 14.3 State per bahasa

Halaman dilepas dari DOM saat pengguna pindah rute, jadi `useState` biasa akan
menghapus hasil romanisasi dan lirik yang sedang diolah. `app/gudang.ts`
menyimpan nilai terakhir di objek modul, dengan kunci berawalan kode bahasa
(`ja:dokumen`, `zh:mentah`, `ko:suntingan`, …):

```ts
const [dokumen, setDokumen] = useTersimpan<DokumenLrc>("ja:dokumen", DOKUMEN_KOSONG);
```

Sifatnya: hanya memori tab (tidak ada `localStorage`/IndexedDB untuk lirik),
tanpa reset saat ke beranda, dan tidak saling menimpa antar bahasa. Menutup tab
menghapus semuanya, sesuai janji privasi di README.

State antarmuka yang memang milik pengguna dan bertahan antar sesi tetap di
`localStorage` dengan kunci sendiri: `kasetlyric:tema`, `kasetlyric:grid`,
`kasetlyric:bahasa`, `kasetlyric:opsi-gaya`, `kasetlyric:opsi-korea`,
`kasetlyric:opsi-mandarin`.

### 14.4 Panel bersama

Halaman Jepang, halaman Korea, dan halaman unduh-saja memakai panel yang sama,
dengan bagian opsional:

| Komponen | Dipakai | Catatan |
| --- | --- | --- |
| `components/PanelSumber.tsx` | semua halaman lagu | cari/unggah/tempel; `aksi` untuk tombol Romanisasi (Jepang, Korea, Mandarin), `infoTambahan` untuk catatan bahasa |
| `components/PratinjauTeks.tsx` | Inggris | pratinjau apa adanya, peringatan bila tidak ada timestamp |
| `app/PanelPratinjau.tsx` | Jepang, Korea, Mandarin | daftar baris + editor romaji/pinyin per baris; dipecah ke chunk sendiri karena dipakai tiga halaman |
| `app/PanelUnduh.tsx` | semua halaman lagu | kolom "Nama file" bisa disunting; `bagianMode` hanya diisi halaman Jepang, Korea, dan Mandarin |
| `components/PilihanGaya.tsx` | Jepang | sistem Hepburn, vokal panjang, partikel, spasi kata |
| `components/PilihanGayaKorea.tsx` | Korea | hanya `lintasKata` dan `kapitalAwal`; contoh dihitung mesin RR yang sama |
| `components/PilihanGayaMandarin.tsx` | Mandarin | gaya nada, sandhi, kapital awal, varian 谁; contoh adalah konstanta statis di `src/lib/mandarin/contoh.ts`, dijaga unit test terhadap mesin |

### 14.5 Nama berkas

`src/lib/namaBerkas.ts` memusatkan semua aturan, dan hanya modul ini yang boleh
membentuk nama:

1. **Sumber bagian nama**, berurutan: hasil pencarian LRCLIB → tag `[ti:]`/`[ar:]`
   → nama berkas unggahan (tanpa `.lrc`) → `KasetLyric`.
2. **Bersihkan**: NFKC lebih dulu (huruf lebar penuh dan gabungan karakter jadi
   bentuk baku), buang karakter tak terlihat (kendali C0/C1, zero-width, BOM),
   ganti `<>:"/\|?*` dengan spasi, rapikan spasi, buang titik/spasi di ujung.
   Karakter terlarang diganti spasi, bukan dihapus, supaya `a/b` menjadi `a b`
   dan bukan `ab`.
3. **Batas panjang**: 80 huruf judul, 60 artis, 120 nama gabungan — jauh di bawah
   batas path Windows.
4. **Nama perangkat** (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`)
   diberi awalan `_`.
5. **Bentuk akhir**: `Judul - Artis.lrc`; bagian kosong dilewati.
6. **Suntingan pengguna**: `namaDariSuntingan` membuang `.lrc` yang ikut diketik
   lalu menambahkan satu akhiran; isi yang habis setelah dibersihkan jatuh ke
   `KasetLyric.lrc`.
7. **Zip**: satu dokumen → nama `.lrc` yang sama dengan akhiran `.zip`. Batch
   halaman Jepang → `KasetLyric-romaji.zip`, batch Korea →
   `KasetLyric-romaja.zip`, batch Mandarin → `KasetLyric-pinyin.zip`, batch
   Inggris → `KasetLyric-lirik.zip`. Duplikat di dalam satu arsip diberi ` (2)`,
   ` (3)`.

Di halaman Jepang judul dan artis diromankan lebih dulu lewat Worker; bila
romanisasi gagal, teks yang sudah dibersihkan dipakai. Unduhan tidak boleh gagal
hanya karena nama.

Suntingan nama bertahan sampai **sumber lirik** berganti (pencarian lain, unggahan
lain, tempelan lain). Mengganti mode keluaran tidak menyentuhnya, dan
mengosongkan kolom mengembalikan nama otomatis.

### 14.6 Unduhan Inggris byte-identik; halaman romanisasi memakai `rakitLrc`

Halaman Inggris menyimpan `Uint8Array` hasil `File.arrayBuffer()` atau
`TextEncoder` dari teks tempelan/LRCLIB, lalu mengunduh byte itu apa adanya.
`rakitLrc` **tidak** boleh dipakai di sana: ia menormalkan timestamp
(`[1:2]` → `[01:02.00]`) dan menyusun ulang baris, sehingga berkas hasilnya tidak
lagi sama dengan sumber. Aturan ini dikunci oleh `tests/lirikSinkron.test.ts`.

Halaman Jepang, Korea, dan Mandarin **wajib** memakai `rakitLrc`: ketiganya
mengganti isi baris dengan romaji/pinyin, jadi byte sumber tidak mungkin
dipertahankan. Ketiganya juga menerima lirik polos tanpa timestamp, karena
romanisasi tetap berguna untuk teks apa pun.

Lirik tanpa satu pun timestamp tidak ditawarkan di halaman Inggris: hasil LRCLIB
disaring lewat `hanyaSinkron`, dan teks tempelan tanpa timestamp mematikan tombol
unduh sambil menampilkan alasan. Logikanya ada di `src/lib/lirikSinkron.ts`,
dipakai bersama oleh daftar hasil dan tombol unduh supaya keduanya tidak berbeda
pendapat.

### 14.7 Tata letak

- **≥1000px**: tiga kolom (`--panel-kiri-w`, `1fr`, `--panel-unduh-w`). Kolom kiri
  menempel dan bisa digulir sendiri dengan `max-height: calc(100vh - var(--s-4) * 2)`.
- **<1000px**: satu kolom; panel unduh menempel di bawah layar
  (`position: sticky; bottom: 0`) dengan `padding-bottom: env(safe-area-inset-bottom)`.
- Sasaran sentuh minimal 44px, termasuk butir segmen di header pada layar sempit.
- Tidak boleh ada gulir horizontal pada 360–1920px; diuji lewat tangkapan layar
  Chrome headless dan `document.documentElement.scrollWidth`.
- `@media (prefers-reduced-motion: reduce)` mematikan transisi.

Ambang 1000px dipilih karena di bawah itu kolom unduh yang menempel lebih berguna
daripada tiga kolom yang sempit.

### 14.8 Anggaran bundel

| Berkas | Sebelum (Tahap 6) | Sesudah (Tahap 7, Korea) |
| --- | --- | --- |
| `index.js` | 243,40 kB (gzip 76,94) | 244,49 kB (gzip 77,42) |
| `index.css` | 21,96 kB (gzip 4,96) | 22,03 kB (gzip 4,98) |
| `HalamanJepang.js` | 23,30 kB (gzip 8,08) | 19,32 kB (gzip 6,85) |
| `HalamanKorea.js` | — | 14,49 kB (gzip 5,71) |
| `HalamanBahasa.js` | 5,28 kB (gzip 2,27) | 5,22 kB (gzip 2,23) |
| `PanelPratinjau.js` | — (menyatu di `HalamanJepang`) | 4,17 kB (gzip 1,71) |
| `zip.js` | 9,85 kB (gzip 3,98) | 10,20 kB (gzip 4,14) |

`index` hampir tidak bergerak: mesin Korea (14,49 kB mentah, 5,71 kB gzip) masuk
ke chunk `HalamanKorea` yang hanya dimuat di `#/ko`, dan tidak ada dependensi
baru di `package.json`. `HalamanJepang` justru mengecil karena `PanelPratinjau`
dipecah ke chunk sendiri yang dipakai bersama halaman Korea. `zip.js` tidak
berubah kodenya; selisihnya hanya batas chunk.

Code splitting **tidak** dimatikan; `vite.config.ts` tidak berubah.

Tahap Mandarin menambah dua chunk sendiri: `HalamanMandarin.js` 16,28 kB
(gzip 5,66 kB) dan `mandarin.worker.js` 10,59 kB (gzip 4,77 kB). `index.js`
sekarang 250,60 kB (gzip 79,28 kB), `index.css` 22,78 kB (gzip 5,12 kB), dan
`HalamanBahasa.js` 5,21 kB (gzip 2,23 kB) karena tinggal dipakai Inggris. Data
`pinyin.json` 3,29 MB bukan bagian bundel JS: ia masuk `dist/data-mandarin/`
dan hanya diambil `#/zh` setelah dialog disetujui.

### 14.9 Verifikasi

- `npm run test` — 383 test (23 berkas), termasuk `tests/rute.test.ts`,
  `tests/lirikSinkron.test.ts`, `tests/korea.test.ts`, `tests/mandarin.test.ts`,
  `tests/opsiKorea.test.ts`, `tests/encoding.test.ts`, dan paritas kunci locale
  id/en di `tests/i18n.test.ts` (kunci baru otomatis ikut diperiksa).
- `tests/korea.test.ts` memuat 20 contoh resmi RR beserta tabel aturan
  sehari-hari; `tests/golden-korea.test.ts` mengukur set Korea dan menulis
  `docs/AKURASI-KOREA.md`, sedangkan `tests/golden-mandarin.test.ts` memakai
  ambang tangan `tests/golden/mandarin-ambang.json` dan menulis
  `docs/AKURASI-MANDARIN.md`.
- `tests/encoding.test.ts` memindai seluruh `src/` untuk BOM UTF-8, urutan
  mojibake hasil UTF-8 yang dibaca sebagai cp1252, karakter pengganti U+FFFD, dan
  kendali C1. Test ini ada karena satu berkas pernah ditulis ulang lewat
  `Get-Content` tanpa `-Encoding` lalu `Set-Content -Encoding utf8`: panah remah
  di halaman Mandarin/Korea/Inggris berubah jadi dua huruf beraksen plus karakter
  kendali, dan hanya kelihatan di tangkapan layar.
- Remah "Beranda" digambar oleh `src/components/RemahBeranda.tsx` dengan SVG
  inline (`aria-hidden`), bukan karakter panah, supaya tidak bergantung pada
  encoding berkas.
- `npm run evaluasi` — angka Jepang identik dengan baseline: terpisah
  100/100/100, tahan 96,0/99,1/80,0, pengembangan 100. Perintah ini sekarang juga
  menjalankan golden Korea dan Mandarin.
- `npm run uji:browser` — membuka `#/`, `#/en`, `#/ko`, dan `#/zh`, memastikan
  **0** permintaan ke kamus/WASM/skrip Worker dan **0** permintaan data pinyin,
  menjalankan alur Korea (tempel → romanisasi → unduh `Uji Korea - KasetLyric.lrc`),
  alur Mandarin (dialog ukuran → setuju → satu unduhan → periksa hasil pinyin →
  unduh `yekong - xingxing.lrc`; kunjungan kedua tanpa dialog; ukur parse/indeks
  di Worker dengan CPU 4x), lalu alur Jepang dan memastikan sumber berat memang
  termuat di sana. Permintaan data pinyin dihitung lewat `Network.requestWillBeSent`
  CDP, termasuk sesi Worker yang ditempelkan `Target.setAutoAttach`, karena fetch
  dari Worker tidak tercatat di resource timing halaman. Tanpa perbandingan itu,
  pemeriksaan isolasi bisa lulus secara palsu.

### 14.10 Mesin Korea

`src/lib/romaji/korea.ts` adalah turunan `hangul-romanizer` 0.1.0 (MIT, teks
lisensi tetap di header berkas dan di `NOTICE` §3). Tabel jamo dan pendekatan
dekomposisinya dipakai; urutan aturan, penanganan ㅎ, opsi lintas kata, dan
pipeline pengecualian ditulis ulang.

- **Bentuk**: fungsi murni, sinkron, tanpa I/O. `buatRomanizerKorea(daftar)`
  mengembalikan `RomanizerKorea` (`src/lib/romaji/index.ts`), antarmuka yang
  terpisah dari `Romanizer` Jepang karena opsinya berbeda.
- **Urutan aturan** penting dan tidak boleh ditukar: ㅎ+ㅣ/ㅕ → 구개음화 →
  받침 ㅎ → 연음 → 비음화/유음화. Urutan lama membuat `신라` jadi `sinna`.
- **Pengecualian** lewat `data/overrides-korea.json` dan `potongPengecualian`
  yang sama dengan Jepang. Isinya bacaan yang butuh morfologi: ㄴ 첨가, kata
  majemuk ㄴ+ㄹ, dan ㅎ awal morfem.
- **Opsi** hanya dua dan keduanya soal tampilan: `lintasKata` (bawaan mati) dan
  `kapitalAwal` (bawaan mati). Disimpan di `kasetlyric:opsi-korea` dengan
  `VERSI_SKEMA_OPSI_KOREA`; bentuk lain di `src/lib/opsiKorea.ts`, bukan
  `opsiGaya.ts`.
- **Ambang golden** terpisah di `tests/golden/korea-ambang.json` (95/95), bukan
  angka Jepang dan bukan angka hasil pembekuan otomatis.
- **Tanpa dependensi runtime baru**: tidak ada entri `hangul-romanizer` di
  `package.json`, jadi tidak ada yang bisa berubah diam-diam lewat `npm update`.

### 14.11 Mesin Mandarin

- **Data**: `public/data-mandarin/pinyin.json` dibangun manual oleh
  `scripts/siapkan-data-mandarin.mjs` dari Unihan 18.0.0 (`kMandarin`,
  `kSimplifiedVariant`/`kTraditionalVariant`) dan CC-CEDICT 2026-12-15. Bentuk
  bundel: `kata`, `peta`, `kecuali`, `aksara`, `suku`, `verba`; 3.287.892 B
  mentah, 1,27 MB gzip. Lisensi data CC BY-SA 4.0 + Unicode License V3, terpisah
  dari kode MIT (`public/data-mandarin/LICENSE`, `NOTICE` §7).
- **Pembacaan**: `BACAAAN_BAWAAN` → `kecuali` → Unihan → CC-CEDICT. Kata dan
  kecuali sama-sama lewat longest-match; kata yang diikuti aksara negasi memakai
  lookahead. `KATA_DI` menangani 的 dì. Default 一/不 nada asli; 谁 `shéi`
  (opsi `shui`); 多少 `duōshao` kecuali sebelum 有; 得 netral berdiri sendiri;
  着/过/们 digabung hanya bila suku netral dan bukan setelah pronomina/不.
- **Opsi** di `src/lib/opsiMandarin.ts` (`gayaNada`, `sandhi`, `kapitalAwal`,
  `varianShei`), disimpan di `kasetlyric:opsi-mandarin`
  (`VERSI_SKEMA_OPSI_MANDARIN = 2`); sandhi mati secara bawaan. Contoh panel
  adalah konstanta di `src/lib/mandarin/contoh.ts` dan dijaga
  `tests/mandarin.test.ts` terhadap mesin.
- **Worker**: `src/worker/mandarin.worker.ts` mengunduh, menyimpan ke Cache
  Storage (`kasetlyric-data-mandarin-v1`), `JSON.parse`, `muatDataMandarin`, dan
  meromanisasi. Protokol pesan di `src/lib/mandarin/pesan.ts`; jembatan UI di
  `src/app/useMandarin.ts` dengan satu janji `muat` bersama.
- **Ambang golden** di `tests/golden/mandarin-ambang.json` (88% longgar · 97%
  suku untuk tiap set tahan), tidak diperketat sebelum tiap set tahan ≥ 60 baris.
  Angka dan batas yang disengaja ada di `docs/AKURASI-MANDARIN.md` dan
  `docs/LIMITATIONS.md` §19.
