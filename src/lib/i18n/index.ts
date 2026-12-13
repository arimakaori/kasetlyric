/**
 * Sistem locale KasetLyric.
 *
 * Dua bahasa, tanpa pustaka tambahan. Kamus teks berupa data murni supaya bisa
 * diuji: setiap kunci harus ada di kedua bahasa, dan tidak boleh kosong.
 *
 * Aturan pemakaian:
 *   - Komponen mengambil teks lewat `useTeks()` (lihat `konteks.tsx`).
 *   - Jangan menulis string UI langsung di komponen.
 *   - Angka, durasi, dan tanggal diformat lewat `Intl`, bukan digabung manual.
 */

import { en } from "./en";
import { id } from "./id";
import type { BentukId } from "./id";

export type Bahasa = "id" | "en";

/** String dilonggarkan dari literal `as const` supaya kamus lain bisa berbeda. */
type Lebar<T> = T extends string ? string : { -readonly [K in keyof T]: Lebar<T[K]> };

export type KamusTeks = Lebar<BentukId>;

export const DAFTAR_BAHASA: readonly Bahasa[] = ["id", "en"];

export const KUNCI_BAHASA = "kasetlyric:bahasa";
export const BAHASA_BAWAAN: Bahasa = "en";

/** Tag `Intl` per bahasa. Dipakai untuk angka, ukuran, dan tanggal. */
export const LOKAL: Record<Bahasa, string> = {
  id: "id-ID",
  en: "en-US",
};

const KAMUS: Record<Bahasa, KamusTeks> = { id, en };

export function kamus(bahasa: Bahasa): KamusTeks {
  return KAMUS[bahasa];
}

export function normalisasiBahasa(nilai: unknown): Bahasa {
  return typeof nilai === "string" && (DAFTAR_BAHASA as readonly string[]).includes(nilai)
    ? (nilai as Bahasa)
    : BAHASA_BAWAAN;
}

/**
 * Tebak bahasa dari daftar preferensi peramban.
 *
 * Aturan yang diminta: `id*` → Indonesia, selain itu English. Daftar kosong
 * atau tidak tersedia jatuh ke bahasa bawaan.
 */
export function bahasaDariDaftar(daftar: readonly string[] | undefined | null): Bahasa {
  for (const tag of daftar ?? []) {
    if (typeof tag !== "string") continue;
    if (tag.toLowerCase().startsWith("id")) return "id";
    return "en";
  }
  return BAHASA_BAWAAN;
}

function penyimpanan(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function bacaBahasa(): Bahasa {
  const simpan = penyimpanan();
  if (simpan) {
    try {
      const tersimpan = simpan.getItem(KUNCI_BAHASA);
      if (tersimpan !== null) return normalisasiBahasa(tersimpan);
    } catch {
      // Penyimpanan bisa dilarang; jatuh ke deteksi peramban.
    }
  }

  const daftar =
    typeof navigator !== "undefined" ? (navigator.languages ?? [navigator.language]) : null;

  return bahasaDariDaftar(daftar);
}

export function simpanBahasa(bahasa: Bahasa): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    simpan.setItem(KUNCI_BAHASA, bahasa);
    return true;
  } catch {
    return false;
  }
}

/** Isi penanda `{nama}` pada satu templat. Penanda tanpa nilai dibiarkan. */
export function isi(templat: string, nilai: Record<string, string | number>): string {
  return templat.replace(/\{(\w+)\}/g, (utuh, kunci: string) => {
    const ganti = nilai[kunci];
    return ganti === undefined ? utuh : String(ganti);
  });
}

export type BentukJamak = { one: string; other: string };

/**
 * Pilih bentuk jamak lewat `Intl.PluralRules`, lalu isi `{n}` dan nilai lain.
 * Bahasa Indonesia tidak membedakan jamak, jadi kedua bentuknya sama.
 */
export function jamak(
  n: number,
  bahasa: Bahasa,
  bentuk: BentukJamak,
  nilai: Record<string, string | number> = {},
): string {
  const aturan = new Intl.PluralRules(LOKAL[bahasa]);
  const pilihan = aturan.select(n);
  const templat = pilihan === "one" ? bentuk.one : bentuk.other;
  return isi(templat, { n, ...nilai });
}

/** Format angka biasa (tanpa satuan) sesuai bahasa aktif. */
export function formatAngka(n: number, bahasa: Bahasa, opsi?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOKAL[bahasa], opsi).format(n);
}
