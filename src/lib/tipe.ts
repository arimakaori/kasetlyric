/** Tipe bersama untuk data lirik. Dipakai parser, penulis, dan UI. */

export type StatusBaris = "siap" | "lewat" | "diedit" | "gagal" | "menunggu";

/** Satu baris lirik hasil parse/pratinjau. */
export interface BarisLirik {
  /** Timestamp LRC apa adanya, mis. `00:12.34`. `null` untuk baris tanpa waktu. */
  waktu: string | null;
  /** Teks asli apa adanya (Jepang, Latin, atau campuran). */
  asli: string;
  /** Hasil romanisasi. Kosong bila belum diproses. */
  romaji: string;
  status: StatusBaris;
}

/** Tag metadata LRC, mis. `ti` → judul. Disimpan berurutan. */
export type MetadataLrc = Array<[string, string]>;

export interface DokumenLrc {
  metadata: MetadataLrc;
  baris: BarisLirik[];
}
