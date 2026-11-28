/** Merakit ulang LRC dari baris pratinjau, untuk tiga mode keluaran. */
import type { BarisLirik, DokumenLrc, MetadataLrc } from "./tipe";

export type ModeKeluaran = "romaji" | "dua-baris" | "romaji-bertag";

export const MODE_KELUARAN: ReadonlyArray<{ id: ModeKeluaran; label: string; keterangan: string }> =
  [
    {
      id: "romaji",
      label: "Romaji saja",
      keterangan: "Timestamp dipertahankan, teks Jepang diganti romaji.",
    },
    {
      id: "dua-baris",
      label: "Dua baris",
      keterangan: "Teks asli lalu romaji pada timestamp yang sama.",
    },
    {
      id: "romaji-bertag",
      label: "Romaji + tag",
      keterangan: "Romaji saja, ditambah tag metadata [re:KasetLyric].",
    },
  ];

const TAG_KASETLYRIC: [string, string] = ["re", "KasetLyric"];

function tulisMetadata(metadata: MetadataLrc, tambahTag: boolean): string[] {
  const adaTagRe = metadata.some(([kunci]) => kunci.toLowerCase() === "re");

  const baris = metadata.map(([kunci, nilai]) => `[${kunci}:${nilai}]`);

  if (tambahTag && !adaTagRe) {
    baris.push(`[${TAG_KASETLYRIC[0]}:${TAG_KASETLYRIC[1]}]`);
  }

  return baris;
}

function tulisBaris(waktu: string | null, teks: string): string {
  return waktu ? `[${waktu}]${teks}` : teks;
}

/**
 * Rakit dokumen LRC.
 *
 * Baris tanpa timestamp (teks polos) tetap ditulis tanpa timestamp. Baris yang
 * romanisasinya kosong memakai teks asli agar tidak ada baris hilang.
 */
export function rakitLrc(dokumen: DokumenLrc, mode: ModeKeluaran): string {
  const keluaran: string[] = tulisMetadata(dokumen.metadata, mode === "romaji-bertag");

  if (keluaran.length > 0 && dokumen.baris.length > 0) {
    keluaran.push("");
  }

  for (const baris of dokumen.baris) {
    const romaji = baris.romaji.trim().length > 0 ? baris.romaji : baris.asli;

    if (mode === "dua-baris") {
      if (baris.asli.trim().length > 0) {
        keluaran.push(tulisBaris(baris.waktu, baris.asli));
      }
      keluaran.push(tulisBaris(baris.waktu, romaji));
      continue;
    }

    keluaran.push(tulisBaris(baris.waktu, romaji));
  }

  return keluaran.join("\n") + "\n";
}

/** Baris LRC yang sudah diromanisasi, siap ditampilkan atau diunduh. */
export type BarisKeluaran = Pick<BarisLirik, "waktu" | "asli" | "romaji">;
