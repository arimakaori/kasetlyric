import { describe, expect, it } from "vitest";
import { OPSI_BAWAAN } from "../src/lib/opsiGaya";
import type { OpsiGaya } from "../src/lib/opsiGaya";
import {
  TANDA_BACA,
  adalahKana,
  gandakanAwal,
  kanaKeRomaji,
  keKatakana,
} from "../src/lib/romaji/kana";

const opsi = (ubah: Partial<OpsiGaya> = {}): OpsiGaya => ({ ...OPSI_BAWAAN, ...ubah });

describe("keKatakana", () => {
  it("menggeser hiragana ke katakana tanpa menyentuh kanji", () => {
    expect(keKatakana("あいう")).toBe("アイウ");
    expect(keKatakana("夜が明ける")).toBe("夜ガ明ケル");
  });

  it("tidak mengubah tanda panjang atau kana yang sudah katakana", () => {
    expect(keKatakana("コーヒー")).toBe("コーヒー");
    expect(keKatakana("ぁぃ")).toBe("ァィ");
  });
});

describe("adalahKana", () => {
  it("menerima kana murni dan tanda panjang", () => {
    expect(adalahKana("いて")).toBe(true);
    expect(adalahKana("コーヒー")).toBe(true);
    expect(adalahKana("ー")).toBe(true);
  });

  it("menolak campuran kanji, Latin, atau tanda baca", () => {
    expect(adalahKana("夜")).toBe(false);
    expect(adalahKana("いて。")).toBe(false);
    expect(adalahKana("abc")).toBe(false);
    expect(adalahKana("")).toBe(false);
  });
});

describe("kanaKeRomaji — dasar", () => {
  it("mengubah gojuon dasar", () => {
    expect(kanaKeRomaji("あいうえお", opsi())).toBe("aiueo");
    expect(kanaKeRomaji("かきくけこ", opsi())).toBe("kakikukeko");
    expect(kanaKeRomaji("なにぬねの", opsi())).toBe("naninuneno");
  });

  it("memakai Hepburn: shi, chi, tsu, fu, ji", () => {
    expect(kanaKeRomaji("しちつふじ", opsi())).toBe("shichitsufuji");
  });

  it("menerima hiragana maupun katakana", () => {
    expect(kanaKeRomaji("こーひー", opsi())).toBe(kanaKeRomaji("コーヒー", opsi()));
  });

  it("mengembalikan string kosong untuk `*` dan spasi", () => {
    expect(kanaKeRomaji("*", opsi())).toBe("");
    expect(kanaKeRomaji("  ", opsi())).toBe("");
  });
});

describe("kanaKeRomaji — digraf", () => {
  it("menangani konsonan + ya/yu/yo", () => {
    expect(kanaKeRomaji("きゃきゅきょ", opsi())).toBe("kyakyukyo");
    expect(kanaKeRomaji("しゃしゅしょ", opsi())).toBe("shashusho");
    expect(kanaKeRomaji("ちゃちゅちょ", opsi())).toBe("chachucho");
    expect(kanaKeRomaji("りゃりゅりょ", opsi())).toBe("ryaryuryo");
  });

  it("menangani serapan modern", () => {
    expect(kanaKeRomaji("ふぁふぃふぇふぉ", opsi())).toBe("fafifefo");
    expect(kanaKeRomaji("てぃでぃ", opsi())).toBe("tidi");
    expect(kanaKeRomaji("ヴぁ", opsi())).toBe("va");
    expect(kanaKeRomaji("うぇ", opsi())).toBe("we");
  });
});

describe("kanaKeRomaji — sokuon", () => {
  it("menggandakan konsonan berikutnya", () => {
    expect(kanaKeRomaji("きって", opsi())).toBe("kitte");
    expect(kanaKeRomaji("まっすぐ", opsi())).toBe("massugu");
    expect(kanaKeRomaji("ずっと", opsi())).toBe("zutto");
  });

  it("memakai `t` sebelum ch", () => {
    expect(kanaKeRomaji("まっちゃ", opsi())).toBe("matcha");
  });

  it("tidak menggandakan vokal", () => {
    expect(kanaKeRomaji("あっあ", opsi())).toBe("aa");
  });

  it("meneruskan sokuon di ujung token sebagai penanda", () => {
    expect(kanaKeRomaji("がんばっ", opsi())).toBe("ganbaっ");
  });
});

describe("kanaKeRomaji — ン", () => {
  it("memberi apostrof sebelum vokal dan y", () => {
    expect(kanaKeRomaji("しんよう", opsi())).toBe("shin'you");
    expect(kanaKeRomaji("たんい", opsi())).toBe("tan'i");
  });

  it("tidak memberi apostrof sebelum konsonan", () => {
    expect(kanaKeRomaji("しんぶん", opsi())).toBe("shinbun");
    expect(kanaKeRomaji("かんたん", opsi())).toBe("kantan");
  });

  it("memakai `m` sebelum bibir hanya pada mode tradisional", () => {
    expect(kanaKeRomaji("しんぶん", opsi({ sistem: "hepburn-tradisional" }))).toBe("shimbun");
    expect(kanaKeRomaji("しんぱい", opsi({ sistem: "hepburn-tradisional" }))).toBe("shimpai");
  });
});

describe("kanaKeRomaji — vokal panjang", () => {
  it("mengikuti gaya `ou`", () => {
    expect(kanaKeRomaji("コーヒー", opsi({ vokalPanjang: "ou" }))).toBe("kouhii");
  });

  it("mengikuti gaya `oo`", () => {
    expect(kanaKeRomaji("コーヒー", opsi({ vokalPanjang: "oo" }))).toBe("koohii");
  });

  it("mengikuti gaya macron dengan mengganti vokal, bukan menambah", () => {
    expect(kanaKeRomaji("コーヒー", opsi({ vokalPanjang: "macron" }))).toBe("kōhī");
    expect(kanaKeRomaji("メロディー", opsi({ vokalPanjang: "macron" }))).toBe("merodī");
  });

  it("menulis e panjang sebagai `ei` pada gaya ou", () => {
    expect(kanaKeRomaji("せんせー", opsi({ vokalPanjang: "ou" }))).toBe("sensei");
  });

  it("tidak mengubah vokal yang ditulis kana, hanya `ー`", () => {
    // とうきょう tanpa `ー` tetap literal: 思う (omou) dan おはよう (ohayou)
    // tidak bisa dibedakan tanpa info morfologis.
    expect(kanaKeRomaji("とうきょう", opsi({ vokalPanjang: "macron" }))).toBe("toukyou");
    expect(kanaKeRomaji("おもう", opsi({ vokalPanjang: "macron" }))).toBe("omou");
  });

  it("mengabaikan tanda panjang di awal bacaan", () => {
    expect(kanaKeRomaji("ーか", opsi())).toBe("ka");
  });
});

describe("gandakanAwal", () => {
  it("menggandakan konsonan dan melewati vokal/n", () => {
    expect(gandakanAwal("te")).toBe("tte");
    expect(gandakanAwal("chiru")).toBe("tchiru");
    expect(gandakanAwal("ai")).toBe("ai");
    expect(gandakanAwal("na")).toBe("na");
  });
});

describe("TANDA_BACA", () => {
  it("memetakan tanda Jepang ke ASCII", () => {
    expect(TANDA_BACA["、"]).toBe(",");
    expect(TANDA_BACA["。"]).toBe(".");
    expect(TANDA_BACA["「"]).toBe('"');
    expect(TANDA_BACA["…"]).toBe("...");
  });
});
