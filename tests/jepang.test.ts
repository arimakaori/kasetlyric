/**
 * Uji romanizer Jepang dengan tokenizer palsu.
 *
 * Tokenizer asli (UniDic) berat dan butuh kamus 44 MB; di sini yang diuji hanya
 * logika perakitan: pemilihan bacaan, partikel, spasi/tempel, sokuon, apostrof,
 * tanda baca, dan kamus pengecualian. Perilaku analyzer sungguhan diuji lewat
 * golden set di `tests/golden.test.ts`.
 */

import { describe, expect, it } from "vitest";
import { OPSI_BAWAAN } from "../src/lib/opsiGaya";
import type { OpsiGaya } from "../src/lib/opsiGaya";
import { bacaPengecualian } from "../src/lib/overrides";
import { buatRomanizerJepang } from "../src/lib/romaji/jepang";
import type { TokenMirip, TokenizerMirip } from "../src/lib/romaji/jepang";

const opsi = (ubah: Partial<OpsiGaya> = {}): OpsiGaya => ({ ...OPSI_BAWAAN, ...ubah });

/** details[0]=POS, [1]=sub-POS, [6]=語彙素読み, [7]=語彙素, [9]=発音形. */
function token(
  surface: string,
  pos: string,
  baca: string,
  ucap: string,
  sub = "*",
  lemma = surface,
): TokenMirip {
  const details = new Array<string>(17).fill("*");
  details[0] = pos;
  details[1] = sub;
  details[6] = baca;
  details[7] = lemma;
  details[9] = ucap;
  return { surface, details };
}

/** Tokenizer palsu: cocokkan permukaan terpanjang dari tabel. */
function tokenizerDari(tabel: TokenMirip[]): TokenizerMirip {
  const urut = [...tabel].sort((a, b) => b.surface.length - a.surface.length);

  return {
    tokenize(teks: string): TokenMirip[] {
      const hasil: TokenMirip[] = [];
      let sisa = teks;

      while (sisa.length > 0) {
        const cocok = urut.find((t) => sisa.startsWith(t.surface));
        if (!cocok) {
          hasil.push(token(sisa[0] ?? "", "記号", "", ""));
          sisa = sisa.slice(1);
          continue;
        }
        hasil.push(cocok);
        sisa = sisa.slice(cocok.surface.length);
      }

      return hasil;
    },
  };
}

const dasar = [
  token("夜", "名詞", "ヨル", "ヨル", "普通名詞"),
  token("が", "助詞", "ガ", "ガ", "格助詞"),
  token("明ける", "動詞", "アケル", "アケル", "一般"),
  token("ここ", "代名詞", "ココ", "ココ"),
  token("に", "助詞", "ニ", "ニ", "格助詞"),
  token("いて", "動詞", "イル", "イ", "非自立可能", "居る"),
  token("て", "助詞", "テ", "テ", "接続助詞"),
];

describe("pemilihan bacaan", () => {
  it("memakai permukaan kana untuk bentuk terinfleksi", () => {
    const r = buatRomanizerJepang(tokenizerDari(dasar));
    // `いて` ber-bacaan kamus イル; permukaan kana menang → ite, bukan iru.
    expect(r.romanisasi("ここにいて", opsi()).teks).toBe("Koko ni ite");
  });

  it("memakai 発音形 untuk verba terinfleksi", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([token("行こう", "動詞", "イク", "イコー", "非自立可能", "行く")]),
    );
    expect(r.romanisasi("行こう", opsi()).teks).toBe("Ikou");
  });

  it("memakai 語彙素読み untuk nomina", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([token("氷", "名詞", "コオリ", "コーリ", "普通名詞")]),
    );
    expect(r.romanisasi("氷", opsi()).teks).toBe("Koori");
  });

  it("tidak memakai 発音形 bila kata tidak terinfleksi", () => {
    // 言う punya 発音形 ユー, tetapi bentuk kamusnya イウ; hasilnya harus `iu`.
    const r = buatRomanizerJepang(tokenizerDari([token("言う", "動詞", "イウ", "ユー", "一般")]));
    expect(r.romanisasi("言う", opsi()).teks).toBe("Iu");
  });

  it("menganalisis penanda ulang 々, bukan meneruskannya mentah", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("日々", "名詞", "ヒビ", "ヒビ", "普通名詞"),
        token("照らす", "動詞", "テラス", "テラス", "一般"),
      ]),
    );
    expect(r.romanisasi("日々照らす", opsi()).teks).toBe("Hibi terasu");
  });

  it("meneruskan kanji apa adanya bila tidak ada bacaan", () => {
    const r = buatRomanizerJepang(tokenizerDari([token("魚", "名詞", "*", "*", "普通名詞")]));
    expect(r.romanisasi("魚", opsi()).teks).toBe("魚");
  });
});

describe("partikel", () => {
  const tabel = [
    token("今日", "名詞", "キョウ", "キョー", "普通名詞"),
    token("は", "助詞", "ハ", "ワ", "係助詞"),
    token("へ", "助詞", "ヘ", "エ", "格助詞"),
    token("を", "助詞", "ヲ", "オ", "格助詞"),
  ];
  const r = buatRomanizerJepang(tokenizerDari(tabel));

  it("memakai bentuk baca (`wa`) secara bawaan", () => {
    expect(r.romanisasi("今日は", opsi()).teks).toBe("Kyou wa");
  });

  it("bisa memakai bentuk tulis (`ha`)", () => {
    expect(r.romanisasi("今日は", opsi({ partikelWa: "ha" })).teks).toBe("Kyou ha");
  });

  it("mengikuti opsi untuk へ", () => {
    expect(r.romanisasi("今日へ", opsi()).teks).toBe("Kyou e");
    expect(r.romanisasi("今日へ", opsi({ partikelE: "he" })).teks).toBe("Kyou he");
  });

  it("mengikuti opsi untuk を", () => {
    expect(r.romanisasi("今日を", opsi()).teks).toBe("Kyou o");
    expect(r.romanisasi("今日を", opsi({ partikelO: "wo" })).teks).toBe("Kyou wo");
  });
});

describe("spasi dan penempelan", () => {
  it("memberi spasi antarkata", () => {
    const r = buatRomanizerJepang(tokenizerDari(dasar));
    expect(r.romanisasi("夜が明ける", opsi()).teks).toBe("Yoru ga akeru");
  });

  it("menempelkan tanpa spasi bila opsi dimatikan", () => {
    const r = buatRomanizerJepang(tokenizerDari(dasar));
    expect(r.romanisasi("夜が明ける", opsi({ spasiKata: false })).teks).toBe("Yorugaakeru");
  });

  it("menempelkan 助動詞 ke verba sebelumnya", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("止まら", "動詞", "トマル", "トマラ", "一般", "止まる"),
        token("ない", "助動詞", "ナイ", "ナイ"),
      ]),
    );
    expect(r.romanisasi("止まらない", opsi()).teks).toBe("Tomaranai");
  });

  it("tidak menempelkan 助動詞 bila tidak didahului bentuk terinfleksi", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("静か", "形状詞", "シズカ", "シズカ", "一般"),
        token("な", "助動詞", "ダ", "ナ"),
        token("海", "名詞", "ウミ", "ウミ", "普通名詞"),
      ]),
    );
    expect(r.romanisasi("静かな海", opsi()).teks).toBe("Shizuka na umi");
  });

  it("menempelkan 接尾辞", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("速", "形容詞", "ハヤイ", "ハヤ", "一般", "速い"),
        token("さ", "接尾辞", "サ", "サ", "名詞的"),
      ]),
    );
    expect(r.romanisasi("速さ", opsi()).teks).toBe("Hayasa");
  });

  it("menempelkan konter setelah bilangan", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("一", "名詞", "イチ", "イチ", "数詞"),
        token("度", "名詞", "ド", "ド", "普通名詞"),
      ]),
    );
    expect(r.romanisasi("一度", opsi()).teks).toBe("Ichido");
  });
});

describe("sokuon lintas token", () => {
  it("meneruskan sokuon di ujung token ke kata berikutnya", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("頑張っ", "動詞", "ガンバル", "ガンバッ", "一般", "頑張る"),
        token("て", "助詞", "テ", "テ", "接続助詞"),
      ]),
    );
    expect(r.romanisasi("頑張って", opsi()).teks).toBe("Ganbatte");
  });
});

describe("apostrof", () => {
  it("menyisipkan apostrof pada ン sebelum vokal", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("しん", "名詞", "シン", "シン", "普通名詞"),
        token("よう", "接尾辞", "ヨウ", "ヨー", "名詞的"),
      ]),
    );
    expect(r.romanisasi("しんよう", opsi()).teks).toBe("Shin'you");
  });
});

describe("bacaan bergantung konteks", () => {
  it("membaca 側 sebagai soba bila berdiri sendiri sebelum に", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("君", "名詞", "キミ", "キミ", "普通名詞"),
        token("の", "助詞", "ノ", "ノ", "格助詞"),
        token("側", "名詞", "ガワ", "ガワ", "普通名詞"),
        token("に", "助詞", "ニ", "ニ", "格助詞"),
      ]),
    );
    expect(r.romanisasi("君の側に", opsi()).teks).toBe("Kimi no soba ni");
  });

  it("mempertahankan gawa bila kata benda di depan membentuk komposit", () => {
    const r = buatRomanizerJepang(
      tokenizerDari([
        token("反対", "名詞", "ハンタイ", "ハンタイ", "普通名詞"),
        token("側", "名詞", "ガワ", "ガワ", "普通名詞"),
        token("に", "助詞", "ニ", "ニ", "格助詞"),
      ]),
    );
    expect(r.romanisasi("反対側に", opsi()).teks).toBe("Hantai gawa ni");
  });

  it("membiarkan 側 tanpa に/の apa adanya", () => {
    const r = buatRomanizerJepang(tokenizerDari([token("側", "名詞", "ガワ", "ガワ", "普通名詞")]));
    expect(r.romanisasi("側", opsi()).teks).toBe("Gawa");
  });
});

describe("tanda baca dan baris non-Jepang", () => {
  const r = buatRomanizerJepang(tokenizerDari(dasar));

  it("memetakan tanda Jepang", () => {
    const hasil = r.romanisasi("夜、明ける。", opsi()).teks;
    expect(hasil).toBe("Yoru, akeru.");
  });

  it("membuang tanda baca penutup yang menggantung di ujung", () => {
    const hasil = r.romanisasi("夜。", opsi()).teks;
    expect(hasil).toBe("Yoru.");
  });

  it("melewatkan baris tanpa aksara Jepang", () => {
    expect(r.romanisasi("YES YES", opsi())).toEqual({ teks: "YES YES", status: "lewat" });
  });

  it("melewatkan baris kosong", () => {
    expect(r.romanisasi("   ", opsi())).toEqual({ teks: "", status: "lewat" });
  });

  it("mempertahankan teks Latin di dalam baris campuran", () => {
    const hasil = r.romanisasi("I love you 夜", opsi()).teks;
    expect(hasil).toBe("I love you yoru");
  });

  it("mengapitalkan hanya bila huruf pertama baris berupa Latin", () => {
    expect(r.romanisasi("夜 夜", opsi({ kapitalAwal: false })).teks).toBe("yoru yoru");
  });
});

describe("kapital awal", () => {
  const r = buatRomanizerJepang(tokenizerDari(dasar));

  it("mengapitalkan huruf pertama", () => {
    expect(r.romanisasi("夜が明ける", opsi({ kapitalAwal: true })).teks).toBe("Yoru ga akeru");
  });

  it("membiarkan huruf kecil bila opsi mati", () => {
    expect(r.romanisasi("夜が明ける", opsi({ kapitalAwal: false })).teks).toBe("yoru ga akeru");
  });
});

describe("kamus pengecualian", () => {
  const pengecualian = bacaPengecualian([
    { pola: "本気", bacaan: "maji" },
    { pola: "エンドロール", bacaan: "End roll" },
    { pola: "明日", bacaan: "あした" },
  ]);

  const r = buatRomanizerJepang(
    tokenizerDari([
      token("本気", "名詞", "ホンキ", "ホンキ", "普通名詞"),
      token("明日", "名詞", "アス", "アス", "普通名詞"),
      token("で", "助詞", "デ", "デ", "格助詞"),
    ]),
    pengecualian,
  );

  it("mengganti bacaan dengan nilai literal", () => {
    expect(r.romanisasi("本気", opsi()).teks).toBe("Maji");
  });

  it("mengonversi nilai kana menjadi romaji", () => {
    expect(r.romanisasi("明日で", opsi()).teks).toBe("Ashita de");
  });

  it("memakai pola terpanjang", () => {
    expect(r.romanisasi("エンドロール", opsi()).teks).toBe("End roll");
  });
});
