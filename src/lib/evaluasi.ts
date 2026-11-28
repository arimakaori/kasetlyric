/**
 * Metrik akurasi romanisasi.
 *
 * Spasi adalah opsi gaya pengguna, bukan bagian dari kebenaran bacaan. Karena
 * itu akurasi utama dihitung setelah spasi dibuang (sesuai keputusan Tahap 0:
 * normalisasi huruf besar/kecil, spasi, dan vokal panjang). Akurasi ketat
 * (spasi dipertahankan) tetap dilaporkan sebagai informasi, bukan ambang.
 */

const PETA_MACRON: Record<string, string> = {
  ā: "aa",
  ī: "ii",
  ū: "uu",
  ē: "ee",
  ō: "oo",
  Ā: "aa",
  Ī: "ii",
  Ū: "uu",
  Ē: "ee",
  Ō: "oo",
};

const TANDA = /["'()[\]{},.;:!?、。「」『』！？…]/g;

/** Normalisasi dasar: NFKC, huruf kecil, vokal panjang seragam, tanda baca dibuang. */
export function normalisasiDasar(teks: string): string {
  return teks
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[āīūēō]/g, (c) => PETA_MACRON[c] ?? c)
    .replace(/ou/g, "oo")
    .replace(TANDA, " ")
    .replace(/[\u3000\s]+/g, " ")
    .trim();
}

/** Bentuk longgar: spasi dibuang seluruhnya. Dipakai untuk akurasi utama. */
export function normalisasi(teks: string): string {
  return normalisasiDasar(teks).replace(/\s+/g, "");
}

export function pecahKata(teks: string): string[] {
  const bersih = normalisasiDasar(teks);
  return bersih.length === 0 ? [] : bersih.split(" ");
}

export interface HasilBaris {
  jp: string;
  acuan: string;
  hasil: string;
  cocok: boolean;
  cocokKetat: boolean;
  kataBenar: number;
  kataTotal: number;
}

export interface LaporanAkurasi {
  totalBaris: number;
  barisCocok: number;
  barisCocokKetat: number;
  akurasiBaris: number;
  akurasiBarisKetat: number;
  totalKata: number;
  kataCocok: number;
  akurasiKata: number;
  salah: HasilBaris[];
}

/**
 * Bandingkan pasangan acuan dengan hasil mesin.
 *
 * Akurasi kata = berapa banyak kata acuan yang muncul utuh di hasil (setelah
 * spasi dibuang). Kata yang hilang, berubah bacaan, atau tertukar dihitung
 * salah. Ukuran ini sengaja tidak menghukum perbedaan penempatan spasi.
 */
export function bandingkan(
  pasangan: ReadonlyArray<{ jp: string; romaji: string }>,
  jalankan: (jp: string) => string,
): LaporanAkurasi {
  const salah: HasilBaris[] = [];
  let barisCocok = 0;
  let barisCocokKetat = 0;
  let kataCocok = 0;
  let kataTotal = 0;

  for (const { jp, romaji: acuan } of pasangan) {
    const hasil = jalankan(jp);

    const longgar = normalisasi(hasil) === normalisasi(acuan);
    const ketat = normalisasiDasar(hasil) === normalisasiDasar(acuan);

    const kataAcuan = pecahKata(acuan);
    const hasilRapat = normalisasi(hasil);
    let benar = 0;

    for (const kata of kataAcuan) {
      if (kata.length > 0 && hasilRapat.includes(kata)) benar += 1;
    }

    kataCocok += benar;
    kataTotal += kataAcuan.length;
    if (longgar) barisCocok += 1;
    if (ketat) barisCocokKetat += 1;

    if (!longgar) {
      salah.push({
        jp,
        acuan,
        hasil,
        cocok: longgar,
        cocokKetat: ketat,
        kataBenar: benar,
        kataTotal: kataAcuan.length,
      });
    }
  }

  const totalBaris = pasangan.length;
  return {
    totalBaris,
    barisCocok,
    barisCocokKetat,
    akurasiBaris: totalBaris === 0 ? 0 : (barisCocok / totalBaris) * 100,
    akurasiBarisKetat: totalBaris === 0 ? 0 : (barisCocokKetat / totalBaris) * 100,
    totalKata: kataTotal,
    kataCocok,
    akurasiKata: kataTotal === 0 ? 0 : (kataCocok / kataTotal) * 100,
    salah,
  };
}
