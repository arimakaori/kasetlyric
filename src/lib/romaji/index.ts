/** Antarmuka romanizer per bahasa. Tiap bahasa punya opsi dan mesinnya sendiri. */

import type { OpsiGaya } from "../opsiGaya";
import type { OpsiKorea } from "../opsiKorea";
import type { OpsiMandarin } from "../opsiMandarin";

export type StatusRomanisasi = "siap" | "lewat" | "gagal";

export interface HasilRomanisasi {
  teks: string;
  status: StatusRomanisasi;
}

export interface Romanizer {
  bahasa: "ja";
  romanisasi(baris: string, opsi: OpsiGaya): HasilRomanisasi;
}

/**
 * Romanizer Korea.
 *
 * Bentuknya sama dengan Jepang, tapi opsinya beda dan mesinnya berjalan
 * langsung di UI: tanpa kamus, tanpa Worker, tanpa unduhan.
 */
export interface RomanizerKorea {
  bahasa: "ko";
  romanisasi(baris: string, opsi: OpsiKorea): HasilRomanisasi;
}

/**
 * Romanizer Mandarin.
 *
 * Sinkron seperti Korea, tapi butuh data kamus (Unihan + CC-CEDICT) yang dimuat
 * sekali dari berkas same-origin. Data hanya dipakai halaman `#/zh`.
 */
export interface RomanizerMandarin {
  bahasa: "zh";
  romanisasi(baris: string, opsi: OpsiMandarin): HasilRomanisasi;
}
