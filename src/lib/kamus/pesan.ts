/** Protokol pesan antara UI dan Web Worker romanisasi. */

import type { OpsiGaya } from "../opsiGaya";
import type { FaseKamus } from "./fase";

export type PesanKeWorker =
  | { jenis: "status" }
  | { jenis: "unduh" }
  | { jenis: "romanisasi"; id: number; baris: string[]; opsi: OpsiGaya };

export type PesanDariWorker =
  | { jenis: "fase"; fase: FaseKamus; terunduh?: number; total?: number }
  | { jenis: "galat"; pesan: string }
  | { jenis: "hasil"; id: number; teks: string[] };
