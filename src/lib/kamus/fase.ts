/** Fase siklus hidup kamus, dipakai UI dan worker. */

export type FaseKamus =
  "belum" | "konfirmasi" | "mengunduh" | "mengekstrak" | "menyimpan" | "memuat" | "siap" | "gagal";

/** Fase yang berarti kamus belum bisa dipakai untuk romanisasi. */
export function kamusSiap(fase: FaseKamus): boolean {
  return fase === "siap" || fase === "memuat";
}
