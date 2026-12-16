/**
 * Metrik akurasi romanisasi Mandarin.
 *
 * Empat angka dilaporkan, dan semuanya berbeda arti:
 *
 * - **baris**: keluaran sama persis setelah normalisasi, spasi kata dihitung.
 * - **longgar**: sama setelah spasi dibuang. Ini yang paling dekat dengan
 *   "bacaannya benar", karena tidak menghukum beda pemisahan kata.
 * - **kata**: token per spasi, dibandingkan per posisi. Mengukur pemisahan kata.
 * - **suku**: suku kata per posisi setelah tiap token dipecah lagi. Ini metrik
 *   bacaan yang tidak terpengaruh spasi sama sekali.
 * - **ketat**: keluaran mentah sama persis, termasuk huruf besar dan apostrof.
 *
 * Pemisahan suku kata memakai daftar suku kata dari data kamus, bukan tebakan
 * pola huruf. Karena itu `xian` tidak dipecah jadi `xi`+`an`.
 */

const BUKAN_HURUF = /[^a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ' ]+/g;

/** Normalisasi: NFKC, huruf kecil, sisakan huruf Latin, tanda nada, apostrof, spasi. */
export function normalisasiMandarin(teks: string): string {
  return teks.normalize("NFKC").toLowerCase().replace(BUKAN_HURUF, " ").replace(/\s+/g, " ").trim();
}

export function rapatMandarin(teks: string): string {
  return normalisasiMandarin(teks).replace(/ /g, "").replace(/'/g, "");
}

/** Daftar suku kata bertanda nada yang mungkin muncul, diurutkan terpanjang dulu. */
export function daftarSukuTanda(suku: readonly string[], keTanda: (s: string) => string): string[] {
  const unik = new Set<string>();
  for (const s of suku) unik.add(keTanda(s));
  return [...unik].sort((a, b) => b.length - a.length);
}

/** Pecah teks Mandarin yang sudah dinormalisasi menjadi suku kata. */
export function pecahSuku(teks: string, kamusSuku: readonly string[]): string[] {
  const hasil: string[] = [];
  for (const token of normalisasiMandarin(teks).split(" ")) {
    if (token.length === 0) continue;
    const bersih = token.replace(/'/g, "");
    let i = 0;
    while (i < bersih.length) {
      let cocok = "";
      for (const suku of kamusSuku) {
        if (bersih.startsWith(suku, i)) {
          cocok = suku;
          break;
        }
      }
      if (cocok.length === 0) {
        cocok = bersih[i] as string;
      }
      hasil.push(cocok);
      i += cocok.length;
    }
  }
  return hasil;
}

export interface HasilBarisMandarin {
  zh: string;
  acuan: string;
  hasil: string;
  cocok: boolean;
  cocokLonggar: boolean;
  cocokKetat: boolean;
  kataBenar: number;
  kataTotal: number;
  sukuBenar: number;
  sukuTotal: number;
}

export interface LaporanMandarin {
  totalBaris: number;
  barisCocok: number;
  barisCocokLonggar: number;
  barisCocokKetat: number;
  akurasiBaris: number;
  akurasiBarisLonggar: number;
  akurasiBarisKetat: number;
  totalKata: number;
  kataCocok: number;
  akurasiKata: number;
  totalSuku: number;
  sukuCocok: number;
  akurasiSuku: number;
  salah: HasilBarisMandarin[];
}

export interface OpsiBanding {
  kamusSuku: readonly string[];
  keTanda: (s: string) => string;
}

export function bandingkanMandarin(
  pasangan: ReadonlyArray<{ zh: string; pinyin: string }>,
  jalankan: (zh: string) => string,
  opsi: OpsiBanding,
): LaporanMandarin {
  const kamusSuku = opsi.kamusSuku;
  const salah: HasilBarisMandarin[] = [];
  let barisCocok = 0;
  let barisCocokLonggar = 0;
  let barisCocokKetat = 0;
  let kataCocok = 0;
  let kataTotal = 0;
  let sukuCocok = 0;
  let sukuTotal = 0;

  for (const { zh, pinyin: acuan } of pasangan) {
    const hasil = jalankan(zh);
    const rapi = normalisasiMandarin(hasil);
    const acuanRapi = normalisasiMandarin(acuan);

    const cocok = rapi === acuanRapi;
    const cocokLonggar = rapatMandarin(hasil) === rapatMandarin(acuan);
    const cocokKetat = hasil.normalize("NFKC").trim() === acuan.normalize("NFKC").trim();

    const kataAcuan = acuanRapi.length === 0 ? [] : acuanRapi.split(" ");
    const kataHasil = rapi.length === 0 ? [] : rapi.split(" ");
    let benar = 0;
    for (let i = 0; i < kataAcuan.length; i += 1) {
      if (kataAcuan[i] === kataHasil[i]) benar += 1;
    }

    const sukuAcuan = pecahSuku(acuan, kamusSuku);
    const sukuHasil = pecahSuku(hasil, kamusSuku);
    let sukuBenar = 0;
    for (let i = 0; i < sukuAcuan.length; i += 1) {
      if (sukuAcuan[i] === sukuHasil[i]) sukuBenar += 1;
    }

    kataCocok += benar;
    kataTotal += kataAcuan.length;
    sukuCocok += sukuBenar;
    sukuTotal += sukuAcuan.length;
    if (cocok) barisCocok += 1;
    if (cocokLonggar) barisCocokLonggar += 1;
    if (cocokKetat) barisCocokKetat += 1;

    if (!cocok) {
      salah.push({
        zh,
        acuan,
        hasil,
        cocok,
        cocokLonggar,
        cocokKetat,
        kataBenar: benar,
        kataTotal: kataAcuan.length,
        sukuBenar,
        sukuTotal: sukuAcuan.length,
      });
    }
  }

  const totalBaris = pasangan.length;
  const persen = (bagian: number, total: number) => (total === 0 ? 0 : (bagian / total) * 100);

  return {
    totalBaris,
    barisCocok,
    barisCocokLonggar,
    barisCocokKetat,
    akurasiBaris: persen(barisCocok, totalBaris),
    akurasiBarisLonggar: persen(barisCocokLonggar, totalBaris),
    akurasiBarisKetat: persen(barisCocokKetat, totalBaris),
    totalKata: kataTotal,
    kataCocok,
    akurasiKata: persen(kataCocok, kataTotal),
    totalSuku: sukuTotal,
    sukuCocok,
    akurasiSuku: persen(sukuCocok, sukuTotal),
    salah,
  };
}
