/**
 * Klien LRCLIB: pencarian lirik berdasarkan judul/artis.
 *
 * Hanya metadata dan teks lirik yang diambil; tidak ada yang diunggah, tidak
 * ada yang disimpan. Permintaan diberi `X-User-Agent` sesuai anjuran LRCLIB.
 */

export interface HasilLrclib {
  id: number;
  judul: string;
  artis: string;
  album: string;
  durasi: number;
  instrumental: boolean;
  lirikSinkron: string | null;
  lirikPolos: string | null;
}

/**
 * Kode galat pencarian. UI menerjemahkannya lewat kamus teks; `Error.message`
 * hanya memuat kode yang sama, bukan kalimat siap tampil.
 */
export type KodeGalatLrclib = "lrclibWaktu" | "lrclibJaringan" | "lrclibHttp" | "lrclibBalasan";

export class GalatLrclib extends Error {
  readonly kode: KodeGalatLrclib;
  readonly nilai: Record<string, string | number>;

  constructor(
    kode: KodeGalatLrclib,
    nilai: Record<string, string | number> = {},
    opsi?: { cause?: unknown },
  ) {
    super(kode, opsi);
    this.name = "GalatLrclib";
    this.kode = kode;
    this.nilai = nilai;
  }
}

interface MentahLrclib {
  id?: unknown;
  trackName?: unknown;
  artistName?: unknown;
  albumName?: unknown;
  duration?: unknown;
  instrumental?: unknown;
  syncedLyrics?: unknown;
  plainLyrics?: unknown;
}

const DASAR = "https://lrclib.net/api/search";
const AGEN = "KasetLyric/0.1 (+https://github.com/arimakaori/kasetlyric)";
const BATAS_MS = 8000;

const teks = (nilai: unknown): string => (typeof nilai === "string" ? nilai : "");

/** Bangun URL pencarian. Diekspor supaya bisa diuji tanpa jaringan. */
export function urlCari(kueri: string): string {
  return `${DASAR}?q=${encodeURIComponent(kueri.trim())}`;
}

/** Saring dan rapikan balasan LRCLIB; entri rusak dibuang, bukan melempar. */
export function petakanHasil(data: unknown): HasilLrclib[] {
  if (!Array.isArray(data)) return [];

  const hasil: HasilLrclib[] = [];

  for (const mentah of data as MentahLrclib[]) {
    if (typeof mentah !== "object" || mentah === null) continue;
    if (typeof mentah.id !== "number") continue;

    const judul = teks(mentah.trackName).trim();
    const artis = teks(mentah.artistName).trim();
    if (judul.length === 0) continue;

    const lirikSinkron = teks(mentah.syncedLyrics).trim();
    const lirikPolos = teks(mentah.plainLyrics).trim();

    // Tanpa teks sama sekali tidak ada gunanya ditampilkan.
    if (lirikSinkron.length === 0 && lirikPolos.length === 0) continue;

    hasil.push({
      id: mentah.id,
      judul,
      artis,
      album: teks(mentah.albumName).trim(),
      durasi: typeof mentah.duration === "number" ? mentah.duration : 0,
      instrumental: mentah.instrumental === true,
      lirikSinkron: lirikSinkron.length > 0 ? lirikSinkron : null,
      lirikPolos: lirikPolos.length > 0 ? lirikPolos : null,
    });
  }

  return hasil;
}

/** Cari lagu. Melempar Error berbahasa Indonesia bila jaringan gagal. */
export async function cariLirik(kueri: string, sinyal?: AbortSignal): Promise<HasilLrclib[]> {
  const bersih = kueri.trim();
  if (bersih.length === 0) return [];

  const batas = AbortSignal.timeout(BATAS_MS);
  const gabung = sinyal ? AbortSignal.any([sinyal, batas]) : batas;

  let respons: Response;
  try {
    respons = await fetch(urlCari(bersih), {
      headers: { "X-User-Agent": AGEN },
      signal: gabung,
    });
  } catch (galat: unknown) {
    if (galat instanceof DOMException && galat.name === "TimeoutError") {
      throw new GalatLrclib("lrclibWaktu", {}, { cause: galat });
    }
    throw new GalatLrclib("lrclibJaringan", {}, { cause: galat });
  }

  if (!respons.ok) {
    throw new GalatLrclib("lrclibHttp", { status: respons.status });
  }

  try {
    return petakanHasil(await respons.json());
  } catch (galat: unknown) {
    throw new GalatLrclib("lrclibBalasan", {}, { cause: galat });
  }
}
