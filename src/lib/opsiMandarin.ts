/**
 * Opsi romanisasi Mandarin (Hanyu Pinyin).
 *
 * Semua opsi di sini mengubah TAMPILAN, bukan bacaan. Bacaan dipilih mesin dari
 * kamus; opsi hanya menentukan bagaimana bacaan itu ditulis.
 */

/** Gaya penulisan nada: tanda (yī), angka (yi1), atau tanpa nada (yi). */
export type GayaNada = "tanda" | "angka" | "tanpa";

/**
 * Sandhi 一/不. `standar` menulis nada asli (yī tiān, bù duì) sesuai
 * GB/T 16159-2012 §6.5.2 dan keputusan proyek. `tulis` menulis bentuk sandhi
 * (yì tiān, bú duì).
 */
export type Sandhi = "standar" | "tulis";

export interface OpsiMandarin {
  gayaNada: GayaNada;
  /** Sandhi nada ketiga (3+3 → 2+3) TIDAK pernah ditulis; hanya 一/不 punya opsi. */
  sandhi: Sandhi;
  /** Huruf besar di awal baris. */
  kapitalAwal: boolean;
}

export const OPSI_MANDARIN_BAWAAN: OpsiMandarin = {
  gayaNada: "tanda",
  sandhi: "standar",
  kapitalAwal: false,
};

/** Versi skema. Naikkan bila bentuk opsi berubah, agar nilai lama dibuang. */
export const VERSI_SKEMA_OPSI_MANDARIN = 1;

export const KUNCI_OPSI_MANDARIN = "kasetlyric:opsi-mandarin";

const GAYA_SAH: ReadonlyArray<GayaNada> = ["tanda", "angka", "tanpa"];

function pilihGaya(nilai: unknown): GayaNada {
  return GAYA_SAH.includes(nilai as GayaNada) ? (nilai as GayaNada) : OPSI_MANDARIN_BAWAAN.gayaNada;
}

/** Bersihkan objek tak dikenal menjadi `OpsiMandarin` yang sah. Tidak pernah melempar. */
export function normalisasiOpsiMandarin(masukan: unknown): OpsiMandarin {
  const mentah = (typeof masukan === "object" && masukan !== null ? masukan : {}) as Record<
    string,
    unknown
  >;

  return {
    gayaNada: pilihGaya(mentah.gayaNada),
    sandhi: mentah.sandhi === "tulis" ? "tulis" : "standar",
    kapitalAwal: typeof mentah.kapitalAwal === "boolean" ? mentah.kapitalAwal : false,
  };
}

interface AmplopOpsi {
  versi: number;
  opsi: OpsiMandarin;
}

function penyimpanan(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

/** Baca opsi dari localStorage. Gagal apa pun → opsi bawaan. */
export function bacaOpsiMandarin(): OpsiMandarin {
  const simpan = penyimpanan();
  if (!simpan) return { ...OPSI_MANDARIN_BAWAAN };

  try {
    const mentah = simpan.getItem(KUNCI_OPSI_MANDARIN);
    if (!mentah) return { ...OPSI_MANDARIN_BAWAAN };

    const amplop = JSON.parse(mentah) as Partial<AmplopOpsi>;
    if (amplop.versi !== VERSI_SKEMA_OPSI_MANDARIN) return { ...OPSI_MANDARIN_BAWAAN };

    return normalisasiOpsiMandarin(amplop.opsi);
  } catch {
    return { ...OPSI_MANDARIN_BAWAAN };
  }
}

/** Simpan opsi. Mengembalikan false bila penyimpanan tidak tersedia. */
export function simpanOpsiMandarin(opsi: OpsiMandarin): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    const amplop: AmplopOpsi = {
      versi: VERSI_SKEMA_OPSI_MANDARIN,
      opsi: normalisasiOpsiMandarin(opsi),
    };
    simpan.setItem(KUNCI_OPSI_MANDARIN, JSON.stringify(amplop));
    return true;
  } catch {
    return false;
  }
}
