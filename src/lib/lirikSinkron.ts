/**
 * Penanda lirik bersinkron.
 *
 * Halaman Mandarin, Korea, dan Inggris hanya menawarkan lirik bertimestamp:
 * tanpa timestamp, lirik tidak bergulir di pemutar musik, jadi berkasnya tidak
 * berguna di sana. Aturan yang sama dipakai saat menyaring hasil LRCLIB dan saat
 * memutuskan apakah tombol unduh boleh menyala.
 */

import type { HasilLrclib } from "./lrclib";
import type { DokumenLrc } from "./tipe";

/**
 * Saring hasil pencarian: hanya yang punya lirik bertimestamp dan tidak kosong.
 *
 * LRCLIB sendiri tidak menyaring bahasa maupun bentuk lirik, jadi penyaringan
 * dilakukan di sini, sekali, supaya daftar hasil dan tombol unduh tidak pernah
 * berbeda pendapat.
 */
export function hanyaSinkron(hasil: readonly HasilLrclib[]): HasilLrclib[] {
  return hasil.filter((h) => h.lirikSinkron !== null && h.lirikSinkron.trim().length > 0);
}

/** `true` bila minimal satu baris punya timestamp. */
export function punyaWaktu(dokumen: DokumenLrc): boolean {
  return dokumen.baris.some((b) => b.waktu !== null);
}
