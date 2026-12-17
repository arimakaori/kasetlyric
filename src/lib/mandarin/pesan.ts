/**
 * Protokol pesan antara UI dan Web Worker Mandarin.
 *
 * Worker memegang unduhan, cache, parse JSON, pembangunan indeks, dan mesin
 * romanisasi. UI tidak pernah menyentuh data 3,3 MB itu langsung: parse-nya
 * 178 ms di desktop, jadi di ponsel dengan CPU lambat ia akan membekukan tab
 * bila dijalankan di thread utama.
 */

import type { OpsiMandarin } from "../opsiMandarin";

/**
 * Fase data pinyin.
 *
 * `tersimpan` berarti berkas sudah ada di Cache Storage dan tidak perlu
 * diunduh, tetapi indeksnya belum dibangun. `siap` berarti mesin bisa dipakai.
 */
export type FaseDataMandarin =
  "belum" | "tersimpan" | "mengunduh" | "menyiapkan" | "siap" | "gagal";

/**
 * Kode galat. UI menerjemahkan kode ini; teks mentah `pesan` hanya untuk log
 * pengembang dan tidak pernah tampil ke pengguna.
 */
export type KodeGalatMandarin = "data-gagal" | "data-tidak-tersimpan" | "umum";

/**
 * Hasil pengukuran di dalam Worker, dalam milidetik. `parse` adalah `JSON.parse`
 * dan `muat` adalah pembangunan indeks oleh `muatDataMandarin`. Angkanya
 * ditampilkan sebagai atribut data supaya `npm run uji:browser` bisa membacanya
 * saat CPU diperlambat 4x.
 */
export interface UkurDataMandarin {
  parse: number;
  muat: number;
}

export type PesanKeWorkerMandarin =
  | { jenis: "status" }
  | { jenis: "muat" }
  | { jenis: "romanisasi"; id: number; baris: string[]; opsi: OpsiMandarin };

export type PesanDariWorkerMandarin =
  | {
      jenis: "fase";
      fase: FaseDataMandarin;
      terunduh?: number;
      total?: number;
      ukur?: UkurDataMandarin;
    }
  | { jenis: "galat"; kode: KodeGalatMandarin; pesan: string }
  | { jenis: "hasil"; id: number; teks: string[] };

/** Kunci locale untuk tiap kode galat Mandarin. */
export const KUNCI_GALAT_MANDARIN: Record<
  KodeGalatMandarin,
  "dataGagal" | "dataTidakTersimpan" | "umum"
> = {
  "data-gagal": "dataGagal",
  "data-tidak-tersimpan": "dataTidakTersimpan",
  umum: "umum",
};
