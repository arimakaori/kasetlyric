# AGENTS.md — KasetLyric

Panduan untuk sesi OpenCode yang bekerja di repo ini. Baca ini dulu sebelum
menyentuh apa pun.

## Apa ini

Alat lirik `.lrc`: cari di LRCLIB, unduh dengan nama berkas yang rapi, dan untuk
lagu Jepang ubah dulu ke romaji berbasis UniDic. Berjalan penuh di browser.
Tanpa backend, tanpa akun, tanpa telemetri, tanpa basis data lirik. Lirik hanya
ada di memori tab dan hilang saat tab ditutup.

Situs terdiri dari beranda dan empat halaman bahasa:

| Rute | Isi |
| --- | --- |
| `#/` | Beranda: kartu bahasa, cara kerja, catatan privasi |
| `#/ja` | Jepang: romanisasi UniDic penuh, unduh `.lrc`/`.zip` |
| `#/ko` | Korea: romanisasi Revised Romanization, unduh `.lrc`/`.zip` |
| `#/zh` | Mandarin: romanisasi pinyin (Unihan + CC-CEDICT), unduh `.lrc`/`.zip` |
| `#/en` | Cari/unggah lirik bersinkron, unduh byte apa adanya |

- Situs: <https://arimakaori.github.io/kasetlyric/>
- Repo: <https://github.com/arimakaori/kasetlyric> (publik, karena Pages di akun
  free butuh repo publik)
- Lisensi MIT. Proyek berafiliasi dengan aplikasi Kaset; gaya visual, ikon, dan
  nama mengikuti aplikasi tersebut.

## Aturan kerja

1. **Balas, komentar kode, pesan commit, dan teks UI dalam bahasa Indonesia.**
   Identifier boleh bahasa Inggris.
2. **Jangan menyentuh `D:\Kaset-E`.** Repo itu proyek lain dan hanya dipakai
   sebagai referensi desain (MIT). Tidak ada edit, commit, push, issue, atau PR
   dari sana.
3. **Semua berkas proyek ini ada di `D:\KasetLyric`.**
4. Jangan pernah meminta token atau kata sandi. Push memakai `gh` yang sudah
   login sebagai `arimakaori`.
5. Sebelum menyatakan sesuatu selesai: `npm run typecheck`, `npm run lint`,
   `npm test`, `npm run build` harus hijau, dan `npm run evaluasi` harus sama
   dengan baseline. Laporkan jujur yang tidak dijalankan.
6. Jangan menyimpan lirik berhak cipta di repo. Golden set memakai kalimat
   sintetis atau potongan pendek.
7. Jangan mengklaim akurasi 100%. Angka ada di `docs/AKURASI.md`, dihasilkan
   `npm run evaluasi`.
8. Jangan push atau merge ke `main` tanpa perintah eksplisit. Branch kerja boleh
   di-push.

## Perintah

```powershell
npm ci                  # pasang dependensi
npm run dev             # vite dev, kamus disiapkan lewat predev
npm run build           # tsc --noEmit && vite build
npm run typecheck       # tsc --noEmit
npm run lint            # eslint .
npm test                # vitest run (semua test)
npm run evaluasi        # golden test Jepang + Korea + Mandarin, tulis docs/AKURASI*.md
npm run uji:browser     # uji asap Chrome via CDP, butuh dev server jalan
npm run format:write    # prettier
```

Uji asap ke situs publik:

```powershell
node scripts/uji-browser.mjs --url https://arimakaori.github.io/kasetlyric/
```

## Arsitektur

- `src/lib/rute.ts` — `KODE_LAGU = ["ja","zh","ko","en"]`, `uraiHash`,
  `hashUntuk`. Hash, bukan path, karena GitHub Pages tidak menulis ulang
  permintaan ke `index.html`. Hash tak dikenal jatuh ke beranda. Router ditulis
  tangan; jangan menambah dependensi router.
- `src/app/useRute.ts` — berlangganan `hashchange`, menggulir ke atas tiap
  perpindahan.
- `src/app/App.tsx` — `App` (tema/bahasa/grid + penyedia teks) dan `Kerangka`
  (header, halaman aktif, footer). `HalamanJepang`, `HalamanKorea`,
  `HalamanMandarin`, dan `HalamanBahasa` dimuat lewat `React.lazy`.
- `src/app/jepang/HalamanJepang.tsx` — alur romanisasi penuh. Satu-satunya tempat
  yang memakai `useRomanisasi`, jadi satu-satunya rute yang boleh memuat WASM
  Lindera dan kamus UniDic.
- `src/app/korea/HalamanKorea.tsx` — alur romanisasi RR Korea. Memakai mesin
  sinkron langsung di UI: tanpa Worker, tanpa kamus, tanpa jaringan.
- `src/app/mandarin/HalamanMandarin.tsx` — alur romanisasi pinyin. Chunk sendiri;
  Worker terpisah (`src/worker/mandarin.worker.ts`), panel `StatusData`,
  `PilihanGayaMandarin`, `KonfirmasiData`, dan jembatan `src/app/useMandarin.ts`.
  Data 3,29 MB hanya diminta setelah Romanisasi ditekan dan dialog disetujui,
  lalu di-cache di Cache Storage (`kasetlyric-data-mandarin-v1`). `diperiksa`
  menahan tombol sampai status cache pertama datang.
- `src/app/bahasa/HalamanBahasa.tsx` — template unduh-saja untuk Inggris, state
  diberi awalan kode bahasa.
- `src/app/gudang.ts` — `useTersimpan(kunci, awal)` menyimpan state di objek
  modul supaya tidak hilang saat pindah rute. Hanya memori tab; tidak ada
  localStorage untuk lirik. Kunci selalu berawalan kode bahasa.
- `src/lib/lirikSinkron.ts` — `hanyaSinkron` (saring hasil LRCLIB) dan
  `punyaWaktu`. Dipakai bersama daftar hasil dan tombol unduh.
- `src/components/PanelSumber.tsx`, `src/components/PratinjauTeks.tsx`,
  `src/app/PanelUnduh.tsx` — panel bersama. `bagianMode`, `aksi`, dan
  `catatanTambah` opsional, jadi halaman Inggris tidak menampilkan kontrol
  romanisasi. `PanelPratinjau` menerima `kode`/`istilah` untuk label pinyin.
- `src/worker/romanisasi.worker.ts` — memegang WASM Lindera dan tokenizer. UI
  tidak pernah menyentuh analyzer langsung.
- `src/lib/kamus/konstanta.ts` — `URL_KAMUS` memakai `import.meta.env.BASE_URL`,
  jadi base path tidak hardcode. Kamus zip 46.359.996 byte disajikan
  same-origin dari `public/kamus/`, tidak di-commit.
- `scripts/siapkan-kamus.mjs` — unduh `lindera-unidic-7.0.0.zip`, verifikasi
  SHA-256 (`e87a6364c78a0531be59db291eb85f125a694cd687a4ca70a5faae6652099c6e`),
  simpan ke `public/kamus/`, ekstrak ke `.kamus/unidic/` untuk evaluasi Node.
- `src/lib/romaji/jepang.ts` — pemetaan token UniDic → bacaan: 発音形
  `details[9]` hanya bila permukaan ≠ lemma `details[7]`; nomina pakai
  `details[6]`; permukaan kana dipakai apa adanya; `bacaanKonteks` menangani
  `側` (そば vs がわ).
- `src/lib/romaji/kana.ts` — tabel Hepburn sendiri, sokuon, `ン`, `ー`, macron.
- `src/lib/romaji/korea.ts` — mesin Revised Romanization. Turunan
  `hangul-romanizer` 0.1.0 (MIT, header lisensi di berkas + `NOTICE` §3), ditulis
  ulang pada urutan aturan dan penanganan ㅎ. Sinkron, tanpa I/O.
- `src/lib/opsiKorea.ts` — opsi Korea (`lintasKata`, `kapitalAwal`) +
  localStorage `kasetlyric:opsi-korea`, `VERSI_SKEMA_OPSI_KOREA`.
- `src/lib/evaluasiKorea.ts` — metrik Korea: akurasi utama **mempertahankan
  spasi** (beda dari Jepang, spasi kata Korea bagian dari ejaan).
- `data/overrides-korea.json` — 15 pola bacaan yang butuh morfologi: ㄴ/ㄹ 첨가,
  kata majemuk ㄴ+ㄹ, ㄹㄹ pada `갈잎`, ㅎ awal morfem. Dibaca lewat
  `bacaPengecualian` yang sama.
- `src/components/PilihanGayaKorea.tsx` — opsi Korea; contoh dihitung mesin RR.
- `tests/korea.test.ts` (20 contoh resmi RR + blok 표준 발음법 제12항),
  `tests/golden-korea.test.ts`, `tests/opsiKorea.test.ts`.
- `src/lib/romaji/mandarin.ts` — mesin pinyin (`buatRomanizerMandarin`,
  `muatDataMandarin`). Urutan pembacaan: `BACAAAN_BAWAAN` → `kecuali` → Unihan →
  CC-CEDICT; kata dan kecuali diperlakukan sama dalam longest-match; lookahead
  negasi; `KATA_DI` untuk 的 dì. Default 一/不 nada asli, 谁 `shéi` (opsi
  `varianShei: "shui"`), 多少 `duōshao` (kecuali sebelum 有), 得 netral berdiri
  sendiri, 着/过/们 hanya digabung bila suku netral (`/5$/`). Jangan menyetel ke
  set tahan.
- `src/lib/opsiMandarin.ts` — opsi Mandarin (`gayaNada`, `sandhi`, `kapitalAwal`,
  `varianShei`), localStorage `kasetlyric:opsi-mandarin`,
  `VERSI_SKEMA_OPSI_MANDARIN = 2`. Sandhi mati secara bawaan.
- `src/lib/mandarin/{konstanta,pesan,contoh}.ts` — URL, nama cache, ukuran
  mentah/gzip, protokol Worker, dan contoh statis panel opsi (dijaga unit test
  terhadap mesin).
- `src/worker/mandarin.worker.ts` — unduh, Cache Storage, `JSON.parse`,
  `muatDataMandarin`, romanisasi; semua di Worker. `public/data-mandarin/` berisi
  `pinyin.json` (3.287.892 B), `README.md`, `LICENSE`.
- `scripts/siapkan-data-mandarin.mjs` — builder manual data pinyin (pin SHA-256
  Unihan 18.0.0 dan CC-CEDICT 2026-12-15), tidak pernah dipanggil build/predev.
- `tests/mandarin.test.ts`, `tests/golden-mandarin.test.ts`,
  `tests/golden/mandarin-ambang.json` (88/97 longgar/suku untuk set tahan,
  tahan 2, tahan 3, dan modern). Set Mandarin yang **independen** hanya
  `mandarin-tahan-4.jsonl` (56 baris / 421 suku kata, ditulis dan di-commit di
  `3909ab4` sebelum diukur; tanpa ambang, 98,6% suku / 92,9% longgar / 58,9%
  baris). Tahan (24 baris), tahan 2 (22 baris), modern (24 baris), pengembangan
  (24 baris), dan sampel lirik dev (220 baris) **sudah dipakai menyetel (bukan
  independen)**; tahan 3 (42 baris) bukan independen penuh karena aturan
  `e48a63f` sebagian dipicu kegagalannya. Angka 100% pada tahan, tahan 2, dan
  modern bukan angka independen. Sebelum/sesudah perbaikan (baris / longgar /
  suku): tahan 50,0/91,7/98,5 → 58,3/100,0/100,0; tahan 2 40,9/95,5/99,3 →
  45,5/100,0/100,0; modern 70,8/95,8/99,4 → 70,8/100,0/100,0; tahan 3
  26,2/66,7/94,4 (`ade9bd0`) → 40,5/90,5/98,8. Akurasi bacaan (suku kata) bukan
  akurasi ejaan spasi pinyin resmi (正词法). Pemicu tiap aturan ada di
  `docs/SUMBER-GOLDEN-MANDARIN.md` §9.
- `src/lib/opsiGaya.ts` — opsi gaya + localStorage (`kasetlyric:opsi-gaya`,
  `VERSI_SKEMA_OPSI`).
- `src/lib/tema.ts` — tema (`sistem`/`gelap`/`terang`, kunci
  `kasetlyric:tema`) dan grid latar (`kasetlyric:grid`). `WARNA_TEMA`
  menyuplai `theme-color`.
- `src/lib/i18n/id.ts` — bentuk kamus teks; sumber kebenaran tipe. `en.ts`
  bertipe sama, jadi kunci yang hilang gagal di typecheck. `index.ts` memuat
  deteksi bahasa (`id*` → Indonesia, lainnya English) dan `isi`/`jamak`;
  `konteks.tsx` menyediakan `useTeks()`. Jangan menulis string UI di komponen.
  Kunci halaman baru masuk ke `beranda`, `bahasa`, `halaman`, dan
  `unduh.namaFile`.
- `src/components/Segmen.tsx` — kontrol tersegmentasi `radiogroup` untuk tema
  dan bahasa di header.
- `src/lib/namaBerkas.ts` — satu-satunya tempat pembentukan nama unduhan:
  `sanitasiNama` (NFKC, karakter terlarang → spasi, batas 80/60/120, nama
  perangkat Windows), `namaLrc`, `namaDariSuntingan`, `namaZip`, `namaUnik`,
  serta `NAMA_ZIP_ROMAJI`/`NAMA_ZIP_ROMAJA`/`NAMA_ZIP_PINYIN`/`NAMA_ZIP_LIRIK`/`NAMA_CADANGAN`.
- `src/styles/tokens.css` — palet dan skala huruf, disalin dari
  `crates/kaset-desktop/src/theme.rs` proyek Kaset. `global.css` memuat tata
  letak: tiga kolom ≥1000px; kolom kiri sticky, dibatasi
  `max-height: calc(100vh - var(--s-4) * 2)`, bisa digulir sendiri. Di bawah
  1000px panel menumpuk dan panel unduh menempel di bawah
  (`env(safe-area-inset-bottom)`).
- `tests/golden.test.ts` — tiga set, ambang CI, penulis `docs/AKURASI.md`.
- `tests/golden-korea.test.ts` — tujuh set Korea (pengembangan, terpisah, tahan,
  tahan 2, tahan 3, tahan 4, modern), menggabungkan baris `ragu` ke tabel
  laporan, penulis `docs/AKURASI-KOREA.md`.
- `tests/rute.test.ts`, `tests/lirikSinkron.test.ts`, `tests/namaBerkas.test.ts`
  — rute, penyaringan lirik bersinkron, dan aturan nama berkas.

Dokumen pendukung: `docs/ARCHITECTURE.md`, `docs/DESIGN.md`,
`docs/LIMITATIONS.md`, `docs/AKURASI.md`, `docs/AKURASI-KOREA.md`,
`docs/AKURASI-MANDARIN.md`, `docs/SUMBER-GOLDEN-KOREA.md`,
`docs/SUMBER-GOLDEN-MANDARIN.md`, `docs/PERIKSA-PENUTUR-KOREA.md`.

## Keputusan yang sudah dikunci

- Analyzer `lindera-wasm@7.0.0` (MIT), kamus UniDic 2.1.2.
- Akurasi set terpisah 100%/100% (ambang CI 95/97), set tahan 96,0% baris /
  99,1% kata, set pengembangan 100%. Sisa salah yang diketahui: `雪景色` →
  `yuki keshiki` (rendaku), terdokumentasi di `docs/LIMITATIONS.md`.
- Hepburn tradisional di sini hanya berbeda pada `ン` sebelum b/m/p (`m` vs `n`).
  Jangan mengklaim perbedaan lain.
- Vokal panjang hanya berlaku pada `ー` dari bacaan kamus; `おはよう` tetap
  `ohayou` di semua gaya.
- `っち` ditulis `tchi`, bukan `cchi`.
- `RE_JEPANG` mencakup `\u3005-\u3007` (々〆〇) — jangan disempitkan, `日々`
  harus teranalisis.
- Contoh di panel opsi gaya dihitung dengan mesin yang sama (`kanaKeRomaji`),
  bukan teks statis.
- Spasi per kata dan kapital awal baris adalah opsi tampilan, bukan kebenaran
  bacaan; akurasi dihitung tanpa spasi.
- Bahasa bawaan English; hanya tag peramban `id*` yang memilih Indonesia.
  Pilihan manual disimpan di `kasetlyric:bahasa` dan menang atas deteksi.
- Tema bawaan `sistem`. Palet dari `theme.rs`, bukan `docs/DESIGN-ENDFIELD.md`
  yang sudah tertinggal. Kuning tidak pernah jadi warna teks di tema terang
  (`--accent-text`).
- Nama unduhan selalu `Judul - Artis.lrc` dengan sumber berurutan: hasil LRCLIB
  → `[ti:]`/`[ar:]` → nama berkas unggahan → `KasetLyric`. Di halaman Jepang
  metadata diromankan lebih dulu; bila romanisasi gagal, teks asli yang sudah
  dibersihkan dipakai — unduhan tidak boleh gagal karena nama.
- Karakter terlarang di nama diganti **spasi**, bukan dihapus, dan NFKC
  dijalankan lebih dulu. Test lama yang mengharapkan `"abcdefg"` sudah diubah.
- Nama zip: satu dokumen → nama `.lrc` yang sama dengan akhiran `.zip`; batch
  Jepang `KasetLyric-romaji.zip`; batch Korea `KasetLyric-romaja.zip`; batch
  Mandarin `KasetLyric-pinyin.zip`; batch Inggris `KasetLyric-lirik.zip`.
- Halaman Inggris mengunduh **byte mentah** yang tersimpan, bukan hasil
  `rakitLrc` — timestamp tidak boleh ditulis ulang. Dikunci
  `tests/lirikSinkron.test.ts`. Halaman Jepang, Korea, dan Mandarin memakai
  `rakitLrc` karena isi barisnya diganti romaji/pinyin.
- Penyaringan lirik bersinkron hanya di halaman Inggris. Halaman Jepang, Korea,
  dan Mandarin tetap menerima lirik polos karena romanisasi berguna untuk teks
  apa pun.
- Korea memakai Revised Romanization (국어의 로마자 표기법, 2000), huruf kecil,
  spasi sumber dipertahankan, aturan lintas spasi **mati** secara bawaan.
  경음화 tidak ditulis. Aturan ㅎ mengikuti 표준 발음법 제12항: 받침 [ㄷ]
  (ㅅ/ㅆ/ㅈ/ㅊ/ㅌ/ㄷ) + ㅎ → ㅌ (`못해` motae), ㄵ + 히 → ㄴㅊ (`앉히다`
  anchida), ㅎ + ㅅ → ㅆ (`닿소` dasso), ㅎ(ㄶ/ㅀ) + 모음 어미 → ㅎ lenyap tanpa
  menggandakan ㄹ (`싫어` sireo). Kebijakan **Opsi A** untuk `-해/-했/-하`
  (diterapkan, lihat `docs/KEBIJAKAN-KOREA-HA.md`): bentuk **용언** setelah
  받침 ㄱ/ㅂ-family mengaspirasikan ㅎ menjadi 거센소리 dan ditulis **tanpa `h`**
  (`가득해` gadeukae, `시작해` sijakae, `축하해` chukahae, `대답해` daedapae),
  bukan "ㅎ luluh". Bunyinya `ASPIRASI_KE_HA` di `atur()`, hanya untuk vokal
  ㅏ/ㅐ dan bukan `tetapH`. **체언** tetap menulis `h` lewat `NOMINA_TETAP_H`
  (daftar kecil 28 stem + `tandaiNominaTetapH`; sisa diawali konjugasi `하, 한,
  할, 함, 합, 해, 했, 드리, 드려, 드릴, 받` dianggap 용언, `한테/한테서` tetap
  partikel): `축하` chukha, `묵호` mukho, `집현전` jiphyeonjeon, `역할`
  yeokhal, `입학` iphak. Nomina di luar daftar yang aksaranya mirip akan ikut
  diaspiarsikan — tambahkan ke daftar bila ditemukan. Hanya ㄴ/ㄹ 첨가, kata
  majemuk ㄴ+ㄹ, dan ㅎ awal morfem yang lewat `data/overrides-korea.json`;
  nama diri tidak punya logika khusus.
- Ambang golden Korea **95/95**, diisi tangan, bukan pembekuan otomatis, dan
  berlaku untuk terpisah (22), tahan 2 (32), tahan 3 (41), tahan 4 (38), serta
  modern (50 dihitung dari 52). Set tahan tidak dipakai menyetel aturan. Baris
  yang bacaannya belum terverifikasi wajib `ragu: true` di
  `korea-perlu-diperiksa.jsonl` (9 baris) atau di `korea-modern.jsonl` (2
  baris), tidak dihitung, dan ikut `docs/PERIKSA-PENUTUR-KOREA.md` (11 ragu).
  Set sastra memakai ejaan lama yang sudah diperbarui; angka set itu tidak
  mewakili lirik modern, dan angka modern dilaporkan sebagai rentang (100,0%
  dihitung = 50/50 baris, 102/102 kata; terburuk 50/52 = 96,2% baris, 102/108 =
  94,4% kata; terbaik 52/52 = 100,0%; 108/108 = 100,0%), bukan satu angka.
  Set tahan 3 dan 4 dihitung terpisah; `korea-tahan-4.jsonl` adalah pengukuran
  bersih untuk Opsi A, sedangkan tahan 3 sempat dilihat (`야속한`).
- Halaman Korea punya chunk sendiri (`HalamanKorea`) dan mesinnya sinkron di UI.
  Jangan menambahkan Worker/kamus/jaringan ke sana; `uji:browser` memastikan
  `#/ko` memuat nol sumber berat.
- Mandarin: label "Pinyin" (bukan "romaji"), nama berkas selalu memakai pinyin
  tanpa nada (`gayaNada: "tanpa"`) sementara isi lirik mengikuti opsi nada; data
  CC-BY-SA 4.0 (CEDICT) + Unicode License V3 (Unihan), atribusi di footer;
  `pinyin.json` tidak diunduh build dan tidak diminta rute lain; dialog ukuran
  menyebut angka mentah (3,3 MB) dan gzip (1,3 MB); tanpa dependensi baru.
- Suntingan nama berkas bertahan sampai sumber lirik berganti; mengganti mode
  keluaran tidak menyentuhnya; kolom kosong kembali ke nama otomatis.
- Ambang tata letak tiga kolom **1000px** (bukan 1024px). Di bawahnya panel unduh
  menempel di bawah layar.
- `uji:browser` memakai selektor id/kelas, bukan teks tombol, dan memeriksa
  nama unduhan lewat `HTMLAnchorElement.prototype.click` yang dicegat. Skrip ini
  juga memastikan `#/`, `#/en`, `#/ko`, dan `#/zh` memuat **nol** permintaan ke
  kamus/WASM/skrip Worker dan **nol** permintaan data pinyin (dihitung lewat
  `Network.requestWillBeSent` CDP, termasuk sesi Worker via
  `Target.setAutoAttach`), sementara `#/ja` memuat sumber berat, lalu menjalankan
  alur Korea, Mandarin (dialog → setuju → satu unduhan → `yekong - xingxing.lrc`,
  kunjungan kedua tanpa dialog, ukur 4x CPU), dan Jepang.
- Jangan mengubah mesin romanisasi, kamus, `data/`, `tests/golden/`, atau logika
  `src/worker/` saat mengerjakan halaman. `npm run evaluasi` harus tetap sama.
- **Panah dan ikon tidak pernah diketik sebagai karakter.** Remah "Beranda" memakai
  `src/components/RemahBeranda.tsx` (SVG inline, `aria-hidden`). Alasannya nyata:
  `←` di `HalamanBahasa.tsx` pernah jadi dua huruf beraksen plus karakter kendali
  karena berkasnya ditulis ulang lewat `Get-Content` tanpa `-Encoding`.
- `tests/encoding.test.ts` memindai `src/` untuk BOM, mojibake, U+FFFD, dan
  kendali C1. Kalau test ini gagal, jangan tambal teksnya — cari berkas yang
  ditulis alat yang salah baca encoding.

## Deploy

Push ke `main` memicu `.github/workflows/pages.yml`: `npm ci` → `npm run kamus`
→ lint → test → build dengan `VITE_BASE=/kasetlyric/` → unggah artefak Pages.
Kamus diunduh saat build, tidak pernah masuk repo. Pages memakai
`build_type=workflow`.

```powershell
git push
gh run list --limit 3
gh run watch <id> --exit-status
```

## Jebakan lingkungan (Windows / PowerShell)

- Output konsol merusak CJK. Verifikasi isi berkas lewat alat baca berkas atau
  `node -e`, jangan lewat `Get-Content` yang ditampilkan ke konsol.
- Jangan pakai `Add-Content`/`Set-Content` untuk berkas berisi CJK.
- **Jangan pernah menulis ulang berkas dengan `Get-Content … | Set-Content`.**
  `Get-Content` tanpa `-Encoding` membaca UTF-8 sebagai ANSI (cp1252), dan
  `Set-Content -Encoding utf8` menambahkan BOM. Itu yang membuat `←` di
  `HalamanBahasa.tsx` dan tanda pisah `—` rusak tanpa terlihat di diff. Untuk
  menyunting berkas non-ASCII, pakai alat edit, atau skrip Node dengan
  `fs.readFileSync(f, "utf8")` / `fs.writeFileSync(f, s, "utf8")`. Jangan lewat
  redirect atau `Out-File` bawaan PowerShell.
- `Select-Object -First` mematikan pipeline lebih awal; jangan dipakai di tengah
  skrip panjang yang masih perlu jalan.
- PowerShell kadang melaporkan exit code 1 palsu untuk `git push` karena output
  progress masuk ke stderr. Cek hasil sebenarnya lewat `git log`/`gh run list`.
- Node v22.17.0, npm 10.9.2.
- Peringatan CI "Node.js 20 is deprecated" dari action pihak ketiga bersifat
  kosmetik.
- `npm audit` melaporkan 7 kerentanan moderat di rantai dev; belum ditangani.

## Riwayat

Seluruh riwayat pengembangan ada di `git log` (commit berbahasa Indonesia dengan
badan penjelasan). Commit terakhir saat handoff: lihat `git log --oneline -1`.
