/**
 * Opsi romanisasi Korea (Revised Romanization).
 *
 * Dipisah dari `opsiGaya.ts` karena bentuknya memang berbeda: RR Korea tidak
 * punya sistem Hepburn, vokal panjang, atau partikel. Yang bisa dipilih hanya
 * dua hal, dan keduanya memengaruhi tampilan, bukan kebenaran bacaan.
 */

export interface OpsiKorea {
  /**
   * Terapkan aturan bunyi melintasi spasi. Mati secara bawaan: tiap kata
   * diucapkan sendiri, dan spasi sumber tetap dipertahankan di keluaran.
   */
  lintasKata: boolean;
  /** Huruf besar di awal baris. Bawaan mati, jadi keluaran huruf kecil semua. */
  kapitalAwal: boolean;
}

export const OPSI_KOREA_BAWAAN: OpsiKorea = {
  lintasKata: false,
  kapitalAwal: false,
};

/** Versi skema. Naikkan bila bentuk opsi berubah, agar nilai lama dibuang. */
export const VERSI_SKEMA_OPSI_KOREA = 1;

export const KUNCI_OPSI_KOREA = "kasetlyric:opsi-korea";

function pilihBoolean(nilai: unknown, cadangan: boolean): boolean {
  return typeof nilai === "boolean" ? nilai : cadangan;
}

/** Bersihkan objek tak dikenal menjadi `OpsiKorea` yang sah. Tidak pernah melempar. */
export function normalisasiOpsiKorea(masukan: unknown): OpsiKorea {
  const mentah = (typeof masukan === "object" && masukan !== null ? masukan : {}) as Record<
    string,
    unknown
  >;

  return {
    lintasKata: pilihBoolean(mentah.lintasKata, OPSI_KOREA_BAWAAN.lintasKata),
    kapitalAwal: pilihBoolean(mentah.kapitalAwal, OPSI_KOREA_BAWAAN.kapitalAwal),
  };
}

interface AmplopOpsi {
  versi: number;
  opsi: OpsiKorea;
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
export function bacaOpsiKorea(): OpsiKorea {
  const simpan = penyimpanan();
  if (!simpan) return { ...OPSI_KOREA_BAWAAN };

  try {
    const mentah = simpan.getItem(KUNCI_OPSI_KOREA);
    if (!mentah) return { ...OPSI_KOREA_BAWAAN };

    const amplop = JSON.parse(mentah) as Partial<AmplopOpsi>;
    if (amplop.versi !== VERSI_SKEMA_OPSI_KOREA) return { ...OPSI_KOREA_BAWAAN };

    return normalisasiOpsiKorea(amplop.opsi);
  } catch {
    return { ...OPSI_KOREA_BAWAAN };
  }
}

/** Simpan opsi. Mengembalikan false bila penyimpanan tidak tersedia. */
export function simpanOpsiKorea(opsi: OpsiKorea): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    const amplop: AmplopOpsi = { versi: VERSI_SKEMA_OPSI_KOREA, opsi: normalisasiOpsiKorea(opsi) };
    simpan.setItem(KUNCI_OPSI_KOREA, JSON.stringify(amplop));
    return true;
  } catch {
    return false;
  }
}
