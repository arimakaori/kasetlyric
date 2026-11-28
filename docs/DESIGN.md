# DESIGN — KasetLyric

> Arah visual: terminal industri, sama keluarganya dengan Kaset. Token di bawah
> diadaptasi dari `docs/DESIGN-ENDFIELD.md` proyek Kaset-E (lisensi MIT) dan
> disesuaikan untuk kebutuhan situs ini. KasetLyric **bukan** produk resmi Kaset
> dan tidak berafiliasi dengan pemiliknya.
>
> Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi dengan
> pihak mana pun. Tidak ada logo, ikon, font, atau aset milik pihak lain.

## 1. Karakter

**Kata kunci:** industrial · taktis · bersih · presisi · terminal.

- Hitam, putih/abu kertas, satu aksen kuning. Hemat warna, kontras tajam.
- Garis 1px, grid halus, penanda sudut, label mono kecil.
- Sudut dipotong (chamfer), tanpa radius besar, tanpa bayangan lembut.
- Informasi disusun seperti data: indeks nomor, label mono, angka besar.
- Dekorasi hanya di tepi dan kepala panel, tidak menimpa konten.

## 2. Token

```css
:root,
:root[data-theme="light"] {
  --bg: #e8e8e2;
  --panel: #f4f4ef;
  --panel-2: #dadad3;
  --ink: #111111;
  --ink-muted: #55554f;
  --line: rgba(17, 17, 17, 0.14);
  --line-strong: #111111;

  --accent: #ffe600;
  --accent-ink: #111111;
  --danger: #e5372e;
  --ok: #2f8f4e;

  --grid: rgba(17, 17, 17, 0.05);
  --accent-dim: rgba(17, 17, 17, 0.1);
  --accent-edge: rgba(255, 230, 0, 0.55);
}

:root[data-theme="dark"] {
  --bg: #0f1011;
  --panel: #171819;
  --panel-2: #212325;
  --ink: #eeeee8;
  --ink-muted: #b3b3ac;
  --line: rgba(238, 238, 232, 0.16);
  --line-strong: #eeeee8;

  --accent: #ffe600;
  --accent-ink: #111111;
  --danger: #ff5c52;
  --ok: #4cc27a;

  --grid: rgba(238, 238, 232, 0.05);
  --accent-dim: rgba(255, 230, 0, 0.14);
  --accent-edge: rgba(255, 230, 0, 0.7);
}

:root {
  --font-display: "Barlow Condensed", "Oswald", system-ui, sans-serif;
  --font-body: "IBM Plex Sans", "Inter", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;

  --s-1: 4px;  --s-2: 8px;  --s-3: 12px; --s-4: 16px;
  --s-6: 24px; --s-8: 32px; --s-12: 48px;

  --cut-sm: 6px; --cut-md: 12px; --cut-lg: 20px;

  --t-fast: 120ms; --t-base: 180ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);

  --panel-kiri-w: 340px;
  --header-h: 56px;
}
```

Aturan kontras: kuning **hanya** sebagai latar (teks hitam) atau garis/ikon kecil
di atas gelap. Jangan teks kuning di atas latar terang. Teks muted harus lolos
WCAG AA terhadap `--bg` dan `--panel`.

Tema default mengikuti `prefers-color-scheme`, bisa ditimpa tombol di header
(disimpan di `localStorage`).

## 3. Tipografi

| Peran | Font | Gaya |
| --- | --- | --- |
| Judul seksi, angka besar | `--font-display` | HURUF BESAR, 600–700, `letter-spacing: 0.02em` |
| Teks isi, baris lirik | `--font-body` | 400/500, 15px |
| Label teknis, waktu, metadata | `--font-mono` | 11–12px, HURUF BESAR, `letter-spacing: 0.08em` |
| Romaji hasil | `--font-body` | 500, 15–16px, warna `--ink` |
| Teks asli Jepang | `--font-body` | 400, 13px, warna `--ink-muted` |

Font di-self-host (`@fontsource/barlow-condensed`, `@fontsource/ibm-plex-sans`,
`@fontsource/ibm-plex-mono` — semuanya OFL). Tanpa CDN.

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
- 720–1023px: dua kolom; panel unduh pindah ke bawah pratinjau.
- < 720px: satu kolom bertumpuk; panel kiri jadi bagian yang bisa dilipat,
  aksi utama menempel di bawah (sticky).

Header situs: nama `KASETLYRIC` (display, mono kecil untuk versi), indikator
status kamus (`KAMUS: SIAP` / `KAMUS: 62%`), tombol tema.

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

- Tinggi 44px, border 1px `--line-strong` dengan tepi kiri 3px.
- Fokus: tepi kiri jadi `--accent` + `box-shadow: inset 0 -2px 0 var(--accent)`.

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
- Baris aktif: latar `--accent` dengan teks `--accent-ink` untuk teks asli,
  romaji tetap `--ink` di baris kedua. Tanpa animasi kedip.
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

Bentuk: kotak 1px, teks mono 9–10px, huruf kapital, `letter-spacing: 0.06em`.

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
- Area sentuh minimal 44×44 meski tampak tipis.
- Status tidak hanya lewat warna: selalu ada teks (`SIAP`, `GAGAL`).
- Teks utama minimal 14px; label mono 11px hanya metadata.
- Editor baris memakai `<textarea>` dengan `aria-label` yang menyebut nomor baris.

## 8. Nada teks UI

- Label kapital pendek: `UNGGAH`, `CARI`, `ROMANISASI`, `UNDUH .LRC`.
- Pesan galat ringkas dan manusiawi, tanpa kode status mentah:
  `Kamus gagal diunduh. Periksa koneksi lalu coba lagi.`
- Tanpa emoji. Tanpa tanda seru berlebihan.
- Istilah konsisten dengan Kaset: `CARI`, `PENGATURAN`, `PRATINJAU`.
