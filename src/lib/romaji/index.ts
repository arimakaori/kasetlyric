/** Antarmuka romanizer per bahasa. Jepang dulu; bahasa lain menyusul. */

import type { OpsiGaya } from "../opsiGaya";

export type StatusRomanisasi = "siap" | "lewat" | "gagal";

export interface HasilRomanisasi {
  teks: string;
  status: StatusRomanisasi;
}

export interface Romanizer {
  bahasa: "ja";
  romanisasi(baris: string, opsi: OpsiGaya): HasilRomanisasi;
}
