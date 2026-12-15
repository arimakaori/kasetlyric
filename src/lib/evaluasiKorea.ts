/**
 * Metrik akurasi romanisasi Korea.
 *
 * Beda dari Jepang: spasi kata Korea adalah bagian dari ejaan, bukan sekadar
 * opsi tampilan. Karena itu angka utama di sini **mempertahankan spasi**.
 * Akurasi longgar (spasi dibuang) tetap dilaporkan sebagai pembanding, bukan
 * ambang.
 */

const BUKAN_HURUF = /[^a-z ]+/g;

/** Normalisasi: NFKC, huruf kecil, sisakan huruf Latin dan spasi. */
export function normalisasiKorea(teks: string): string {
  return teks.normalize("NFKC").toLowerCase().replace(BUKAN_HURUF, " ").replace(/\s+/g, " ").trim();
}

/** Bentuk longgar: spasi dibuang. Hanya untuk pembanding. */
export function rapatKorea(teks: string): string {
  return normalisasiKorea(teks).replace(/ /g, "");
}

export interface HasilBarisKorea {
  ko: string;
  acuan: string;
  hasil: string;
  cocok: boolean;
  cocokLonggar: boolean;
  kataBenar: number;
  kataTotal: number;
}

export interface LaporanKorea {
  totalBaris: number;
  barisCocok: number;
  barisCocokLonggar: number;
  akurasiBaris: number;
  akurasiBarisLonggar: number;
  totalKata: number;
  kataCocok: number;
  akurasiKata: number;
  salah: HasilBarisKorea[];
}

/**
 * Bandingkan pasangan acuan dengan hasil mesin.
 *
 * Akurasi kata dihitung per posisi: kata ke-n acuan harus sama dengan kata
 * ke-n hasil. Kata yang pindah tempat tetap dihitung salah karena spasi Korea
 * membawa arti.
 */
export function bandingkanKorea(
  pasangan: ReadonlyArray<{ ko: string; romaji: string }>,
  jalankan: (ko: string) => string,
): LaporanKorea {
  const salah: HasilBarisKorea[] = [];
  let barisCocok = 0;
  let barisCocokLonggar = 0;
  let kataCocok = 0;
  let kataTotal = 0;

  for (const { ko, romaji: acuan } of pasangan) {
    const hasil = jalankan(ko);
    const rapi = normalisasiKorea(hasil);
    const acuanRapi = normalisasiKorea(acuan);

    const cocok = rapi === acuanRapi;
    const cocokLonggar = rapatKorea(hasil) === rapatKorea(acuan);

    const kataAcuan = acuanRapi.length === 0 ? [] : acuanRapi.split(" ");
    const kataHasil = rapi.length === 0 ? [] : rapi.split(" ");
    let benar = 0;
    for (let i = 0; i < kataAcuan.length; i += 1) {
      if (kataAcuan[i] === kataHasil[i]) benar += 1;
    }

    kataCocok += benar;
    kataTotal += kataAcuan.length;
    if (cocok) barisCocok += 1;
    if (cocokLonggar) barisCocokLonggar += 1;

    if (!cocok) {
      salah.push({
        ko,
        acuan,
        hasil,
        cocok,
        cocokLonggar,
        kataBenar: benar,
        kataTotal: kataAcuan.length,
      });
    }
  }

  const totalBaris = pasangan.length;
  return {
    totalBaris,
    barisCocok,
    barisCocokLonggar,
    akurasiBaris: totalBaris === 0 ? 0 : (barisCocok / totalBaris) * 100,
    akurasiBarisLonggar: totalBaris === 0 ? 0 : (barisCocokLonggar / totalBaris) * 100,
    totalKata: kataTotal,
    kataCocok,
    akurasiKata: kataTotal === 0 ? 0 : (kataCocok / kataTotal) * 100,
    salah,
  };
}
