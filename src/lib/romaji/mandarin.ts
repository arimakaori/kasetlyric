/**
 * Romanizer Mandarin: Hanyu Pinyin dari Unihan `kMandarin` + CC-CEDICT.
 *
 * Mesin ini sinkron dan tidak menyentuh jaringan. Data dimuat sekali oleh
 * pemanggil (`muatDataMandarin`) dari berkas same-origin yang dibangun
 * `scripts/siapkan-data-mandarin.mjs`. Berkas itu sudah di-commit, jadi build
 * tidak bergantung pada unduhan.
 *
 * Urutan kerja:
 *   1. Satu baris dipecah jadi deret aksara Han dan potongan non-Han.
 *   2. Tiap deret Han dikonversi ke aksara sederhana HANYA untuk pencarian kamus
 *      (keluaran tetap memakai aksara asli).
 *   3. Pencocokan terpanjang: pengecualian kata tradisional dulu, lalu kamus
 *      frasa, lalu satu aksara.
 *   4. Aturan konteks menimpa bacaan aksara tunggal (得, 长, 着, V一V).
 *   5. Tulis pinyin: nada, spasi kata, apostrof, kapital.
 *
 * Yang sengaja tidak dilakukan: pemisahan kata 4 suku kata ke bawah sesuai
 * 正词法 §5, deteksi bahasa per baris, dan bacaan Kanton. Lihat
 * `docs/LIMITATIONS.md`.
 */

import type { OpsiMandarin } from "../opsiMandarin";
import type { Pengecualian } from "../overrides";
import { potongPengecualian } from "../overrides";
import type { HasilRomanisasi, RomanizerMandarin } from "./index";

export interface SumberDataMandarin {
  unihan: string;
  unihanSha256: string;
  cedict: string;
  cedictSha256: string;
  lisensiData: string;
  skrip: string;
  penyaringDuplikat: string;
}

export interface DataMandarin {
  /** Daftar suku kata bernomor ("yin2", "lü4"), indeks dipakai `kata`/`aksara`. */
  suku: string[];
  kata: Map<string, number[]>;
  aksara: Map<string, number[]>;
  /** Aksara tradisional → sederhana, hanya untuk pencarian. */
  peta: Map<string, string>;
  /** Bacaan kata/aksara tradisional yang berbeda dari bentuk sederhananya. */
  kecuali: Map<string, number[]>;
  /** Aksara dengan verba sebagai aksara tunggal menurut glosa CEDICT. */
  verba: Set<string>;
  maksKata: number;
  maksKecuali: number;
  sumber: SumberDataMandarin;
  statistik: Record<string, number>;
}

const KARAKTER_HAN = /^\p{Script=Han}$/u;

/**
 * Bacaan bawaan aksara polifon, dipilih dari dua kamus (Wiktionary, moedict)
 * dan dari kebiasaan lirik. Hanya dipakai bila konteks tidak menentukan; entri
 * kamus frasa selalu menang. Kunci memakai bentuk sederhana.
 */
const BACAAAN_BAWAAN: Record<string, string> = {
  长: "chang2",
  得: "de5",
  着: "zhe5",
  数: "shu4",
  行: "xing2",
  // 为 tunggal hampir selalu wèi "untuk/karena" di lirik; wéi muncul di kata
  // majemuk yang punya entri sendiri (认为, 成为, 以为, 作为, 行为).
  为: "wei4",
  好: "hao3",
  还: "hai2",
  都: "dou1",
  的: "de5",
  觉: "jue2",
  重: "zhong4",
  了: "le5",
  地: "de5",
  乐: "yue4",
  空: "kong1",
  间: "jian1",
  处: "chu4",
  落: "luo4",
  更: "geng4",
  少: "shao3",
  上: "shang4",
  子: "zi5",
  头: "tou2",
  们: "men5",
  过: "guo4",
  吗: "ma5",
  吧: "ba5",
  呢: "ne5",
  这: "zhe4",
  那: "na4",
  什: "shen2",
  么: "me5",
  谁: "shei2",
  会: "hui4",
  给: "gei3",
  说: "shuo1",
  从: "cong2",
  种: "zhong3",
  应: "ying1",
  中: "zhong1",
  相: "xiang1",
  将: "jiang1",
  与: "yu3",
  朝: "chao2",
  差: "cha1",
  便: "bian4",
  假: "jia3",
  传: "chuan2",
  冲: "chong1",
  参: "can1",
  塞: "sai1",
  曾: "ceng2",
  强: "qiang2",
  薄: "bo2",
  观: "guan1",
  称: "cheng1",
  系: "xi4",
  血: "xue4",
  角: "jiao3",
  曲: "qu1",
  色: "se4",
  分: "fen1",
  兴: "xing1",
  只: "zhi3",
  教: "jiao4",
  // 累: "lelah" (lèi) adalah bacaan yang muncul di lirik; lěi hanya pada kata
  // turunan yang punya entri kamus sendiri (累积, 累计).
  累: "lei4",
  // 泊: "menambatkan" (bó) adalah bacaan verba dan bentuk yang dipakai di lirik.
  // kMandarin Unihan hanya memberi pō, dan pō memang bunyi 湖泊/血泊, tetapi
  // keduanya punya entri kamus sendiri, jadi aksara tunggal memakai bó.
  泊: "bo2",
  // 尽: aksara tunggal adalah verba "menghabiskan" (jìn). jǐn hanya pada 尽管,
  // 尽量, 尽快 yang punya entri kamus sendiri.
  尽: "jin4",
  盡: "jin4",
  // 舍: aksara tunggal adalah nomina "penginapan/rumah" (shè). shě muncul pada
  // 舍不得 / 舍弃, yang punya entri kamus sendiri.
  舍: "she4",
  // 迹: standar daratan membaca jì; kMandarin Unihan memberi jī (bacaan Taiwan).
  迹: "ji4",
};

/** Bacaan verba pada pola V一V / V不V (数一数, 看一看). */
const BACAAN_VERBA: Record<string, string> = {
  数: "shu3",
  看: "kan4",
  试: "shi4",
  想: "xiang3",
  问: "wen4",
  找: "zhao3",
  摸: "mo1",
  跳: "tiao4",
  拍: "pai1",
  等: "deng3",
  说: "shuo1",
};

const PRONOMINA = new Set("我你他她它咱您俺".split(""));
const PENANDA_SUBJEK = new Set("还還也成都就仍先".split(""));
/** Aksara negasi: kata yang dimulai aksara ini sering sebenarnya negasi + kata. */
const NEGASI = new Set("不沒没别別无無".split(""));
/** Kata yang sah berakhir 的 dengan bacaan dì ("sasaran"). */
const KATA_DI = new Set(["目的", "标的", "標的", "中的", "有的放矢", "众矢之的", "眾矢之的"]);

const NADA = {
  a: ["ā", "á", "ǎ", "à"],
  o: ["ō", "ó", "ǒ", "ò"],
  e: ["ē", "é", "ě", "è"],
  i: ["ī", "í", "ǐ", "ì"],
  u: ["ū", "ú", "ǔ", "ù"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ"],
} as const;

const VOKAL = "aeiouü";

function bacaKata(teks: unknown): Map<string, number[]> {
  const hasil = new Map<string, number[]>();
  if (typeof teks !== "string") return hasil;
  for (const baris of teks.split("\n")) {
    if (baris.length === 0) continue;
    const potong = baris.indexOf("\t");
    if (potong <= 0) continue;
    hasil.set(
      baris.slice(0, potong),
      baris
        .slice(potong + 1)
        .split(" ")
        .map(Number),
    );
  }
  return hasil;
}

/** Baca objek JSON hasil `scripts/siapkan-data-mandarin.mjs`. Melempar bila bentuknya salah. */
export function muatDataMandarin(mentah: unknown): DataMandarin {
  if (typeof mentah !== "object" || mentah === null) throw new Error("Data Mandarin bukan objek");
  const data = mentah as Record<string, unknown>;
  if (data.versi !== 1) throw new Error(`Versi data Mandarin tidak dikenal: ${String(data.versi)}`);
  if (!Array.isArray(data.suku) || data.suku.length === 0)
    throw new Error("Data Mandarin tanpa suku kata");

  const suku = data.suku.map((s) => String(s));
  const kata = bacaKata(data.kata);
  const aksara = bacaKata(data.aksara);
  const kecuali = bacaKata(data.kecuali);

  const peta = new Map<string, string>();
  if (typeof data.peta === "string") {
    for (const baris of data.peta.split("\n")) {
      if ([...baris].length < 2) continue;
      peta.set(baris[0] as string, baris.slice(1));
    }
  }

  const maksKata = [...kata.keys()].reduce((maks, k) => Math.max(maks, [...k].length), 1);
  const maksKecuali = [...kecuali.keys()].reduce((maks, k) => Math.max(maks, [...k].length), 1);

  // Aksara yang punya verba sebagai aksara tunggal menurut glosa CEDICT.
  const verba = new Set<string>();
  if (typeof data.verba === "string") for (const aksara of data.verba) verba.add(aksara);

  return {
    suku,
    kata,
    aksara,
    peta,
    kecuali,
    verba,
    maksKata,
    maksKecuali,
    sumber: (data.sumber ?? {}) as SumberDataMandarin,
    statistik: (data.statistik ?? {}) as Record<string, number>,
  };
}

/** Nada 1-5 dari suku kata bernomor. */
function nadaDari(suku: string): number {
  const angka = suku.codePointAt(suku.length - 1);
  const nilai = suku.slice(-1);
  return angka !== undefined && nilai >= "1" && nilai <= "5" ? Number.parseInt(nilai, 10) : 5;
}

function dasarDari(suku: string): string {
  const nada = nadaDari(suku);
  return nada >= 1 && nada <= 5 ? suku.slice(0, -1) : suku;
}

/** Posisi vokal yang diberi tanda: a > o/e, iu/ui di vokal terakhir, sisanya vokal terakhir. */
function posisiNada(dasar: string): number {
  if (dasar.includes("a")) return dasar.indexOf("a");
  if (dasar.includes("o")) return dasar.indexOf("o");
  if (dasar.includes("e")) return dasar.indexOf("e");
  if (dasar.includes("iu")) return dasar.indexOf("iu") + 1;
  if (dasar.includes("ui")) return dasar.indexOf("ui") + 1;
  for (let i = dasar.length - 1; i >= 0; i -= 1) {
    const huruf = dasar[i] as string;
    if (VOKAL.includes(huruf)) return i;
  }
  return -1;
}

/** "yin2" → "yín", "de5" → "de", "lü4" → "lǜ". */
export function sukuKeTanda(suku: string): string {
  const dasar = dasarDari(suku);
  const nada = nadaDari(suku);
  if (nada === 5) return dasar;
  const posisi = posisiNada(dasar);
  if (posisi < 0) return dasar;
  const huruf = dasar[posisi] as keyof typeof NADA;
  const tabel = NADA[huruf];
  if (!tabel) return dasar;
  const tanda = tabel[nada - 1];
  if (!tanda) return dasar;
  return `${dasar.slice(0, posisi)}${tanda}${dasar.slice(posisi + 1)}`;
}

/** Tanpa tanda nada, ü dipertahankan (aman untuk pratinjau). */
export function sukuKeTanpaNada(suku: string): string {
  return dasarDari(suku);
}

/** Tanpa tanda nada dan tanpa ü, untuk nama berkas: lü → lu. */
export function sukuKeAscii(suku: string): string {
  return dasarDari(suku).replace(/ü/g, "u");
}

function tulisSuku(suku: string, opsi: OpsiMandarin): string {
  if (opsi.gayaNada === "angka") return suku;
  if (opsi.gayaNada === "tanpa") return sukuKeTanpaNada(suku);
  return sukuKeTanda(suku);
}

interface Token {
  aksara: string[];
  suku: string[];
}

/** Bacaan satu aksara: bawaan → pengecualian tradisional → Unihan → kamus. */
function bacaanAksara(asli: string, sederhana: string, data: DataMandarin): string {
  const bawaan = BACAAAN_BAWAAN[sederhana];
  if (bawaan) return bawaan;

  const pengecualian = data.kecuali.get(asli);
  if (pengecualian?.[0] !== undefined) return data.suku[pengecualian[0]] as string;

  // kMandarin Unihan mendaftar bacaan pertama sebagai bacaan paling umum, jadi
  // ia dipakai lebih dulu; entri CEDICT hanya cadangan. Urutan CEDICT mengikuti
  // berkas, bukan pemakaian: 看 dimulai dari kān (menjaga), 要 dari yāo.
  for (const kunci of [asli, sederhana]) {
    const unihan = data.aksara.get(kunci);
    if (unihan?.[0] !== undefined) return data.suku[unihan[0]] as string;
  }

  const tunggal = data.kata.get(sederhana);
  if (tunggal?.[0] !== undefined) return data.suku[tunggal[0]] as string;

  return "?";
}

/** Pecah satu deret aksara Han menjadi token kata + bacaan bernomor. */
function bacaDeret(deret: string, data: DataMandarin): Token[] {
  const asli = [...deret];
  const sederhana = asli.map((c) => data.peta.get(c) ?? c);
  const hasil: Token[] = [];
  let i = 0;

  /** Ada kata kamus mulai di posisi `dari` dengan panjang lebih dari `lebih`. */
  const adaKataLebihPanjang = (dari: number, lebih: number): boolean => {
    const batas = Math.min(data.maksKata, asli.length - dari);
    for (let n = batas; n > lebih; n -= 1) {
      if (data.kata.has(sederhana.slice(dari, dari + n).join(""))) return true;
    }
    return false;
  };

  while (i < asli.length) {
    let cocok: Token | null = null;

    // Satu putaran per panjang: kecuali (bacaan tradisional) dan kata kamus
    // diperlakukan setara, dan yang lebih panjang menang. Urutan lama
    // (kecuali dulu, lalu kata) membuat 蘋 sebagai aksara tunggal menang atas
    // kata 蘋果, dan 藉 atas 藉口.
    for (
      let n = Math.min(Math.max(data.maksKecuali, data.maksKata), asli.length - i);
      n >= 1;
      n -= 1
    ) {
      const potonganAsli = asli.slice(i, i + n).join("");
      const pengecualian = data.kecuali.get(potonganAsli);
      if (pengecualian) {
        cocok = {
          aksara: asli.slice(i, i + n),
          suku: pengecualian.map((k) => data.suku[k] as string),
        };
        break;
      }
      if (n < 2) continue;

      const potongan = sederhana.slice(i, i + n).join("");
      const baca = data.kata.get(potongan);
      if (!baca) continue;
      // 得 netral adalah penanda komplemen, bukan bagian kata: 得很, 得了.
      // Kamus memuatnya sebagai satu entri, jadi entri seperti itu dilewati
      // supaya 得 berdiri sendiri (跑得很快 → pǎo de hěn kuài).
      const pertama = data.suku[baca[0] as number];
      if (potongan.startsWith("得") && pertama === "de5") continue;
      // 过得 juga bukan kata: 得 di sana komplemen, dan 过 tetap verba
      // (时间过得很快 → shíjiān guò de hěn kuài, bukan guòdé).
      if (potongan === "过得" || potongan === "過得") continue;
      // 的 dì "sasaran" hanya pada 目的/标的/中的. Kata lain yang berakhir 的
      // hampir selalu partikel: 无端的 → wúduān de, bukan wúduān dì (端的
      // adalah kata sastra yang jarang dipakai di lirik).
      const akhir = baca[baca.length - 1] as number;
      if (potongan.endsWith("的") && data.suku[akhir] === "di4" && !KATA_DI.has(potongan)) continue;
      // Negasi + kata: 不快 terdaftar sebagai kata, tetapi pada 不快樂 yang benar
      // adalah 不 + 快乐. Bila sesudah aksara negasi ada kata yang lebih panjang
      // daripada sisa potongan ini, negasi dibaca terpisah.
      if (NEGASI.has(potonganAsli[0] as string) && adaKataLebihPanjang(i + 1, n - 1)) continue;

      cocok = { aksara: asli.slice(i, i + n), suku: baca.map((k) => data.suku[k] as string) };
      break;
    }

    if (cocok) {
      hasil.push(cocok);
      i += cocok.aksara.length;
      continue;
    }

    const satuAsli = asli[i] as string;
    const satuSederhana = sederhana[i] as string;
    hasil.push({
      aksara: [satuAsli],
      suku: [bacaanAksara(satuAsli, satuSederhana, data)],
    });
    i += 1;
  }

  return hasil;
}

const aksaraTunggal = (token: Token | undefined): string | null =>
  token && token.aksara.length === 1 ? (token.aksara[0] as string) : null;

/**
 * Aturan konteks untuk aksara polifon yang tidak tertangkap kamus frasa.
 * Semua aturan di sini berasal dari kegagalan yang terukur pada set
 * pengembangan, bukan tebakan.
 */
function terapkanAturan(token: Token[], data: DataMandarin): void {
  for (let i = 0; i < token.length; i += 1) {
    const sekarang = token[i];
    if (!sekarang) continue;
    const aksara = aksaraTunggal(sekarang);

    // V一V / V不V: 数一数 → shǔ yī shǔ, 看一看 → kàn yī kàn.
    if (aksara !== null) {
      const tengah = aksaraTunggal(token[i + 1]);
      const kanan = aksaraTunggal(token[i + 2]);
      if ((tengah === "一" || tengah === "不") && kanan === aksara) {
        const verba = BACAAN_VERBA[aksara];
        if (verba) {
          sekarang.suku = [verba];
          const akhir = token[i + 2];
          if (akhir) akhir.suku = [verba];
        }
      }
    }

    // 得 děi: subjek/pronomina + 得 + verba. 得 de5: setelah verba.
    if (aksara === "得") {
      const kiri = aksaraTunggal(token[i - 1]);
      const kiri2 = aksaraTunggal(token[i - 2]);
      const subjek = kiri !== null && PRONOMINA.has(kiri);
      const lewatPenanda =
        kiri !== null && PENANDA_SUBJEK.has(kiri) && kiri2 !== null && PRONOMINA.has(kiri2);
      sekarang.suku = [subjek || lewatPenanda ? "dei3" : "de5"];
    }

    // 长 zhǎng hanya pada kata turunan yang tidak ada di kamus (长高, 长胖).
    if (aksara === "长" || aksara === "長") {
      const kanan = aksaraTunggal(token[i + 1]);
      if (kanan !== null && "高胖得进進辈輩".includes(kanan)) sekarang.suku = ["zhang3"];
    }

    // 穿着: verba + aspektual (穿着大衣 → chuān zhe) adalah pemakaian yang
    // jauh lebih sering. Nomina (穿着打扮, 他的穿着) tetap zhuó.
    if (sekarang.aksara.join("") === "穿着" || sekarang.aksara.join("") === "穿著") {
      const kanan = token[i + 1];
      const kananAksara = kanan === undefined ? null : (kanan.aksara[0] ?? null);
      const kiri = aksaraTunggal(token[i - 1]);
      const nomina = kananAksara === "打" || (kanan === undefined && kiri === "的");
      sekarang.suku = nomina ? ["chuan1", "zhuo2"] : ["chuan1", "zhe5"];
    }

    // 过/過 sebagai partikel aspek: netral setelah verba. Verba dikenali dari
    // glosa CEDICT untuk aksara tunggal ("to sing" → 唱), dan untuk kata majemuk
    // dianggap verba kecuali 过 diikuti 得, karena 时间过得很快 memakai 过 sebagai
    // verba bertenaga komplemen. Verba penuh sesudah adverbia (已过) tetap guò.
    if (aksara === "过" || aksara === "過") {
      const sebelumnya = token[i - 1];
      const kanan = aksaraTunggal(token[i + 1]);
      const verbaSebelum =
        sebelumnya !== undefined &&
        (sebelumnya.aksara.length >= 2 || data.verba.has(sebelumnya.aksara.join("")));
      if (verbaSebelum && kanan !== "得") {
        sekarang.suku = ["guo5"];
        // 过 aspektual hanya bisa mengikuti verba, jadi 数 di depannya adalah
        // verba "menghitung" (shǔ), bukan nomina "angka" (shù): 数过了 shǔguo le.
        const kiri = aksaraTunggal(sebelumnya);
        if (kiri === "数" || kiri === "數") sebelumnya.suku = ["shu3"];
      }
    }

    // 还: verba "kembali / mengembalikan" (huán) pada akhir baris dan sebelum
    // pronomina objek (还我). Selain itu hái "masih": 还在, 还想, 还会.
    if (aksara === "还" || aksara === "還") {
      const berikut = token[i + 1];
      const objek =
        berikut !== undefined &&
        berikut.aksara.length === 1 &&
        PRONOMINA.has(berikut.aksara[0] as string);
      if (berikut === undefined || objek) sekarang.suku = ["huan2"];
    }

    // 多少: netral pada bentuk tanya (mayoritas di lirik). Bentuk "agak/sedikit"
    // yang diikuti 有 (有点, 有些) tetap duōshǎo, sama seperti 或多或少.
    if (sekarang.aksara.join("") === "多少") {
      const berikut = token[i + 1]?.aksara[0] ?? null;
      sekarang.suku = berikut === "有" ? ["duo1", "shao3"] : ["duo1", "shao5"];
    }
  }

  // 个/個 sebagai klasifier: netral (两个 liǎng ge, 一个人 yī ge rén). Hanya
  // bila didahului numeral/demonstratif, supaya 整个 (zhěnggè) dan 个人 (gèrén)
  // tetap bernada penuh.
  const PENANDA_KLASIFIER = new Set([..."一二两三几半这這那哪每"]);
  for (const t of token) {
    if (t.aksara.length < 2 || !PENANDA_KLASIFIER.has(t.aksara[0] as string)) continue;
    for (let j = 1; j < t.aksara.length; j += 1) {
      const c = t.aksara[j] as string;
      if ((c === "个" || c === "個") && t.suku[j] === "ge4") t.suku[j] = "ge5";
    }
  }
  for (let i = 1; i < token.length; i += 1) {
    const sekarang = token[i];
    const sebelumnya = token[i - 1];
    if (!sekarang || !sebelumnya) continue;
    const c = aksaraTunggal(sekarang);
    if ((c !== "个" && c !== "個") || sekarang.suku[0] !== "ge4") continue;
    if (PENANDA_KLASIFIER.has(sebelumnya.aksara[0] as string)) sekarang.suku = ["ge5"];
  }

  // 着/过/们 menempel ke kata sebelumnya (正词法: 动词 + 着/过, nomina + 们),
  // tetapi hanya bila bacaannya netral. 着 zháo/zhuó dan 过 guò adalah kata
  // penuh, jadi tidak menempel.
  const menempel = new Set("着著过過们們".split(""));
  for (let i = 1; i < token.length; i += 1) {
    const sekarang = token[i];
    const sebelumnya = token[i - 1];
    if (!sekarang || !sebelumnya) continue;
    const aksara = aksaraTunggal(sekarang);
    if (aksara === null || !menempel.has(aksara)) continue;
    if (!/5$/.test(sekarang.suku[0] ?? "")) continue;
    // Jangan menempelkan ke pronomina: "我过了一天" → wǒ guò, bukan wǒguò.
    const kiri = aksaraTunggal(sebelumnya);
    if (kiri !== null && (PRONOMINA.has(kiri) || kiri === "不")) continue;
    sebelumnya.suku = [...sebelumnya.suku, ...sekarang.suku];
    sebelumnya.aksara = [...sebelumnya.aksara, ...sekarang.aksara];
    token.splice(i, 1);
    i -= 1;
  }
}

/**
 * Sandhi 一/不 hanya bila opsinya `tulis`; nada ketiga tidak pernah diubah.
 *
 * Aturannya bekerja per suku kata, bukan per token, karena 一/不 sering sudah
 * menjadi bagian entri kamus (一起, 一遍, 不对, 不会). Bila 一 diapit aksara yang
 * sama (V一V seperti 数一数), sandhinya dilewati: di pola itu 一 dibaca netral
 * dan mesin menuliskannya dengan nada asli.
 */
function terapkanSandhi(token: Token[], data: DataMandarin): void {
  for (let t = 0; t < token.length; t += 1) {
    const sekarang = token[t];
    if (!sekarang) continue;
    for (let i = 0; i < sekarang.aksara.length; i += 1) {
      const aksara = sekarang.aksara[i];
      if (aksara !== "一" && aksara !== "不") continue;
      if (sekarang.suku[i] === undefined) continue;
      const kiri =
        sekarang.aksara[i - 1] ??
        (i === 0 ? token[t - 1]?.aksara[(token[t - 1]?.aksara.length ?? 0) - 1] : undefined);
      const kanan =
        sekarang.aksara[i + 1] ??
        (i === sekarang.aksara.length - 1 ? token[t + 1]?.aksara[0] : undefined);
      if (aksara === "一" && kiri !== undefined && kiri === kanan) continue;

      const berikut = token[t + 1];
      const sukuBerikut =
        sekarang.suku[i + 1] ?? (i + 1 >= sekarang.suku.length ? berikut?.suku[0] : undefined);
      const aksaraBerikut =
        sekarang.aksara[i + 1] ??
        (i + 1 >= sekarang.aksara.length ? berikut?.aksara[0] : undefined);
      if (sukuBerikut === undefined) continue;

      let nadaBerikut = nadaDari(sukuBerikut);
      // Nada netral tetap dihitung dari nada kamus aksaranya: 一个 → yí ge,
      // karena 个 berbunyi ge4 dan neutralisasi tidak membatalkan sandhi.
      if (nadaBerikut === 5 && aksaraBerikut !== undefined) {
        const sederhana = data.peta.get(aksaraBerikut) ?? aksaraBerikut;
        const nomor = data.aksara.get(sederhana)?.[0] ?? data.aksara.get(aksaraBerikut)?.[0];
        const kamus = nomor === undefined ? undefined : data.suku[nomor];
        if (kamus) nadaBerikut = nadaDari(kamus);
      }

      if (aksara === "一") sekarang.suku[i] = nadaBerikut === 4 ? "yi2" : "yi4";
      else if (nadaBerikut === 4) sekarang.suku[i] = "bu2";
    }
  }
}

function kapitalkan(teks: string): string {
  const huruf = Array.from(teks);
  const indeks = huruf.findIndex((h) => h.toLowerCase() !== h.toUpperCase());
  if (indeks < 0) return teks;
  huruf[indeks] = (huruf[indeks] as string).toUpperCase();
  return huruf.join("");
}

/** Satu deret Han → teks pinyin dengan spasi kata dan apostrof. */
function tulisDeret(deret: string, data: DataMandarin, opsi: OpsiMandarin): string {
  const token = bacaDeret(deret, data);
  terapkanAturan(token, data);
  // 谁: bacaan kamus `shei2`, varian `shui2` hanya bila opsinya diminta. Nada
  // dan huruf lain tidak berubah, jadi penggantian suku cukup.
  if (opsi.varianShei === "shui") {
    for (const t of token) {
      for (let i = 0; i < t.suku.length; i += 1) {
        if (t.suku[i] === "shei2") t.suku[i] = "shui2";
      }
    }
  }
  if (opsi.sandhi === "tulis") terapkanSandhi(token, data);

  const kata: string[] = [];
  for (const t of token) {
    let isi = "";
    for (let i = 0; i < t.suku.length; i += 1) {
      const suku = t.suku[i] as string;
      const teksSuku = tulisSuku(suku, opsi);
      // 隔音符号 hanya di dalam kata: suku ini mulai a/o/e dan bukan suku
      // pertama (天安门 → tiān'ānmén, 方案 → fāng'àn, 女儿 → nǚ'ér). Antar kata
      // sudah ada spasi, jadi apostrof di sana salah: 的 + 爱好 bukan de'àihào.
      if (i > 0) {
        const hurufAwal = sukuKeTanpaNada(suku)[0] ?? "";
        if ("aoe".includes(hurufAwal)) isi += "'";
      }
      isi += teksSuku;
    }
    kata.push(isi);
  }

  return kata.join(" ");
}

function romanisasiTeks(baris: string, data: DataMandarin, opsi: OpsiMandarin): HasilRomanisasi {
  if (baris.length === 0) return { teks: "", status: "lewat" };

  const huruf = [...baris];
  let hasil = "";
  let adaHan = false;
  let perluSpasi = false;
  let i = 0;

  while (i < huruf.length) {
    const karakter = huruf[i] as string;
    if (!KARAKTER_HAN.test(karakter)) {
      hasil += karakter;
      perluSpasi = false;
      i += 1;
      continue;
    }

    let j = i;
    while (j < huruf.length && KARAKTER_HAN.test(huruf[j] as string)) j += 1;

    const pinyin = tulisDeret(huruf.slice(i, j).join(""), data, opsi);
    adaHan = adaHan || pinyin.length > 0;
    if (perluSpasi && pinyin.length > 0) hasil += " ";
    hasil += pinyin;
    perluSpasi = true;
    i = j;
  }

  return { teks: opsi.kapitalAwal ? kapitalkan(hasil) : hasil, status: adaHan ? "siap" : "lewat" };
}

function romanisasiBaris(
  baris: string,
  data: DataMandarin,
  opsi: OpsiMandarin,
  daftar: Pengecualian[],
): HasilRomanisasi {
  if (daftar.length === 0) return romanisasiTeks(baris, data, opsi);

  let teks = "";
  let adaHan = false;
  for (const potongan of potongPengecualian(baris, daftar)) {
    if (potongan.jenis === "romaji") {
      teks += potongan.isi;
      continue;
    }
    const bagian = romanisasiTeks(potongan.isi, data, opsi);
    teks += bagian.teks;
    adaHan = adaHan || bagian.status === "siap";
  }

  const akhir = opsi.kapitalAwal ? kapitalkan(teks) : teks;
  return { teks: akhir, status: adaHan ? "siap" : "lewat" };
}

/** Buat romanizer Mandarin dari data yang sudah dimuat. */
export function buatRomanizerMandarin(
  data: DataMandarin,
  daftar: Pengecualian[] = [],
): RomanizerMandarin {
  return {
    bahasa: "zh",
    romanisasi: (baris, opsi) => romanisasiBaris(baris, data, opsi, daftar),
  };
}
