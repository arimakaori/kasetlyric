/** Protokol pesan antara UI dan Web Worker romanisasi. */

import type { OpsiGaya } from "../opsiGaya";
import type { FaseKamus } from "./fase";

/**
 * Kode galat worker. UI menerjemahkan kode ini lewat kamus teks; teks mentah
 * `pesan` hanya untuk log pengembang dan tidak pernah ditampilkan ke pengguna.
 */
export type KodeGalatWorker = "kamus-gagal" | "kamus-tidak-tersimpan" | "umum";

export type PesanKeWorker =
  | { jenis: "status" }
  | { jenis: "unduh" }
  | { jenis: "romanisasi"; id: number; baris: string[]; opsi: OpsiGaya };

export type PesanDariWorker =
  | { jenis: "fase"; fase: FaseKamus; terunduh?: number; total?: number }
  | { jenis: "galat"; kode: KodeGalatWorker; pesan: string }
  | { jenis: "hasil"; id: number; teks: string[] };

/** Kunci locale untuk tiap kode galat worker. */
export const KUNCI_GALAT_WORKER: Record<
  KodeGalatWorker,
  "kamusGagal" | "kamusTidakTersimpan" | "umum"
> = {
  "kamus-gagal": "kamusGagal",
  "kamus-tidak-tersimpan": "kamusTidakTersimpan",
  umum: "umum",
};
