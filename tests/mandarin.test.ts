/**
 * Uji unit mesin romanisasi Mandarin.
 *
 * Yang diuji di sini adalah aturan yang tidak bergantung pada golden set:
 * penempatan tanda nada, apostrof, gaya keluaran, polifon yang punya aturan
 * konteks, pemetaan aksara tradisional, dan bentuk data.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  KUNCI_OPSI_MANDARIN,
  OPSI_MANDARIN_BAWAAN,
  normalisasiOpsiMandarin,
} from "../src/lib/opsiMandarin";
import type { OpsiMandarin } from "../src/lib/opsiMandarin";
import { SEMUA_CONTOH } from "../src/lib/mandarin/contoh";
import {
  buatRomanizerMandarin,
  muatDataMandarin,
  sukuKeAscii,
  sukuKeTanda,
  sukuKeTanpaNada,
} from "../src/lib/romaji/mandarin";

const AKAR = process.cwd();
const dataMentah = JSON.parse(
  readFileSync(join(AKAR, "public", "data-mandarin", "pinyin.json"), "utf8"),
);
const data = muatDataMandarin(dataMentah);
const roman = buatRomanizerMandarin(data);

const opsi = (sebagian: Partial<OpsiMandarin> = {}): OpsiMandarin => ({
  ...OPSI_MANDARIN_BAWAAN,
  ...sebagian,
});

const hasil = (zh: string, sebagian: Partial<OpsiMandarin> = {}) =>
  roman.romanisasi(zh, opsi(sebagian)).teks;

describe("penulisan suku kata", () => {
  it("menaruh tanda nada menurut Hanyu Pinyin", () => {
    expect(sukuKeTanda("hao3")).toBe("hǎo");
    expect(sukuKeTanda("shui3")).toBe("shuǐ");
    expect(sukuKeTanda("liu2")).toBe("liú");
    expect(sukuKeTanda("gui1")).toBe("guī");
    expect(sukuKeTanda("lü4")).toBe("lǜ");
    expect(sukuKeTanda("nü3")).toBe("nǚ");
    expect(sukuKeTanda("xue2")).toBe("xué");
    expect(sukuKeTanda("de5")).toBe("de");
  });

  it("vokal a menang atas o/e, lalu o/e, lalu iu/ui di vokal kedua", () => {
    expect(sukuKeTanda("xiao3")).toBe("xiǎo"); // a menang
    expect(sukuKeTanda("shou3")).toBe("shǒu"); // o menang
    expect(sukuKeTanda("dui4")).toBe("duì"); // ui → i
    expect(sukuKeTanda("jiu3")).toBe("jiǔ"); // iu → u
    expect(sukuKeTanda("hui4")).toBe("huì");
    expect(sukuKeTanda("qiu2")).toBe("qiú");
  });

  it("menyediakan bentuk tanpa nada dan bentuk ASCII untuk nama berkas", () => {
    expect(sukuKeTanpaNada("lü4")).toBe("lü");
    expect(sukuKeAscii("lü4")).toBe("lu");
    expect(sukuKeTanpaNada("hao3")).toBe("hao");
  });
});

describe("aturan konteks", () => {
  it("membedakan 得 děi, dé, dan de", () => {
    expect(hasil("你得早点睡")).toBe("nǐ děi zǎodiǎn shuì");
    expect(hasil("他跑得很快")).toBe("tā pǎo de hěn kuài");
    expect(hasil("我觉得")).toBe("wǒ juéde");
  });

  it("membedakan 长 cháng dan zhǎng", () => {
    expect(hasil("这条路很长")).toBe("zhè tiáo lù hěn cháng");
    expect(hasil("孩子长大了")).toBe("háizi zhǎngdà le");
  });

  it("membedakan 着 zhe, zháo, dan zhuó", () => {
    expect(hasil("我穿着大衣")).toBe("wǒ chuānzhe dàyī");
    expect(hasil("别着急")).toBe("bié zháojí");
    expect(hasil("着火了")).toBe("zháohuǒ le");
  });

  it("membedakan 行 xíng dan háng", () => {
    expect(hasil("他在银行工作")).toBe("tā zài yínháng gōngzuò");
    expect(hasil("我们行走")).toBe("wǒmen xíngzǒu");
  });

  it("membedakan 觉 jué dan jiào", () => {
    expect(hasil("我觉得")).toBe("wǒ juéde");
    expect(hasil("我睡觉了")).toBe("wǒ shuìjiào le");
  });

  it("membedakan 为 wéi dan wèi", () => {
    expect(hasil("我认为")).toBe("wǒ rènwéi");
    expect(hasil("为了你")).toBe("wèile nǐ");
  });

  it("membaca 数 shǔ pada pola V一V dan shù pada kata benda", () => {
    expect(hasil("数一数")).toBe("shǔ yī shǔ");
    expect(hasil("数学很难")).toBe("shùxué hěn nán");
  });
});

/**
 * Setiap tes di sini berasal dari kalimat baru yang ditulis untuk menguji satu
 * aturan, bukan dari baris lirik atau baris golden. Aturan yang diuji berasal
 * dari kegagalan yang terdokumentasi di docs/SUMBER-GOLDEN-MANDARIN.md.
 */
describe("perbaikan aturan Tahap 2", () => {
  it("membaca 过 sebagai partikel aspek bernada netral setelah verba", () => {
    expect(hasil("我们去年去过上海")).toBe("wǒmen qùnián qùguo shànghǎi");
    expect(hasil("这首歌我听过")).toBe("zhè shǒu gē wǒ tīngguo");
    expect(hasil("我去过杭州")).toBe("wǒ qùguo hángzhōu");
  });

  it("tetap membaca 过 bernada penuh saat ia verba penuh", () => {
    expect(hasil("时间已过午夜")).toBe("shíjiān yǐ guò wǔyè");
    expect(hasil("日子过得真快")).toBe("rìzi guò de zhēn kuài");
  });

  it("memisahkan 数 shǔ dari 过 aspektual", () => {
    expect(hasil("我把星星数过了")).toBe("wǒ bǎ xīngxing shǔguo le");
  });

  it("memakai 多少 duōshao pada bentuk tanya dan duōshǎo sebelum 有", () => {
    expect(hasil("这本书多少钱")).toBe("zhè běn shū duōshao qián");
    expect(hasil("他多少有点紧张")).toBe("tā duōshǎo yǒudiǎn jǐnzhāng");
    expect(hasil("事情或多或少会变")).toBe("shìqing duōshǎohuòshǎo huì biàn");
  });

  it("membedakan 泊 bó dan pō", () => {
    expect(hasil("小船泊在岸边")).toBe("xiǎochuán bó zài ànbiān");
    expect(hasil("湖泊结冰了")).toBe("húpō jiébīng le");
    expect(hasil("现场一片血泊")).toBe("xiànchǎng yī piàn xuèpō");
  });

  it("membaca 个 netral sebagai klasifier", () => {
    expect(hasil("三个朋友一起走")).toBe("sān ge péngyou yīqǐ zǒu");
    expect(hasil("我们两个都去了")).toBe("wǒmen liǎng ge dōu qù le");
    // 整个 bukan klasifier, jadi nada penuh.
    expect(hasil("整个下午都在下雨")).toContain("zhěnggè");
  });

  it("membedakan 还 huán dan hái", () => {
    expect(hasil("我明天还你钱")).toBe("wǒ míngtiān huán nǐ qián");
    expect(hasil("借的书还没还")).toBe("jiè de shū hái méi huán");
  });

  it("membaca 尽 jìn dan 舍 shè sebagai aksara tunggal", () => {
    expect(hasil("他用尽了力气")).toContain("jìn");
    expect(hasil("他在客舍住了一夜")).toContain("shè");
  });

  it("tidak menyatukan pronomina dengan verba lewat entri slang", () => {
    expect(hasil("我去过北京")).toBe("wǒ qùguo běijīng");
  });
});

describe("adjudikasi lirik Tahap 2", () => {
  it("memisahkan negasi dari kata yang lebih panjang", () => {
    expect(hasil("不快乐")).toBe("bù kuàilè");
    expect(hasil("不错的天气")).toBe("bùcuò de tiānqì");
    expect(hasil("不客气")).toBe("bùkèqi");
  });

  it("memakai kata kamus yang lebih panjang daripada bacaan aksara tunggal", () => {
    expect(hasil("紅蘋果")).toBe("hóng píngguǒ");
    expect(hasil("藉口請")).toBe("jièkǒu qǐng");
  });

  it("tidak memakai nama diri yang berakhir partikel", () => {
    expect(hasil("最美的邂逅")).toBe("zuì měi de xièhòu");
    expect(hasil("无端的被你")).toBe("wú duān de bèi nǐ");
  });

  it("membaca 结果 jiéguǒ dan 迹 jì", () => {
    expect(hasil("结果都一样")).toBe("jiéguǒ dōu yīyàng");
    expect(hasil("留下的痕跡")).toBe("liúxià de hénjì");
  });

  it("membaca 为 tunggal sebagai wèi", () => {
    expect(hasil("为爱痴狂")).toBe("wèi ài chī kuáng");
    expect(hasil("我认为")).toBe("wǒ rènwéi");
  });
});

describe("sandhi 一 dan 不", () => {
  it("menulis nada asli secara bawaan", () => {
    expect(hasil("一起")).toBe("yīqǐ");
    expect(hasil("不对")).toBe("bùduì");
    expect(hasil("一遍")).toBe("yībiàn");
    // 一 di depan suku kata nada lain tetap nada asli, termasuk saat berdiri sendiri.
    expect(hasil("一天")).toBe("yī tiān");
  });

  it("menulis sandhi hanya bila opsinya diminta", () => {
    expect(hasil("一起", { sandhi: "tulis" })).toBe("yìqǐ");
    expect(hasil("不对", { sandhi: "tulis" })).toBe("búduì");
    expect(hasil("一遍", { sandhi: "tulis" })).toBe("yíbiàn");
    expect(hasil("一天", { sandhi: "tulis" })).toBe("yì tiān");
    expect(hasil("一个", { sandhi: "tulis" })).toBe("yíge");
  });

  it("tidak pernah menulis sandhi nada ketiga", () => {
    expect(hasil("你好")).toBe("nǐhǎo");
    expect(hasil("很好", { sandhi: "tulis" })).toBe("hěn hǎo");
  });

  it("melewati sandhi 一 pada pola V一V", () => {
    // 数一数: 一 dibaca netral di pola itu, mesin menuliskan nada aslinya.
    expect(hasil("数一数", { sandhi: "tulis" })).toBe("shǔ yī shǔ");
  });
});

describe("gaya keluaran", () => {
  it("mendukung tanda, angka, dan tanpa nada", () => {
    expect(hasil("我们", { gayaNada: "tanda" })).toBe("wǒmen");
    expect(hasil("我们", { gayaNada: "angka" })).toBe("wo3men5");
    expect(hasil("我们", { gayaNada: "tanpa" })).toBe("women");
  });

  it("menambah apostrof sebelum a/o/e setelah suku kata berakhir vokal", () => {
    expect(hasil("西安")).toBe("xī'ān");
    expect(hasil("天安门")).toBe("tiān'ānmén");
    expect(hasil("方案")).toBe("fāng'àn");
    // Apostrof tetap ada pada keluaran tanpa nada.
    expect(hasil("西安", { gayaNada: "tanpa" })).toBe("xi'an");
    expect(hasil("天安门", { gayaNada: "tanpa" })).toBe("tian'anmen");
    expect(hasil("方案", { gayaNada: "tanpa" })).toBe("fang'an");
  });

  it("mengapitalkan huruf pertama bila diminta", () => {
    expect(hasil("你好世界", { kapitalAwal: true })).toMatch(/^[A-Z]/);
    expect(hasil("你好世界")).toMatch(/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/);
  });

  it("menulis 谁 shéi secara bawaan dan shuí bila opsinya diminta", () => {
    expect(hasil("谁在唱歌")).toBe("shéi zài chànggē");
    expect(hasil("谁在唱歌", { varianShei: "shui" })).toBe("shuí zài chànggē");
    expect(hasil("誰會令你流淚", { varianShei: "shui" })).toContain("shuí");
    expect(hasil("谁知")).toContain("shéi");
  });

  it("mengembalikan status lewat untuk baris tanpa aksara Han", () => {
    expect(roman.romanisasi("", opsi())).toEqual({ teks: "", status: "lewat" });
    expect(roman.romanisasi("hello", opsi()).status).toBe("lewat");
  });

  it("mempertahankan teks non-Han di antara aksara", () => {
    expect(hasil("我 love 你")).toBe("wǒ love nǐ");
  });
});

/**
 * Contoh di panel opsi gaya adalah teks tetap, karena menghitungnya di komponen
 * berarti memuat data 3,3 MB hanya untuk membuka halaman. Uji ini yang menjaga
 * teks itu tetap sama dengan keluaran mesin; kalau mesin berubah, tes gagal dan
 * contohnya harus diperbarui.
 */
describe("contoh panel opsi gaya", () => {
  for (const kelompok of SEMUA_CONTOH) {
    for (const varian of kelompok.varian) {
      it(`${kelompok.sumber} → ${varian.hasil} (${varian.nama})`, () => {
        expect(hasil(kelompok.sumber, varian.opsi)).toBe(varian.hasil);
      });
    }
  }
});

describe("aksara tradisional", () => {
  const kasus: Array<[string, string]> = [
    ["頭髮", "tóufa"],
    ["後來", "hòulái"],
    ["裡面", "lǐmiàn"],
    ["乾淨", "gānjìng"],
    ["乾淨", "gānjìng"],
    ["臺灣", "táiwān"],
    ["一隻", "yī zhī"],
    ["麵包", "miànbāo"],
    ["看著", "kànzhe"],
    ["我們", "wǒmen"],
    ["過去", "guòqù"],
    ["還是", "háishi"],
    ["為什麼", "wèishénme"],
    ["數學", "shùxué"],
    ["覺得", "juéde"],
    ["說話", "shuōhuà"],
  ];

  for (const [zh, pinyin] of kasus) {
    it(`membaca ${zh} sebagai ${pinyin}`, () => {
      expect(hasil(zh)).toBe(pinyin);
    });
  }

  it("tidak mengubah 什么 menjadi bentuk varian 幺", () => {
    // CEDICT memuat 么 sebagai "variant of 幺"; peta tradisional->sederhana
    // diambil dari Unihan justru supaya kata umum ini tidak rusak.
    expect(data.peta.get("么")).toBeUndefined();
    expect(hasil("什么")).toBe("shénme");
    expect(hasil("為什麼")).toBe("wèishénme");
  });
});

describe("bentuk data", () => {
  it("memuat provenans dan lisensi", () => {
    expect(data.sumber.unihan).toMatch(/Unicode/);
    expect(data.sumber.cedictSha256).toMatch(/^[0-9A-F]{64}$/);
    expect(data.sumber.lisensiData).toMatch(/CC BY-SA/);
    expect(data.sumber.skrip).toBe("scripts/siapkan-data-mandarin.mjs");
  });

  it("hanya berisi suku kata bernomor yang sah", () => {
    const sah = /^[a-zü]+[1-5]$/;
    expect(data.suku.length).toBeGreaterThan(1000);
    expect(data.suku.filter((s) => !sah.test(s))).toEqual([]);
  });

  it("menyimpan cukup banyak entri untuk lirik", () => {
    expect(data.kata.size).toBeGreaterThan(100000);
    expect(data.aksara.size).toBeGreaterThan(40000);
    expect(data.statistik.kataDibuang).toBeGreaterThan(0);
  });

  it("menolak versi data yang tidak dikenal", () => {
    expect(() => muatDataMandarin({ versi: 99 })).toThrow(/Versi data/);
    expect(() => muatDataMandarin({ versi: 1, suku: [] })).toThrow(/suku kata/);
  });
});

describe("opsi tersimpan", () => {
  it("memakai kunci localStorage yang stabil", () => {
    expect(KUNCI_OPSI_MANDARIN).toBe("kasetlyric:opsi-mandarin");
  });

  it("membersihkan objek tak dikenal", () => {
    expect(normalisasiOpsiMandarin(null)).toEqual(OPSI_MANDARIN_BAWAAN);
    expect(normalisasiOpsiMandarin({ gayaNada: "ngawur" }).gayaNada).toBe("tanda");
    expect(normalisasiOpsiMandarin({ sandhi: "tulis" }).sandhi).toBe("tulis");
    expect(normalisasiOpsiMandarin({ kapitalAwal: "ya" }).kapitalAwal).toBe(false);
    expect(normalisasiOpsiMandarin({ varianShei: "shui" }).varianShei).toBe("shui");
    expect(normalisasiOpsiMandarin({ varianShei: "ngawur" }).varianShei).toBe("shei");
  });
});
