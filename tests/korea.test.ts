import { describe, expect, it } from "vitest";
import dataPengecualian from "../data/overrides-korea.json";
import { OPSI_KOREA_BAWAAN } from "../src/lib/opsiKorea";
import type { OpsiKorea } from "../src/lib/opsiKorea";
import { bacaPengecualian } from "../src/lib/overrides";
import { buatRomanizerKorea } from "../src/lib/romaji/korea";

const pengecualian = bacaPengecualian(dataPengecualian);
const mesin = buatRomanizerKorea(pengecualian);
const tanpaPengecualian = buatRomanizerKorea();
const opsi: OpsiKorea = { ...OPSI_KOREA_BAWAAN };

function rom(teks: string, ubah: Partial<OpsiKorea> = {}): string {
  return mesin.romanisasi(teks, { ...opsi, ...ubah }).teks;
}

describe("RR Korea — contoh resmi", () => {
  // Daftar ini mengikuti contoh pada 국어의 로마자 표기법 (2000) dan lampirannya.
  const contoh: ReadonlyArray<[string, string]> = [
    ["백마", "baengma"],
    ["신문로", "sinmunno"],
    ["종로", "jongno"],
    ["왕십리", "wangsimni"],
    ["별내", "byeollae"],
    ["신라", "silla"],
    ["학여울", "hangnyeoul"],
    ["알약", "allyak"],
    ["해돋이", "haedoji"],
    ["같이", "gachi"],
    ["굳히다", "guchida"],
    ["좋고", "joko"],
    ["놓다", "nota"],
    ["잡혀", "japyeo"],
    ["낳지", "nachi"],
    ["묵호", "mukho"],
    ["집현전", "jiphyeonjeon"],
    ["압구정", "apgujeong"],
    ["벚꽃", "beotkkot"],
    ["꽃잎", "kkonnip"],
  ];

  it.each(contoh)("%s → %s", (masukan, harapan) => {
    expect(rom(masukan)).toBe(harapan);
  });
});

describe("RR Korea — aturan bunyi sehari-hari", () => {
  const contoh: ReadonlyArray<[string, string]> = [
    ["사랑해", "saranghae"],
    ["안녕", "annyeong"],
    ["한국", "hanguk"],
    ["감사합니다", "gamsahamnida"],
    ["음악", "eumak"],
    ["연락", "yeollak"],
    ["편리", "pyeolli"],
    ["원래", "wollae"],
    ["별로", "byeollo"],
    ["좋아", "joa"],
    ["많아", "mana"],
    ["많다", "manta"],
    ["뚫어", "ttulleo"],
    ["앉아", "anja"],
    ["없어", "eopseo"],
    ["읽어", "ilgeo"],
    ["값", "gap"],
    ["닭", "dak"],
    ["괜찮아", "gwaenchana"],
    ["국화", "gukhwa"],
  ];

  it.each(contoh)("%s → %s", (masukan, harapan) => {
    expect(rom(masukan)).toBe(harapan);
  });
});

describe("RR Korea — opsi", () => {
  it("mempertahankan spasi sumber", () => {
    expect(rom("사랑해 너를")).toBe("saranghae neoreul");
  });

  it("tidak melintasi spasi secara bawaan", () => {
    // 국 + 어 diucapkan terpisah saat lintas kata mati.
    expect(rom("한국 어")).toBe("hanguk eo");
  });

  it("melintasi spasi saat opsi dinyalakan, spasi tetap di tempatnya", () => {
    // 연음 국+어 melintasi spasi: 받침 ㄱ pindah ke onset 어.
    expect(rom("한국 어", { lintasKata: true })).toBe("hangu geo");
  });

  it("huruf kecil secara bawaan", () => {
    expect(rom("사랑")).toBe("sarang");
  });

  it("bisa mengapitalkan awal baris", () => {
    expect(rom("사랑해", { kapitalAwal: true })).toBe("Saranghae");
  });

  it("membiarkan teks Latin, angka, dan tanda baca", () => {
    expect(rom("Oh! 사랑해 3번")).toBe("Oh! saranghae 3beon");
  });

  it("jamo lepas ditulis sebagai bunyinya", () => {
    expect(rom("ㅋㅋㅋ")).toBe("kkk");
  });
});

describe("RR Korea — pengecualian dan status", () => {
  it("memakai bacaan pengecualian di tengah baris", () => {
    expect(rom("서울 신문로")).toBe("seoul sinmunno");
  });

  it("tanpa pengecualian, kata majemuk ㄴ+ㄹ jatuh ke ㄹㄹ", () => {
    // Inilah batas yang jujur: mesin tidak tahu batas morfem.
    expect(tanpaPengecualian.romanisasi("신문로", opsi).teks).toBe("sinmullo");
  });

  it("menandai baris tanpa Hangul sebagai lewat", () => {
    expect(mesin.romanisasi("YES YES", opsi)).toEqual({ teks: "YES YES", status: "lewat" });
  });

  it("menandai baris berHangul sebagai siap", () => {
    expect(mesin.romanisasi("사랑", opsi).status).toBe("siap");
  });

  it("baris kosong tetap kosong", () => {
    expect(mesin.romanisasi("", opsi)).toEqual({ teks: "", status: "lewat" });
  });
});
