/** Parser LRC: timestamp, tag metadata, dan baris teks polos. */

import type { BarisLirik, DokumenLrc, MetadataLrc } from "../tipe";

const RE_METADATA = /^\[([A-Za-z][A-Za-z0-9_-]*):(.*)\]$/;
const RE_WAKTU = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;

/** Normalisasi timestamp ke `mm:ss.xx` (atau `mm:ss.xxx` bila diberikan). */
export function normalisasiWaktu(menit: string, detik: string, pecahan?: string): string {
  const m = menit.padStart(2, "0");
  const d = detik.padStart(2, "0");
  if (!pecahan) return `${m}:${d}`;
  const p = pecahan.length === 1 ? `${pecahan}0` : pecahan.slice(0, 3);
  return `${m}:${d}.${p}`;
}

/** Ambil semua timestamp dalam satu baris, termasuk yang bersambung. */
export function ambilTimestamp(baris: string): { waktu: string[]; teks: string } {
  const waktu: string[] = [];
  let akhir = 0;

  RE_WAKTU.lastIndex = 0;
  let cocok: RegExpExecArray | null;
  while ((cocok = RE_WAKTU.exec(baris)) !== null) {
    // Timestamp harus berurutan dari awal baris.
    if (cocok.index !== akhir) break;
    waktu.push(normalisasiWaktu(cocok[1]!, cocok[2]!, cocok[3]));
    akhir = cocok.index + cocok[0].length;
  }

  return { waktu, teks: baris.slice(akhir) };
}

export function parseLrc(teks: string): DokumenLrc {
  const metadata: MetadataLrc = [];
  const baris: BarisLirik[] = [];

  for (const mentah of teks.split(/\r?\n/)) {
    const isi = mentah.trim();

    if (isi.length === 0) {
      baris.push({ waktu: null, asli: "", romaji: "", status: "lewat" });
      continue;
    }

    const meta = RE_METADATA.exec(isi);
    if (meta) {
      metadata.push([meta[1]!, meta[2]!.trim()]);
      continue;
    }

    const { waktu, teks: sisa } = ambilTimestamp(isi);

    if (waktu.length === 0) {
      baris.push({ waktu: null, asli: isi, romaji: "", status: "menunggu" });
      continue;
    }

    for (const w of waktu) {
      baris.push({ waktu: w, asli: sisa.trim(), romaji: "", status: "menunggu" });
    }
  }

  // Buang baris kosong di ujung dokumen, bukan di tengah (jeda antar-bait).
  while (
    baris.length > 0 &&
    baris[baris.length - 1]!.waktu === null &&
    baris[baris.length - 1]!.asli === ""
  ) {
    baris.pop();
  }

  return { metadata, baris };
}

/** Ambil nilai tag metadata pertama dengan nama tertentu. */
export function ambilMeta(metadata: MetadataLrc, nama: string): string | null {
  const cari = nama.toLowerCase();
  const entri = metadata.find(([kunci]) => kunci.toLowerCase() === cari);
  return entri ? entri[1] : null;
}
