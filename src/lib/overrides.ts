/** Kamus pengecualian: pola → bacaan, diterapkan deterministik sebelum analyzer. */

export interface Pengecualian {
  pola: string;
  bacaan: string;
  catatan?: string;
}

export interface Potongan {
  jenis: "romaji" | "teks";
  isi: string;
}

/** Validasi data mentah `data/overrides.json`; entri rusak dibuang, bukan melempar. */
export function bacaPengecualian(data: unknown): Pengecualian[] {
  if (!Array.isArray(data)) return [];

  const hasil: Pengecualian[] = [];
  for (const entri of data) {
    if (typeof entri !== "object" || entri === null) continue;
    const { pola, bacaan, catatan } = entri as Record<string, unknown>;
    if (typeof pola !== "string" || pola.length === 0) continue;
    if (typeof bacaan !== "string" || bacaan.length === 0) continue;

    hasil.push({
      pola,
      bacaan,
      ...(typeof catatan === "string" && catatan.length > 0 ? { catatan } : {}),
    });
  }

  // Pola terpanjang menang supaya `エンドロール` tidak ditelan `エンド`.
  return hasil.sort((a, b) => b.pola.length - a.pola.length);
}

/**
 * Potong baris menjadi bagian yang sudah berisi romaji (hasil pengecualian)
 * dan bagian teks yang masih perlu dianalisis.
 */
export function potongPengecualian(baris: string, daftar: Pengecualian[]): Potongan[] {
  if (daftar.length === 0 || baris.length === 0) return [{ jenis: "teks", isi: baris }];

  const potongan: Potongan[] = [];
  let sisa = baris;

  while (sisa.length > 0) {
    const cocok = daftar.find((p) => sisa.startsWith(p.pola));

    if (!cocok) {
      const sebelumnya = potongan.at(-1);
      if (sebelumnya && sebelumnya.jenis === "teks") {
        sebelumnya.isi += sisa[0];
      } else {
        potongan.push({ jenis: "teks", isi: sisa[0] ?? "" });
      }
      sisa = sisa.slice(1);
      continue;
    }

    potongan.push({ jenis: "romaji", isi: cocok.bacaan });
    sisa = sisa.slice(cocok.pola.length);
  }

  return potongan;
}
