/**
 * Rute situs berbasis hash.
 *
 * Hash dipakai, bukan path, karena GitHub Pages tidak menulis ulang permintaan
 * ke `index.html`: membuka `#/ko` langsung tetap memuat berkas yang sama tanpa
 * server. Konsekuensinya, semua tautan internal memakai `#/…` dan tidak pernah
 * menyentuh `base` Vite — aset tetap lewat `import.meta.env.BASE_URL`.
 */

export type KodeLagu = "ja" | "zh" | "ko" | "en";

export type Rute = { halaman: "beranda" } | { halaman: "lagu"; kode: KodeLagu };

/**
 * Halaman bahasa yang punya isi sendiri. Beranda menggambar kartunya dari
 * daftar ini, jadi menambah kode di sini langsung menambah kartu — tidak ada
 * tautan ke halaman yang belum ada.
 */
export const KODE_LAGU: readonly KodeLagu[] = ["ja", "zh", "ko", "en"];

export const RUTE_BERANDA: Rute = { halaman: "beranda" };

/**
 * Urai hash menjadi rute. Bentuk yang diterima: `#/`, `#/ja`, `#/ja/`, `#/JA`,
 * dan hash kosong. Apa pun yang tidak dikenal jatuh ke beranda — lebih baik
 * beranda daripada halaman kosong.
 */
export function uraiHash(hash: string): Rute {
  const bersih = hash
    .trim()
    .replace(/^#/, "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .trim()
    .toLowerCase();

  if (bersih.length === 0) return RUTE_BERANDA;

  const kode = KODE_LAGU.find((k) => k === bersih);
  return kode ? { halaman: "lagu", kode } : RUTE_BERANDA;
}

/** Hash untuk sebuah rute, siap dipakai di `href`. */
export function hashUntuk(rute: Rute): string {
  return rute.halaman === "beranda" ? "#/" : `#/${rute.kode}`;
}
