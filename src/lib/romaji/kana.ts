/**
 * Konversi kana (katakana/hiragana) ke romaji dengan tabel Hepburn sendiri.
 *
 * Bacaan dari UniDic berupa katakana, termasuk tanda panjang `ー` pada kolom
 * 発音形. Karena itu kebijakan vokal panjang cukup diterapkan pada `ー`, dan
 * urutan `オウ` yang benar-benar dua vokal (mis. 思う → オモウ) tidak diubah.
 */

import type { OpsiGaya } from "../opsiGaya";

const KATAKANA = [
  ["ア", "a"],
  ["イ", "i"],
  ["ウ", "u"],
  ["エ", "e"],
  ["オ", "o"],
  ["カ", "ka"],
  ["キ", "ki"],
  ["ク", "ku"],
  ["ケ", "ke"],
  ["コ", "ko"],
  ["サ", "sa"],
  ["シ", "shi"],
  ["ス", "su"],
  ["セ", "se"],
  ["ソ", "so"],
  ["タ", "ta"],
  ["チ", "chi"],
  ["ツ", "tsu"],
  ["テ", "te"],
  ["ト", "to"],
  ["ナ", "na"],
  ["ニ", "ni"],
  ["ヌ", "nu"],
  ["ネ", "ne"],
  ["ノ", "no"],
  ["ハ", "ha"],
  ["ヒ", "hi"],
  ["フ", "fu"],
  ["ヘ", "he"],
  ["ホ", "ho"],
  ["マ", "ma"],
  ["ミ", "mi"],
  ["ム", "mu"],
  ["メ", "me"],
  ["モ", "mo"],
  ["ヤ", "ya"],
  ["ユ", "yu"],
  ["ヨ", "yo"],
  ["ラ", "ra"],
  ["リ", "ri"],
  ["ル", "ru"],
  ["レ", "re"],
  ["ロ", "ro"],
  ["ワ", "wa"],
  ["ヰ", "wi"],
  ["ヱ", "we"],
  ["ヲ", "wo"],
  ["ン", "n"],
  ["ガ", "ga"],
  ["ギ", "gi"],
  ["グ", "gu"],
  ["ゲ", "ge"],
  ["ゴ", "go"],
  ["ザ", "za"],
  ["ジ", "ji"],
  ["ズ", "zu"],
  ["ゼ", "ze"],
  ["ゾ", "zo"],
  ["ダ", "da"],
  ["ヂ", "ji"],
  ["ヅ", "zu"],
  ["デ", "de"],
  ["ド", "do"],
  ["バ", "ba"],
  ["ビ", "bi"],
  ["ブ", "bu"],
  ["ベ", "be"],
  ["ボ", "bo"],
  ["パ", "pa"],
  ["ピ", "pi"],
  ["プ", "pu"],
  ["ペ", "pe"],
  ["ポ", "po"],
  ["ヴ", "vu"],
  ["ァ", "a"],
  ["ィ", "i"],
  ["ゥ", "u"],
  ["ェ", "e"],
  ["ォ", "o"],
  ["ャ", "ya"],
  ["ュ", "yu"],
  ["ョ", "yo"],
  ["ヮ", "wa"],
  ["ヵ", "ka"],
  ["ヶ", "ke"],
] as const;

const DIGRAF = [
  ["キャ", "kya"],
  ["キュ", "kyu"],
  ["キョ", "kyo"],
  ["キェ", "kye"],
  ["ギャ", "gya"],
  ["ギュ", "gyu"],
  ["ギョ", "gyo"],
  ["ギェ", "gye"],
  ["シャ", "sha"],
  ["シュ", "shu"],
  ["ショ", "sho"],
  ["シェ", "she"],
  ["ジャ", "ja"],
  ["ジュ", "ju"],
  ["ジョ", "jo"],
  ["ジェ", "je"],
  ["チャ", "cha"],
  ["チュ", "chu"],
  ["チョ", "cho"],
  ["チェ", "che"],
  ["ニャ", "nya"],
  ["ニュ", "nyu"],
  ["ニョ", "nyo"],
  ["ヒャ", "hya"],
  ["ヒュ", "hyu"],
  ["ヒョ", "hyo"],
  ["ビャ", "bya"],
  ["ビュ", "byu"],
  ["ビョ", "byo"],
  ["ピャ", "pya"],
  ["ピュ", "pyu"],
  ["ピョ", "pyo"],
  ["ミャ", "mya"],
  ["ミュ", "myu"],
  ["ミョ", "myo"],
  ["リャ", "rya"],
  ["リュ", "ryu"],
  ["リョ", "ryo"],
  ["ファ", "fa"],
  ["フィ", "fi"],
  ["フェ", "fe"],
  ["フォ", "fo"],
  ["フュ", "fyu"],
  ["ティ", "ti"],
  ["ディ", "di"],
  ["トゥ", "tu"],
  ["ドゥ", "du"],
  ["テュ", "tyu"],
  ["デュ", "dyu"],
  ["ツァ", "tsa"],
  ["ツィ", "tsi"],
  ["ツェ", "tse"],
  ["ツォ", "tso"],
  ["ウィ", "wi"],
  ["ウェ", "we"],
  ["ウォ", "wo"],
  ["ウュ", "wyu"],
  ["ヴァ", "va"],
  ["ヴィ", "vi"],
  ["ヴェ", "ve"],
  ["ヴォ", "vo"],
  ["ヴュ", "vyu"],
  ["イェ", "ye"],
  ["クァ", "kwa"],
  ["クィ", "kwi"],
  ["クェ", "kwe"],
  ["クォ", "kwo"],
  ["グァ", "gwa"],
  ["グィ", "gwi"],
  ["グェ", "gwe"],
  ["グォ", "gwo"],
  ["スィ", "si"],
  ["ズィ", "zi"],
] as const;

const PETA_TUNGGAL = new Map<string, string>(KATAKANA);
const PETA_GANDA = new Map<string, string>(DIGRAF);

const VOKAL = new Set(["a", "i", "u", "e", "o"]);
const VOKAL_PANJANG: Record<string, string> = {
  a: "ā",
  i: "ī",
  u: "ū",
  e: "ē",
  o: "ō",
};

/** Hiragana → katakana, supaya satu tabel cukup. */
export function keKatakana(teks: string): string {
  return teks.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

export function adalahKana(teks: string): boolean {
  return /^[\u3040-\u30FF\u30FC]+$/.test(teks);
}

function panjangVokal(vokal: string, opsi: OpsiGaya): string {
  if (opsi.vokalPanjang === "macron") return VOKAL_PANJANG[vokal] ?? vokal;
  // Gaya `ou`: vokal panjang o ditulis "ou", e ditulis "ei" (jinsei, sensei).
  if (vokal === "o") return opsi.vokalPanjang === "ou" ? "u" : "o";
  if (vokal === "e") return opsi.vokalPanjang === "ou" ? "i" : "e";
  return vokal;
}

function gandakanKonsonan(romaji: string): string {
  if (romaji.startsWith("ch")) return `t${romaji}`;
  const huruf = romaji[0];
  if (!huruf || VOKAL.has(huruf) || huruf === "n") return romaji;
  return huruf + romaji;
}

/** Gandakan konsonan awal untuk sokuon yang tertinggal di ujung token. */
export function gandakanAwal(romaji: string): string {
  return gandakanKonsonan(romaji);
}

/**
 * Konversi satu bacaan kana ke romaji.
 *
 * `kana` boleh mengandung `*` (penanda kosong UniDic) atau karakter non-kana;
 * karakter seperti itu diteruskan apa adanya.
 */
export function kanaKeRomaji(kana: string, opsi: OpsiGaya): string {
  const teks = keKatakana(kana.trim());
  if (teks.length === 0 || teks === "*") return "";

  let hasil = "";
  let sokuon = false;
  let vokalTerakhir = "";

  for (let i = 0; i < teks.length; i += 1) {
    const sisa = teks.slice(i);

    if (sisa.startsWith("ッ")) {
      sokuon = true;
      continue;
    }

    if (sisa.startsWith("ー")) {
      if (vokalTerakhir) {
        if (opsi.vokalPanjang === "macron") {
          // Macron menggantikan vokal terakhir: コー → kō, bukan koō.
          hasil = hasil.slice(0, -1) + (VOKAL_PANJANG[vokalTerakhir] ?? vokalTerakhir);
        } else {
          // Gaya `ou`/`oo` menambah vokal kedua: コー → kou / koo.
          hasil += panjangVokal(vokalTerakhir, opsi);
        }
      }
      continue;
    }

    let romaji: string | undefined;
    let panjang = 1;

    if (sisa.length >= 2) {
      const ganda = PETA_GANDA.get(sisa.slice(0, 2));
      if (ganda) {
        romaji = ganda;
        panjang = 2;
      }
    }

    if (!romaji) {
      romaji = PETA_TUNGGAL.get(sisa[0] ?? "");
    }

    if (!romaji) {
      hasil += sisa[0] ?? "";
      vokalTerakhir = "";
      sokuon = false;
      continue;
    }

    if (sokuon) {
      romaji = gandakanKonsonan(romaji);
      sokuon = false;
    }

    // ン: apostrof sebelum vokal/y, dan m sebelum b/m/p pada Hepburn tradisional.
    if (romaji === "n") {
      const berikut = sisa.slice(panjang);
      const huruf = berikut[0] ?? "";
      const vokalBerikut = berikut.length > 0 && "アイウエオャュョ".includes(huruf);
      const bibir = huruf.length > 0 && "バビブベボマミムメモパピプペポ".includes(huruf);

      if (vokalBerikut || huruf === "ヤ" || huruf === "ユ" || huruf === "ヨ") {
        romaji = "n'";
      } else if (opsi.sistem === "hepburn-tradisional" && bibir) {
        romaji = "m";
      }
    }

    hasil += romaji;
    const akhir = romaji.at(-1) ?? "";
    vokalTerakhir = VOKAL.has(akhir) ? akhir : "";
    i += panjang - 1;
  }

  // Sokuon di ujung token (頑張っ + て) diteruskan sebagai penanda.
  if (sokuon) hasil += "っ";

  return hasil;
}

/** Tanda baca Jepang → padanan ASCII. Dipakai di luar segmen kana. */
export const TANDA_BACA: Record<string, string> = {
  "、": ",",
  "。": ".",
  "．": ".",
  "・": " ",
  "「": '"',
  "」": '"',
  "『": "'",
  "』": "'",
  "（": "(",
  "）": ")",
  "［": "[",
  "］": "]",
  "！": "!",
  "？": "?",
  "〜": "~",
  "～": "~",
  "：": ":",
  "；": ";",
  "…": "...",
  "‥": "..",
  "—": "-",
  "―": "-",
  "–": "-",
};
