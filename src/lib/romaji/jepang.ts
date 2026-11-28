/** Romanizer bahasa Jepang: analyzer UniDic → bacaan → romaji. */

import type { OpsiGaya } from "../opsiGaya";
import { bacaPengecualian, potongPengecualian } from "../overrides";
import type { Pengecualian } from "../overrides";
import type { HasilRomanisasi, Romanizer } from "./index";
import { TANDA_BACA, adalahKana, gandakanAwal, kanaKeRomaji } from "./kana";

/** Bentuk token yang dibutuhkan dari analyzer; sengaja tidak terikat tipe WASM. */
export interface TokenMirip {
  surface: string;
  details: string[];
  isUnknown?: boolean;
}

export interface TokenizerMirip {
  tokenize(teks: string): TokenMirip[];
}

// Rentang Jepang, termasuk penanda ulang 々〆〇 (U+3005–U+3007) yang sering
// muncul di lirik (日々, 時々) dan harus ikut dianalisis, bukan diteruskan mentah.
const RE_JEPANG = /[\u3005-\u3007\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]+/;
const RE_ALFANUMERIK = /[A-Za-z0-9]+/;

const BUKA = new Set(['"', "'", "(", "["]);
const TUTUP = new Set(['"', "'", ")", "]", ",", ".", "!", "?", ";", ":"]);

/** Kata bilangan yang menempel ke angka di depannya (一度 → ichido). */
const KONTER = new Set([
  "度",
  "回",
  "人",
  "個",
  "年",
  "月",
  "日",
  "時",
  "分",
  "秒",
  "階",
  "冊",
  "枚",
  "台",
  "匹",
  "杯",
  "件",
  "番",
  "位",
  "割",
  "倍",
  "点",
  "歳",
  "才",
  "円",
  "泊",
  "組",
  "軒",
  "羽",
  "頭",
  "通",
  "着",
  "足",
  "本",
  "杯",
  "周",
  "層",
  "隻",
]);

type Bagian = { jenis: "kata" | "tanda" | "buka"; teks: string; tempel?: boolean };

interface InfoToken {
  pos: string;
  sub: string;
  surface: string;
}

/**
 * Bacaan yang bergantung konteks.
 *
 * `側` berdiri sendiri lalu diikuti `に`/`の` dibaca そば (君の側に → kimi no soba
 * ni). Tetapi bila kata benda di depannya membentuk komposit (反対側, 駅側),
 * bacaannya tetap がわ. Bentuk yang sudah menyatu sebagai satu token seperti
 * 両側/内側/右側 tidak pernah sampai ke sini.
 */
function bacaanKonteks(
  token: TokenMirip,
  sebelumnya: TokenMirip | undefined,
  berikut: TokenMirip | undefined,
): string | null {
  if (token.surface !== "側") return null;
  if (berikut?.surface !== "に" && berikut?.surface !== "の") return null;

  const posSebelum = sebelumnya?.details?.[0] ?? "";
  if (posSebelum === "名詞" || posSebelum === "接頭辞") return null;

  return "ソバ";
}

function bacaBacaan(token: TokenMirip): string {
  const pos = token.details?.[0] ?? "";
  const baca = token.details?.[6] ?? "";
  const ucap = token.details?.[9] ?? "";
  const lemma = token.details?.[7] ?? "";

  const sah = (nilai: string) => nilai.length > 0 && nilai !== "*";

  // Bentuk terinfleksi: 発音形 (9) mengikuti permukaan, 語彙素読み (6) tidak.
  // Contoh: 行こう → イコー (bukan イク), 止まら → トマラ (bukan トマル).
  //
  // Tapi bila permukaan sama dengan bentuk kamus, kata itu tidak terinfleksi,
  // sehingga bacaan kamus yang benar: 言う → イウ, bukan 発音形 ユー.
  const terinfleksi = lemma.length > 0 && lemma !== "*" && lemma !== token.surface;
  const utamakanUcapan = (pos === "動詞" || pos === "形容詞" || pos === "助動詞") && terinfleksi;

  if (utamakanUcapan) {
    if (sah(ucap)) return ucap;
    if (sah(baca)) return baca;
  } else {
    // Nomina memakai bacaan kamus: 東京 → トウキョウ, 氷 → コオリ.
    if (sah(baca)) return baca;
    if (sah(ucap)) return ucap;
  }

  return "";
}

function partikel(token: TokenMirip, opsi: OpsiGaya): string | null {
  if (token.details?.[0] !== "助詞") return null;

  const baca = token.details?.[6] ?? "";
  const ucap = token.details?.[9] ?? "";

  if (token.surface === "は") return opsi.partikelWa === "ha" ? baca : ucap;
  if (token.surface === "へ") return opsi.partikelE === "he" ? baca : ucap;
  if (token.surface === "を") return opsi.partikelO === "wo" ? baca : ucap;

  return null;
}

/** Apakah token ini menempel ke kata sebelumnya tanpa spasi. */
function harusTempel(token: TokenMirip, sebelumnya: InfoToken | null): boolean {
  const pos = token.details?.[0] ?? "";
  const sub = token.details?.[1] ?? "";

  const sebelumnyaPunyaBentuk =
    sebelumnya !== null &&
    (sebelumnya.pos === "動詞" || sebelumnya.pos === "形容詞" || sebelumnya.pos === "助動詞");

  if (pos === "助動詞") return sebelumnyaPunyaBentuk;
  if (pos === "動詞" && sub === "非自立可能") return sebelumnyaPunyaBentuk;
  if (pos === "助詞" && sub === "接続助詞") return sebelumnya !== null;
  if (pos.startsWith("接尾辞")) return true;

  if (
    pos === "名詞" &&
    sub === "普通名詞" &&
    sebelumnya?.pos === "名詞" &&
    sebelumnya.sub === "数詞" &&
    KONTER.has(token.surface)
  ) {
    return true;
  }

  return false;
}

function rakit(bagian: Bagian[], opsi: OpsiGaya): string {
  let hasil = "";
  let tempelLangsung = false;

  for (const b of bagian) {
    if (b.teks.length === 0) continue;

    if (b.jenis === "tanda") {
      if (b.teks === " " && !opsi.spasiKata) continue;
      hasil += b.teks;
      tempelLangsung = false;
      continue;
    }

    if (b.jenis === "buka") {
      if (opsi.spasiKata && hasil.length > 0 && !hasil.endsWith(" ")) hasil += " ";
      hasil += b.teks;
      tempelLangsung = true;
      continue;
    }

    const perluSpasi =
      opsi.spasiKata && !tempelLangsung && !b.tempel && hasil.length > 0 && !hasil.endsWith(" ");

    if (perluSpasi) hasil += " ";
    // Apostrof setelah ン sebelum vokal/y: shin'you, tan'i.
    else if (hasil.endsWith("n") && /^[aeiouy]/.test(b.teks)) hasil += "'";
    hasil += b.teks;
    tempelLangsung = false;
  }

  return hasil.replace(/\s+/g, " ").trim();
}

function kapitalkan(teks: string): string {
  const cocok = /[a-zA-Z]/.exec(teks);
  if (!cocok) return teks;
  const i = cocok.index;
  return teks.slice(0, i) + teks[i]!.toUpperCase() + teks.slice(i + 1);
}

function romajiToken(
  token: TokenMirip,
  opsi: OpsiGaya,
  sebelumnya?: TokenMirip,
  berikut?: TokenMirip,
): Bagian | null {
  const permukaan = token.surface;

  if (permukaan.length === 0) return null;

  const tanda = TANDA_BACA[permukaan];
  if (tanda !== undefined) {
    if (BUKA.has(tanda)) return { jenis: "buka", teks: tanda };
    if (TUTUP.has(tanda)) return { jenis: "tanda", teks: tanda };
    return { jenis: "tanda", teks: tanda };
  }

  if (token.details?.[0] === "補助記号") return { jenis: "tanda", teks: "" };

  const bacaPartikel = partikel(token, opsi);
  if (bacaPartikel !== null) {
    return { jenis: "kata", teks: kanaKeRomaji(bacaPartikel, opsi) };
  }

  // Permukaan yang seluruhnya kana sudah merupakan pelafalan itu sendiri.
  // Ini menghindari bacaan kamus untuk bentuk terinfleksi (いて → イル).
  if (adalahKana(permukaan)) {
    return { jenis: "kata", teks: kanaKeRomaji(permukaan, opsi) };
  }

  const konteks = bacaanKonteks(token, sebelumnya, berikut);
  if (konteks !== null) {
    return { jenis: "kata", teks: kanaKeRomaji(konteks, opsi) };
  }

  const bacaan = bacaBacaan(token);

  if (bacaan.length === 0) {
    return { jenis: "kata", teks: permukaan };
  }

  return { jenis: "kata", teks: kanaKeRomaji(bacaan, opsi) };
}

/** Sokuon di ujung token menempel ke kata berikutnya: 頑張っ + て → gantte. */
function teruskanSokuon(bagian: Bagian[]): void {
  for (let i = 0; i < bagian.length; i += 1) {
    const b = bagian[i]!;
    if (b.jenis !== "kata" || !b.teks.endsWith("っ")) continue;

    b.teks = b.teks.slice(0, -1);

    for (let j = i + 1; j < bagian.length; j += 1) {
      const berikut = bagian[j]!;
      if (berikut.jenis !== "kata" || berikut.teks.length === 0) continue;
      berikut.teks = gandakanAwal(berikut.teks);
      break;
    }
  }
}

function bagianDariTeks(teks: string, tokenizer: TokenizerMirip, opsi: OpsiGaya): Bagian[] {
  const bagian: Bagian[] = [];
  let sisa = teks;

  while (sisa.length > 0) {
    const jepang = RE_JEPANG.exec(sisa);

    if (!jepang || jepang.index > 0) {
      const panjang = jepang ? jepang.index : sisa.length;
      bagian.push(...bagianDariLatin(sisa.slice(0, panjang)));
      sisa = sisa.slice(panjang);
      continue;
    }

    const potongan = jepang[0];
    sisa = sisa.slice(potongan.length);

    let token: TokenMirip[];
    try {
      token = tokenizer.tokenize(potongan);
    } catch {
      bagian.push({ jenis: "kata", teks: potongan });
      continue;
    }

    let sebelumnya: InfoToken | null = null;
    for (let i = 0; i < token.length; i += 1) {
      const t = token[i]!;
      const b = romajiToken(t, opsi, token[i - 1], token[i + 1]);
      if (!b) continue;

      if (b.jenis === "kata") {
        b.tempel = harusTempel(t, sebelumnya);
        sebelumnya = {
          pos: t.details?.[0] ?? "",
          sub: t.details?.[1] ?? "",
          surface: t.surface,
        };
      }

      bagian.push(b);
    }
  }

  teruskanSokuon(bagian);
  return bagian;
}

function bagianDariLatin(teks: string): Bagian[] {
  const bagian: Bagian[] = [];
  let sisa = teks;

  while (sisa.length > 0) {
    const alfa = RE_ALFANUMERIK.exec(sisa);

    if (!alfa || alfa.index > 0) {
      const panjang = alfa ? alfa.index : sisa.length;
      for (const huruf of sisa.slice(0, panjang)) {
        if (/\s/.test(huruf)) {
          bagian.push({ jenis: "tanda", teks: " " });
          continue;
        }
        const tanda = TANDA_BACA[huruf] ?? huruf;
        bagian.push({
          jenis: BUKA.has(tanda) ? "buka" : TUTUP.has(tanda) ? "tanda" : "kata",
          teks: tanda,
        });
      }
      sisa = sisa.slice(panjang);
      continue;
    }

    bagian.push({ jenis: "kata", teks: alfa[0] });
    sisa = sisa.slice(alfa[0].length);
  }

  return bagian;
}

export function buatRomanizerJepang(
  tokenizer: TokenizerMirip,
  pengecualian: Pengecualian[] = [],
): Romanizer {
  return {
    bahasa: "ja",
    romanisasi(baris: string, opsi: OpsiGaya): HasilRomanisasi {
      const bersih = baris.trim();
      if (bersih.length === 0) return { teks: "", status: "lewat" };
      if (!RE_JEPANG.test(bersih)) return { teks: bersih, status: "lewat" };

      const bagian: Bagian[] = [];

      for (const potongan of potongPengecualian(bersih, pengecualian)) {
        if (potongan.jenis === "romaji") {
          const nilai = adalahKana(potongan.isi) ? kanaKeRomaji(potongan.isi, opsi) : potongan.isi;
          bagian.push({ jenis: "kata", teks: nilai });
          continue;
        }

        bagian.push(...bagianDariTeks(potongan.isi, tokenizer, opsi));
      }

      teruskanSokuon(bagian);

      const hasil = rakit(bagian, opsi);
      const teks = opsi.kapitalAwal ? kapitalkan(hasil) : hasil;

      return { teks, status: teks.length > 0 ? "siap" : "gagal" };
    },
  };
}

export { bacaPengecualian };
