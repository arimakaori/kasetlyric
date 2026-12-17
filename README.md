# KasetLyric

Cari lirik `.lrc`, unduh dengan nama berkas yang rapi, dan untuk lagu Jepang
ubah dulu ke **romaji** berbasis **UniDic**; untuk lagu Korea, ubah ke
**romanisasi RR**. Semua pemrosesan berjalan di browser — tidak ada server,
tidak ada akun, tidak ada basis data lirik.

> Proyek berafiliasi dengan **Kaset**. Gaya visual, ikon, dan nama mengikuti
> aplikasi Kaset; pengembangan dilakukan dengan izin pemiliknya.

## Status

**Tahap 8 — romanisasi Mandarin (Pinyin).** Situs berjalan di
<https://arimakaori.github.io/kasetlyric/>.

| Rute | Isi |
| --- | --- |
| `#/` | Beranda: penjelasan, empat kartu bahasa, cara kerja, catatan privasi |
| `#/ja` | Jepang: cari/unggah/tempel, romanisasi UniDic, unduh `.lrc`/`.zip` |
| `#/ko` | Korea: cari/unggah/tempel, romanisasi Revised Romanization, unduh `.lrc`/`.zip` |
| `#/zh` | Mandarin: cari/unggah/tempel, romanisasi pinyin (Unihan + CC-CEDICT), unduh `.lrc`/`.zip` |
| `#/en` | Inggris: cari lirik bersinkron atau unggah, unduh apa adanya |

Halaman Jepang adalah satu-satunya yang memuat Web Worker, WASM Lindera, dan
kamus UniDic, dan chunk-nya dimuat belakangan (`React.lazy`). Halaman Korea punya
chunk sendiri untuk mesin RR-nya — mesin itu berupa tabel aturan bunyi, berjalan
langsung di UI tanpa Worker, kamus, atau jaringan. Beranda serta halaman
Mandarin/Korea/Inggris tidak pernah memuat sumber berat kamus — sudah diperiksa
`npm run uji:browser` lewat daftar permintaan jaringan.

Deploy otomatis dari `main` lewat GitHub Actions (`.github/workflows/pages.yml`):
lint, test, build dengan `VITE_BASE=/kasetlyric/`, lalu unggah artefak. Kamus
44 MB diunduh dan diverifikasi SHA-256 saat build, tidak pernah masuk repo.

## Antarmuka

- **Rute**: hash, bukan path, karena GitHub Pages tidak menulis ulang permintaan
  ke `index.html`. Router ditulis tangan (`src/lib/rute.ts`, `src/app/useRute.ts`),
  tanpa dependensi baru. Hash tak dikenal jatuh ke beranda.
- **Bahasa antarmuka**: English dan Indonesia. Pilihan disimpan di
  `localStorage` (`kasetlyric:bahasa`); tanpa pilihan tersimpan,
  `navigator.languages` dipakai — tag `id*` jadi Indonesia, selain itu English.
  Semua teks berasal dari `src/lib/i18n/`, tidak ada string UI di komponen.
- **Tema**: `SISTEM | GELAP | TERANG`, bawaan mengikuti sistem, disimpan di
  `kasetlyric:tema`. Palet dan skala huruf mengikuti `theme.rs` aplikasi Kaset;
  kuning tidak pernah dipakai sebagai warna teks di tema terang.
- **Grid latar** bisa dimatikan dari header (`kasetlyric:grid`).
- **Nama unduhan**: `Judul - Artis.lrc`. Urutan sumber nama: hasil pencarian
  LRCLIB → tag `[ti:]`/`[ar:]` → nama berkas unggahan → `KasetLyric`. Di halaman
  Jepang judul dan artis diromankan lebih dulu; bila romanisasi gagal, teks asli
  yang sudah dibersihkan dipakai.
- **Kolom "Nama file"** di panel unduh bisa disunting. Suntingan bertahan sampai
  sumber lirik berganti; mengosongkan kolom kembali ke nama otomatis. Karakter
  yang ditolak Windows menjadi spasi, bentuk Unicode dinormalkan NFKC, dan nama
  perangkat (`CON`, `NUL`, `COM1`, …) diberi awalan garis bawah.
- **Tata letak**: tiga kolom di ≥1000px. Di bawahnya panel menumpuk dan panel
  unduh menempel di bawah layar (dengan `safe-area-inset-bottom`), jadi tombol
  unduh selalu terjangkau tanpa menggulir balik.

## Arsitektur singkat

- **Worker** (`src/worker/romanisasi.worker.ts`) memegang WASM dan tokenizer.
  UI tidak pernah menyentuh analyzer secara langsung.
- **Kamus** diunduh sekali, diekstrak, lalu disimpan di OPFS lewat
  `lindera-wasm/opfs`. Kunjungan berikutnya tidak mengunduh lagi.
- **State halaman** disimpan di gudang modul (`src/app/gudang.ts`), per kode
  bahasa, hanya di memori tab. Pindah ke beranda dan kembali tidak menghapus
  hasil; menutup tab menghapus semuanya.
- **Lirik** hanya ada di memori tab. Tidak ada backend, tidak ada penyimpanan
  lirik di mana pun.
- **Halaman Mandarin/Inggris** menyimpan byte mentah unggahan (`Uint8Array`) dan
  mengunduhnya kembali tanpa lewat `rakitLrc`, jadi timestamp dan urutan baris
  tetap identik dengan berkas sumber. Hanya lirik bertimestamp yang ditawarkan;
  teks tanpa timestamp mematikan tombol unduh.
- **Halaman Korea** memakai mesin RR sinkron (`src/lib/romaji/korea.ts`) dan
  menulis ulang isi baris, jadi unduhannya lewat `rakitLrc` seperti halaman
  Jepang. Aturan bunyi mengikuti 표준 발음법, termasuk ㅎ (제12항: `못해` →
  motae, `닿소` → dasso, `싫어` → sireo). Kebijakan Opsi A untuk `-해/-했/-하`:
  bentuk 용언 setelah 받침 ㄱ/ㅂ-family mengaspirasikan ㅎ tanpa `h`
  (`가득해` → gadeukae, `시작해` → sijakae, `축하해` → chukahae), sedangkan
  체언 tetap menulis `h` lewat daftar kecil di mesin (`축하` → chukha, `북한` →
  bukhan; lihat [`docs/KEBIJAKAN-KOREA-HA.md`](docs/KEBIJAKAN-KOREA-HA.md)).
  Bacaan yang butuh morfologi (`신문로`, `꽃잎`, `학여울`, `갈잎의`, `못잊어`)
  ditambal lewat `data/overrides-korea.json`; daftar batasnya ada di
  [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md).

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
| `npm run evaluasi` | Ukur akurasi golden set Jepang + Korea + Mandarin, tulis `docs/AKURASI*.md` |
| `npm run uji:browser` | Uji asap di Chrome headless: tempel LRC, unduh kamus, romanisasi Jepang + Korea + Mandarin |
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

Ringkasan terbaru ada di [`docs/AKURASI.md`](docs/AKURASI.md) (Jepang),
[`docs/AKURASI-KOREA.md`](docs/AKURASI-KOREA.md) (Korea), dan
[`docs/AKURASI-MANDARIN.md`](docs/AKURASI-MANDARIN.md) (Mandarin); batasan yang
diketahui di [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md).

### Mandarin

Satu-satunya set Mandarin yang berstatus **independen** adalah **set tahan 4**
(56 baris, 421 suku kata; 24 klasik + 32 modern; 28 sederhana + 28 tradisional),
ditulis dan di-commit (`3909ab4`) sebelum diukur dan tidak pernah dipakai
menyetel aturan. Metriknya dipisah: **suku** = posisi suku kata, **longgar** =
baris setelah spasi dibuang, **baris** = spasi kata dihitung.

| Metrik (set tahan 4, independen, 56 baris) | Semua | Klasik (24) | Modern (32) |
| --- | --- | --- | --- |
| Suku kata | 98,6% (415/421) | 100,0% (144/144) | 97,8% (271/277) |
| Baris (longgar, spasi dibuang) | 92,9% (52/56) | 100,0% (24/24) | 87,5% (28/32) |
| Baris (spasi dipertahankan) | 58,9% (33/56) | 33,3% (8/24) | 78,1% (25/32) |

Enam suku kata salah pada set tahan 4 ada di baris modern (多少 dibaca
`duōshǎo` alih-alih `duōshao`, 都会 dibaca `dūhuì` alih-alih `dōu huì`); dicatat
dan tidak disetel. Set tahan (24 baris), tahan 2 (22 baris), tahan 3 (42 baris),
modern (24 baris), dan sampel lirik dev (220 baris) **sudah dipakai menyetel
(bukan independen)**, jadi angka 100% di set itu tidak boleh dikutip sebagai
akurasi independen. Perbandingan sebelum dan sesudah perbaikan aturan Tahap 2:

| Set (baris, status) | Metrik | Sebelum perbaikan | Sesudah |
| --- | --- | --- | --- |
| tahan (24, sudah menyetel) | baris / longgar / suku | 50,0% / 91,7% / 98,5% | 58,3% / 100,0% / 100,0% |
| tahan 2 (22, sudah menyetel) | baris / longgar / suku | 40,9% / 95,5% / 99,3% | 45,5% / 100,0% / 100,0% |
| modern (24, sudah menyetel) | baris / longgar / suku | 70,8% / 95,8% / 99,4% | 70,8% / 100,0% / 100,0% |
| tahan 3 (42, bukan independen penuh) | baris / longgar / suku | 26,2% / 66,7% / 94,4% (`ade9bd0`) | 40,5% / 90,5% / 98,8% |

**Catatan jujur:** akurasi bacaan (suku kata) **bukan** akurasi ejaan spasi
pinyin resmi (《汉语拼音正词法基本规则》); metrik baris ikut menghukum kebijakan
pemisahan kata. Ambang CI Mandarin 88% longgar · 97% suku untuk set tahan,
tahan 2, tahan 3, dan modern; tahan 4 diukur tanpa ambang. Rincian dan tabel
bukti ada di [`docs/AKURASI-MANDARIN.md`](docs/AKURASI-MANDARIN.md) dan
[`docs/SUMBER-GOLDEN-MANDARIN.md`](docs/SUMBER-GOLDEN-MANDARIN.md).

Angka Korea dipisah tujuh, dan setiap angka selalu disebut bersama ukuran
setnya:

| Set | Baris | Peran |
| --- | --- | --- |
| terpisah | 22 | ditulis tanpa melihat keluaran mesin; **ambang CI** |
| tahan | 15 | ditulis setelah aturan selesai |
| tahan 2 | 32 | sumber domain publik baru, tidak dipakai menyetel |
| tahan 3 | 41 | 시조/《님의 침묵》/민요, belum dilihat saat aturan ㅎ diperbaiki |
| tahan 4 | 38 | sintetis gaya lirik untuk `-해/-했어/-할래` + 체언 ㅎ, ditulis setelah Opsi A diputuskan |
| modern | 50 dihitung, 2 ragu | baris sintetis gaya lirik modern (52 total) |
| pengembangan | 100 | menyetel aturan; angkanya optimistis |

Set sastra memakai ejaan lama yang sudah diperbarui, jadi angkanya **tidak**
mewakili lirik modern; set gaya modern diukur terpisah justru untuk menunjukkan
jarak itu. Angka set modern dilaporkan sebagai rentang, karena 2 dari 52 baris
masih ragu dan belum dihitung:

| Skenario set modern | Baris | Kata |
| --- | --- | --- |
| dihitung sekarang (2 ragu dilewati) | 50/50 = 100,0% | 102/102 = 100,0% |
| terburuk, semua 2 baris ragu salah | 50/52 = 96,2% | 102/108 = 94,4% |
| terbaik, semua 2 baris ragu benar | 52/52 = 100,0% | 108/108 = 100,0% |

Asumsinya disebut terbuka: baris ragu dianggap salah seluruhnya (terburuk) atau
benar seluruhnya (terbaik), termasuk 6 kata di dalamnya. Angka tengah `100,0%`
berlaku hanya untuk 50 baris yang sudah terverifikasi, bukan untuk set utuh.
Tidak ada klaim 100% yang berlaku umum. Baris yang bacaannya belum terverifikasi
tidak dihitung sama sekali dan dikumpulkan di
[`docs/PERIKSA-PENUTUR-KOREA.md`](docs/PERIKSA-PENUTUR-KOREA.md) untuk diperiksa
penutur. Ambang Korea terpisah dari Jepang.

## Privasi & hak cipta

- Lirik hanya diproses di memori tab. Tidak diunggah, tidak disimpan, tidak
  diindeks.
- Pencarian lagu memakai LRCLIB dan mengirim kata kunci saja. Tidak ada akun,
  tidak ada token.
- Repo ini tidak memuat koleksi lirik berhak cipta. Golden set pengujian
  memakai kalimat sintetis atau kutipan domain publik.
- Kamus UniDic dipakai di bawah lisensi BSD-3-Clause. Lihat `NOTICE`.
- Data romanisasi Mandarin memakai CC-CEDICT (CC BY-SA 4.0) dan Unihan
  (Unicode License V3). Lisensi datanya terpisah dari kode MIT; lihat
  `public/data-mandarin/LICENSE`.

## Lisensi

Kode KasetLyric: MIT — lihat `LICENSE`.

Data romanisasi Mandarin `public/data-mandarin/pinyin.json` **bukan** MIT: ia
basis data turunan CC-CEDICT (CC BY-SA 4.0) dan Unihan (Unicode License V3),
disebarkan di bawah CC BY-SA 4.0. Kewajiban share-alike dan atribusinya ada di
`public/data-mandarin/LICENSE`, `public/data-mandarin/README.md`, dan `NOTICE`.
Kamus UniDic Jepang memakai BSD-3-Clause, juga di `NOTICE`.
