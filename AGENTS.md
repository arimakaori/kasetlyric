# AGENTS.md — KasetLyric

Panduan untuk sesi OpenCode yang bekerja di repo ini. Baca ini dulu sebelum
menyentuh apa pun.

## Apa ini

Pengubah lirik Jepang `.lrc` menjadi romaji berbasis UniDic, berjalan penuh di
browser. Tanpa backend, tanpa akun, tanpa telemetri, tanpa basis data lirik.
Lirik hanya ada di memori tab dan hilang saat tab ditutup.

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
   `npm test`, `npm run build` harus hijau. Laporkan jujur yang tidak dijalankan.
6. Jangan menyimpan lirik berhak cipta di repo. Golden set memakai kalimat
   sintetis atau potongan pendek.
7. Jangan mengklaim akurasi 100%. Angka ada di `docs/AKURASI.md`, dihasilkan
   `npm run evaluasi`.

## Perintah

```powershell
npm ci                  # pasang dependensi
npm run dev             # vite dev, kamus disiapkan lewat predev
npm run build           # tsc --noEmit && vite build
npm run typecheck       # tsc --noEmit
npm run lint            # eslint .
npm test                # vitest run (semua test)
npm run evaluasi        # golden test saja + tulis docs/AKURASI.md
npm run uji:browser     # uji asap Chrome via CDP, butuh dev server jalan
npm run format:write    # prettier
```

Uji asap ke situs publik:

```powershell
node scripts/uji-browser.mjs --url https://arimakaori.github.io/kasetlyric/
```

## Arsitektur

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
- `src/lib/opsiGaya.ts` — opsi gaya + localStorage (`kasetlyric:opsi-gaya`,
  `VERSI_SKEMA_OPSI`).
- `src/lib/tema.ts` — tema (`sistem`/`gelap`/`terang`, kunci
  `kasetlyric:tema`) dan grid latar (`kasetlyric:grid`). `WARNA_TEMA`
  menyuplai `theme-color`.
- `src/lib/i18n/id.ts` — bentuk kamus teks; sumber kebenaran tipe. `en.ts`
  bertipe sama, jadi kunci yang hilang gagal di typecheck. `index.ts` memuat
  deteksi bahasa (`id*` → Indonesia, lainnya English) dan `isi`/`jamak`;
  `konteks.tsx` menyediakan `useTeks()`. Jangan menulis string UI di komponen.
- `src/components/Segmen.tsx` — kontrol tersegmentasi `radiogroup` untuk tema
  dan bahasa di header.
- `src/lib/namaBerkas.ts` — nama unduhan `Judul - Artis.lrc`; `sanitasiNama`
  membuang karakter terlarang, nama perangkat Windows, dan memotong panjang.
- `src/app/App.tsx` — `App` (state tema/bahasa/grid + penyedia teks) dan
  `IsiAplikasi` (orkestrasi unggah/tempel/cari, LRCLIB, batch `.zip`, unduhan).
- `src/styles/tokens.css` — palet dan skala huruf, disalin dari
  `crates/kaset-desktop/src/theme.rs` proyek Kaset. `global.css` memuat tata
  letak: tiga kolom ≥1024px; kolom kiri sticky, dibatasi
  `max-height: calc(100vh - var(--s-4) * 2)`, bisa digulir sendiri.
- `tests/golden.test.ts` — tiga set, ambang CI, penulis `docs/AKURASI.md`.

Dokumen pendukung: `docs/ARCHITECTURE.md`, `docs/DESIGN.md`,
`docs/LIMITATIONS.md`, `docs/AKURASI.md`.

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
- Nama unduhan selalu `Judul - Artis.lrc` dengan metadata diromankan lebih
  dulu. Bila romanisasi nama gagal, teks asli yang sudah dibersihkan dipakai —
  unduhan tidak boleh gagal karena nama.
- `uji:browser` memakai selektor id/kelas, bukan teks tombol, dan memeriksa
  nama unduhan lewat `HTMLAnchorElement.prototype.click` yang dicegat.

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
