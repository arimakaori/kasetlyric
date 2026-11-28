/** Opsi gaya romanisasi yang bisa dipilih pengguna dan disimpan di localStorage. */

export type SistemRomaji = "hepburn-modifikasi" | "hepburn-tradisional";
export type VokalPanjang = "ou" | "oo" | "macron";
export type PartikelWa = "wa" | "ha";
export type PartikelO = "o" | "wo";
export type PartikelE = "e" | "he";

export interface OpsiGaya {
  sistem: SistemRomaji;
  vokalPanjang: VokalPanjang;
  partikelWa: PartikelWa;
  partikelO: PartikelO;
  partikelE: PartikelE;
  /** Beri spasi antarkata. Kalau mati, hasil menempel seperti kalimat Jepang. */
  spasiKata: boolean;
  /** Kapital di awal baris. */
  kapitalAwal: boolean;
}

export const OPSI_BAWAAN: OpsiGaya = {
  sistem: "hepburn-modifikasi",
  vokalPanjang: "ou",
  partikelWa: "wa",
  partikelO: "o",
  partikelE: "e",
  spasiKata: true,
  kapitalAwal: true,
};

/** Versi skema. Naikkan bila bentuk opsi berubah, agar nilai lama dibuang. */
export const VERSI_SKEMA_OPSI = 1;

export const KUNCI_OPSI = "kasetlyric:opsi-gaya";

const SISTEM: readonly SistemRomaji[] = ["hepburn-modifikasi", "hepburn-tradisional"];
const VOKAL: readonly VokalPanjang[] = ["ou", "oo", "macron"];
const WA: readonly PartikelWa[] = ["wa", "ha"];
const O: readonly PartikelO[] = ["o", "wo"];
const E: readonly PartikelE[] = ["e", "he"];

function pilih<T extends string>(nilai: unknown, sah: readonly T[], cadangan: T): T {
  return typeof nilai === "string" && (sah as readonly string[]).includes(nilai)
    ? (nilai as T)
    : cadangan;
}

function pilihBoolean(nilai: unknown, cadangan: boolean): boolean {
  return typeof nilai === "boolean" ? nilai : cadangan;
}

/** Bersihkan objek tak dikenal menjadi `OpsiGaya` yang sah. Tidak pernah melempar. */
export function normalisasiOpsi(masukan: unknown): OpsiGaya {
  const mentah = (typeof masukan === "object" && masukan !== null ? masukan : {}) as Record<
    string,
    unknown
  >;

  return {
    sistem: pilih(mentah.sistem, SISTEM, OPSI_BAWAAN.sistem),
    vokalPanjang: pilih(mentah.vokalPanjang, VOKAL, OPSI_BAWAAN.vokalPanjang),
    partikelWa: pilih(mentah.partikelWa, WA, OPSI_BAWAAN.partikelWa),
    partikelO: pilih(mentah.partikelO, O, OPSI_BAWAAN.partikelO),
    partikelE: pilih(mentah.partikelE, E, OPSI_BAWAAN.partikelE),
    spasiKata: pilihBoolean(mentah.spasiKata, OPSI_BAWAAN.spasiKata),
    kapitalAwal: pilihBoolean(mentah.kapitalAwal, OPSI_BAWAAN.kapitalAwal),
  };
}

interface AmplopOpsi {
  versi: number;
  opsi: OpsiGaya;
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
export function bacaOpsi(): OpsiGaya {
  const simpan = penyimpanan();
  if (!simpan) return { ...OPSI_BAWAAN };

  try {
    const mentah = simpan.getItem(KUNCI_OPSI);
    if (!mentah) return { ...OPSI_BAWAAN };

    const amplop = JSON.parse(mentah) as Partial<AmplopOpsi>;
    if (amplop.versi !== VERSI_SKEMA_OPSI) return { ...OPSI_BAWAAN };

    return normalisasiOpsi(amplop.opsi);
  } catch {
    return { ...OPSI_BAWAAN };
  }
}

/** Simpan opsi. Mengembalikan false bila penyimpanan tidak tersedia. */
export function simpanOpsi(opsi: OpsiGaya): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    const amplop: AmplopOpsi = { versi: VERSI_SKEMA_OPSI, opsi: normalisasiOpsi(opsi) };
    simpan.setItem(KUNCI_OPSI, JSON.stringify(amplop));
    return true;
  } catch {
    return false;
  }
}
