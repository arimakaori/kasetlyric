# DESIGN — KasetLyric

> Arah visual: terminal industri, sama keluarganya dengan Kaset. Token diambil
> dari `crates/kaset-desktop/src/theme.rs` proyek Kaset (lisensi MIT) — bukan
> dari `docs/DESIGN-ENDFIELD.md` yang sudah tertinggal dari kode — lalu
> disesuaikan untuk kebutuhan situs ini. KasetLyric **bukan** produk resmi Kaset
> dan tidak berafiliasi dengan pemiliknya.
>
> Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi dengan
> pihak mana pun. Ikon Kaset dipakai dengan izin pemiliknya dan dicatat di
> `NOTICE`. Font memakai paket OFL; tidak ada aset lain milik pihak lain.

## 1. Karakter

**Kata kunci:** industrial · taktis · bersih · presisi · terminal.

- Hitam, putih/abu kertas, satu aksen kuning. Hemat warna, kontras tajam.
- Garis 1px, grid halus, penanda sudut, label mono kecil.
- Sudut dipotong (chamfer), tanpa radius besar, tanpa bayangan lembut.
- Informasi disusun seperti data: indeks nomor, label mono, angka besar.
- Dekorasi hanya di tepi dan kepala panel, tidak menimpa konten.

## 2. Token

Nilai lengkap ada di `src/styles/tokens.css`; di bawah ini intinya.

```css
:root,
:root[data-tema="gelap"] {
  --bg: #0c0d10;
  --panel: #14161b;
  --panel-2: #1b1e25;
  --panel-3: #232730;
  --ink: #f2f3f6;
  --ink-muted: #949ba6;
  --ink-dim: #5c626e;
  --line: rgba(255, 255, 255, 0.071);
  --line-strong: rgba(255, 255, 255, 0.141);

  --accent: #f2da24;         /* hanya latar, garis, ikon */
  --accent-soft: rgba(242, 218, 36, 0.122);
  --accent-ink: #0c0d10;     /* teks di atas --accent */
  --accent-text: #f2da24;    /* teks beraksen */
  --danger: #f05252;
  --ok: #4ade80;

  --seg-fill: #f2da24;       /* butir segmen aktif */
  --seg-ink: #0c0d10;
  --grid: rgba(255, 255, 255, 0.055);
}

:root[data-tema="terang"] {
  --bg: #f3f2ec;
  --panel: #ffffff;
  --panel-2: #e8e6dd;
  --panel-3: #dfddd2;
  --ink: #12141a;
  --ink-muted: #535865;
  --ink-dim: #858b97;
  --line: rgba(12, 13, 16, 0.078);
  --line-strong: rgba(12, 13, 16, 0.161);

  --accent: #e2c200;
  --accent-soft: rgba(226, 194, 0, 0.161);
  --accent-ink: #111318;
  --accent-text: #6b5300;    /* amber gelap: kuning gagal kontras di kertas */
  --danger: #d93838;
  --ok: #2f8f4e;

  --seg-fill: #12141a;       /* isi segmen memakai tinta, bukan kuning */
  --seg-ink: #ffffff;
  --grid: rgba(12, 13, 16, 0.067);
}

:root {
  --font-display: "Barlow Condensed", "Oswald", system-ui, sans-serif;
  --font-body: "IBM Plex Sans", "Inter", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;

  --t-label: 11px; --t-meta: 12px; --t-body: 13px;
  --t-judul: 15px; --t-kepala: 20px; --t-display: 28px;

  --s-1: 4px;  --s-2: 8px;  --s-3: 12px; --s-4: 16px;
  --s-6: 24px; --s-8: 32px; --s-12: 48px;

  --grid-sel: 24px;          /* grid latar, sama dengan aplikasi */
  --cut-sm: 6px; --cut-md: 8px; --r-micro: 2px;

  --t-fast: 120ms; --t-base: 180ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);

  --panel-kiri-w: 340px;
  --panel-unduh-w: 240px;
  --header-h: 56px;
}
```

Aturan kontras: kuning **hanya** sebagai latar (teks `--accent-ink`) atau
garis/ikon kecil. Teks beraksen memakai `--accent-text`, yang di tema terang
berupa amber gelap. Isi segmen aktif memakai `--seg-fill` + `--seg-ink`, jadi di
tema terang yang aktif adalah tinta hitam, bukan kuning. Teks muted harus lolos
WCAG AA terhadap `--bg` dan `--panel`.

Tema: `SISTEM | GELAP | TERANG` di header, bawaan `SISTEM`, disimpan di
`localStorage` (`kasetlyric:tema`). Tema efektif dan `theme-color` diterapkan
sebelum render pertama oleh skrip kecil di `index.html`, jadi tidak ada kedipan.
Grid latar bisa dimatikan (`kasetlyric:grid`).

## 3. Tipografi

Skala dari aplikasi: **11 / 12 / 13 / 15 / 20 / 28 px**. 11 px adalah batas bawah
dan hanya untuk label mono.

| Peran | Font | Gaya |
| --- | --- | --- |
| Judul seksi, angka besar | `--font-display` | HURUF BESAR, 600–700, `letter-spacing: 0.02em` |
| Teks isi, baris lirik | `--font-body` | 400/500, 13px |
| Label teknis, waktu, metadata | `--font-mono` | 11–12px, HURUF BESAR, `letter-spacing: 0.08em` |
| Romaji hasil | `--font-body` | 500, 15px, warna `--ink` |
| Teks asli Jepang | `--font-body` | 400, 13px, warna `--ink-muted` |

Font di-self-host (`@fontsource/barlow-condensed`, `@fontsource/ibm-plex-sans`,
`@fontsource/ibm-plex-mono` — semuanya OFL): 400/500/600 untuk sans, 400/500/600
untuk mono, 600/700 untuk display. Tanpa CDN.

## 4. Tata letak

Dua panel seperti Kaset, dengan kepala bernomor:

```
01 / UNGGAH                 02 / PRATINJAU                       03 / UNDUH
┌──────────────┐  ┌──────────────────────────────────────────┐  ┌──────────┐
│ CARI         │  │ 00:12  nee, moshimo subete ...           │  │ MODE     │
│ UNGGAH       │  │        nee, moshimo subete nagesute...   │  │ UNDUH    │
│ OPSI GAYA    │  │ 00:18  ...                               │  │ .LRC     │
│ PENGATURAN   │  │                                          │  │          │
└──────────────┘  └──────────────────────────────────────────┘  └──────────┘
```

- Desktop ≥ 1024px: tiga kolom (kiri 340px, tengah fleksibel, kanan 240px).
  Kolom kiri menempel saat halaman digulir, tetapi dibatasi setinggi layar dan
  bisa digulir sendiri — tanpa itu panel opsi dan kamus di bawahnya tidak
  pernah terjangkau selama pratinjau masih panjang.
- 720–1023px: dua kolom; panel unduh pindah ke bawah dan selebar layar.
- < 720px: satu kolom bertumpuk. Header turun ke dua-tiga baris: merek, lalu
  segmen tema, lalu segmen bahasa dan tombol grid. Tidak ada elemen yang
  memaksa lebar melebihi layar (diperiksa sampai 320px).
- Ukuran huruf, jarak, dan tinggi kontrol tidak mengecil di ponsel; hanya kolom
  yang berubah. Segmen di ponsel naik ke 40px agar nyaman disentuh.

Header situs: ikon Kaset 28px di kotak bergaris (tautan ke atas), nama
`KASETLYRIC` (display) + versi (mono), indikator kamus (`KAMUS: SIAP`), segmen
`SISTEM | GELAP | TERANG`, segmen `ENGLISH | INDONESIA`, dan tombol `GRID`.
Di bawah 900px label kamus disembunyikan karena panel 01.2 memuat informasi yang
sama, sehingga header muat satu baris.

## 5. Komponen

**Panel chamfer** (kartu, panel opsi):

```css
.panel {
  background: var(--panel);
  border: 1px solid var(--line);
  clip-path: polygon(
    var(--cut-md) 0, 100% 0,
    100% calc(100% - var(--cut-md)),
    calc(100% - var(--cut-md)) 100%,
    0 100%, 0 var(--cut-md)
  );
}
```

**Penanda sudut** pada panel pratinjau (dekoratif, `aria-hidden`):

```css
.bracketed { position: relative; }
.bracketed::before, .bracketed::after {
  content: ""; position: absolute; width: 10px; height: 10px;
  border: 1.5px solid var(--line-strong); pointer-events: none;
}
.bracketed::before { top: 0; left: 0; border-right: 0; border-bottom: 0; }
.bracketed::after  { right: 0; bottom: 0; border-left: 0; border-top: 0; }
```

**Tombol**

- Utama (`UNDUH .LRC`, `ROMANISASI`): blok kuning chamfer, teks hitam kapital
  11px mono, min 44×44. Hover: `box-shadow: 3px 3px 0 var(--line-strong)`.
- Sekunder: outline 1px `--line-strong`, transparan; hover: latar `--ink`,
  teks `--bg`.
- Redup (`k-btn-quiet`): garis putus-putus, teks muted.
- Semua tombol `:active` bergeser `translate(1px, 1px)`.

**Input**

- Tinggi 44px, border 1px `--line-strong` dengan tepi kiri 3px, radius 2px.
- Fokus: tepi kiri jadi `--accent` + `box-shadow: inset 0 -2px 0 var(--accent)`.

**Kontrol tersegmentasi** (`src/components/Segmen.tsx`)

- Kotak bergaris dengan butir berbagi tepi; butir aktif memakai `--seg-fill` dan
  `--seg-ink`, bukan kuning di tema terang.
- Semantik `radiogroup`: panah kiri/kanan/atas/bawah memindah pilihan, `Home`
  dan `End` melompat ke ujung, Tab hanya berhenti di pilihan aktif.
- Dipakai dua kali di header: tema dan bahasa.

**Contoh opsi gaya**

- Tiap pilihan (sistem, vokal panjang, partikel) menampilkan contoh dari mesin
  yang sama, bukan teks statis: `しんぶん → shinbun (modifikasi) · shimbun
  (tradisional)`.
- Pilihan aktif ditebalkan, yang lain diredupkan. Contoh berubah begitu pilihan
  diganti, tanpa tombol terapkan.
- Tujuannya menjawab "apa dampaknya" tanpa harus mencoba lalu membandingkan
  hasil sendiri.

**Baris lirik** (pratinjau)

- Grid: `72px minmax(0,1fr)` — waktu mono di kiri, isi di kanan.
- Baris aktif: latar `--accent`; teks asli, romaji, waktu, dan lencana semuanya
  memakai `--accent-ink` supaya terbaca di atas kuning. Tanpa animasi kedip.
- Hover: latar `--panel-2`, garis kuning 3px di tepi kiri.
- Romaji bisa diklik → berubah jadi input inline (border bawah kuning).
- Baris hasil edit manual diberi penanda `DIEDIT` (label mono kecil).

**Lencana status**

| Lencana | Warna | Arti |
| --- | --- | --- |
| `SIAP` | `--ok` | Baris berhasil diromanisasi |
| `LEWAT` | `--ink-muted` | Baris Latin, dibiarkan |
| `DIEDIT` | `--accent` | Hasil suntingan pengguna |
| `GAGAL` | `--danger` | Analyzer tidak bisa memproses |

Bentuk: kotak 1px, teks mono 11px, huruf kapital, `letter-spacing: 0.06em`,
radius 2px.

**Progres kamus** (unduh pertama)

- Bar bersegmen: 20 kotak, terisi kuning sesuai persen; label mono
  `MENGUNDUH KAMUS · 62% · 27,4 / 44,2 MB`.
- Fase ditulis eksplisit: `MENGUNDUH` → `MENGEKSTRAK` → `MENYIMPAN` → `SIAP`.
- Tanpa spinner bulat. Gagal: strip `--danger` + tombol `COBA LAGI`.

**Strip hazard** (6px, hanya untuk peringatan keras seperti kamus gagal dimuat).

**Empty state**: `TIDAK ADA BARIS / STANDBY` + satu aksi utama.

## 6. Gerak

- 120–180 ms, `--ease`, tanpa bounce.
- Panel muncul dengan wipe/slide pendek; label muncul bertahap (stepped).
- Baris aktif berpindah tanpa animasi posisi (lompat), hanya warna.
- `prefers-reduced-motion: reduce` mematikan wipe, kedip, dan transisi.

## 7. Aksesibilitas

- Semua kontrol punya label ARIA; input waktu/teks punya `<label>` tersembunyi.
- Navigasi keyboard penuh: Tab berurutan, `Enter` untuk mulai romanisasi,
  `Esc` menutup editor baris.
- Fokus terlihat: outline 2px `--line-strong` + `outline-offset: 2px`.
- Area sentuh minimal 44×44 meski tampak tipis; butir segmen 40px di ponsel.
- Status tidak hanya lewat warna: selalu ada teks (`SIAP`, `GAGAL`).
- Teks utama 13px; label mono 11px hanya metadata. Tidak ada huruf di bawah 11px.
- Editor baris memakai `<textarea>` dengan `aria-label` yang menyebut nomor baris.
- `<html lang>` dan judul dokumen mengikuti bahasa aktif; label tombol ikut
  berganti tanpa memuat ulang halaman.

## 8. Nada teks UI

- Dua bahasa: Indonesia (`id.ts`) dan English (`en.ts`). Bentuk kamus ditulis di
  `id.ts`; `en.ts` bertipe sama sehingga kunci yang hilang gagal di typecheck.
- Label kapital pendek: `UNGGAH`, `CARI`, `ROMANISASI`, `UNDUH .LRC`.
- Pesan galat ringkas dan manusiawi, tanpa kode status mentah:
  `Kamus gagal diunduh. Periksa koneksi lalu coba lagi.`
- Tanpa emoji. Tanpa tanda seru berlebihan.
- Istilah konsisten dengan Kaset: `CARI`, `PENGATURAN`, `PRATINJAU`.
