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
    ["뚫어", "ttureo"],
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

describe("RR Korea — 받침 ㅎ (표준 발음법 제12항)", () => {
  // Kalimat di bawah bukan baris golden: ditulis untuk mengunci tiap pasal.
  // - 제12항 1: ㅎ(ㄶ, ㅀ) 뒤에 ㄱ/ㄷ/ㅈ → ㅋ/ㅌ/ㅊ.
  // - 제12항 2: ㄱ/ㄷ/ㅂ/ㅈ 뒤에 ㅎ → ㅋ/ㅌ/ㅍ/ㅊ. ㅎ + ㅅ → ㅆ.
  // - 제12항 붙임 1: 받침 ㄱ(ㄺ), ㅂ(ㄼ, ㄿ, ㅄ), ㄵ 뒤에 ㅎ이 결합 → ㅋ/ㅍ/ㄴㅊ.
  // - 제12항 붙임 2: 받침 yang berbunyi [ㄷ] (ㅅ/ㅆ/ㅈ/ㅊ/ㅌ) + ㅎ → ㅌ.
  //   국어의 로마자 표기법 제3장 제1항 4: ㅎ을 밝혀 적지 않고 소리 나는 대로.
  // - 제12항 4: ㅎ(ㄶ, ㅀ) 뒤에 모음으로 시작된 어미 → ㅎ lenyap.
  const contoh: ReadonlyArray<[string, string, string]> = [
    ["못해", "motae", "붙임 2"],
    ["못해도", "motaedo", "붙임 2"],
    ["못하면", "motamyeon", "붙임 2"],
    ["못한", "motan", "붙임 2"],
    ["꽃향기", "kkotyanggi", "붙임 2"],
    ["숱하다", "sutada", "붙임 2"],
    ["무엇하리", "mueotari", "붙임 2"],
    ["앉히다", "anchida", "붙임 1 (ㄵ + 히)"],
    ["얹히다", "eonchida", "붙임 1 (ㄵ + 히)"],
    ["닿소", "dasso", "제12항 2 (ㅎ + ㅅ → ㅆ)"],
    ["좋소", "josso", "제12항 2 (ㅎ + ㅅ → ㅆ)"],
    ["않고", "anko", "제12항 1 (ㄶ + ㄱ)"],
    ["잊힐", "ichil", "구개음화 + 거센소리"],
    ["꽂히다", "kkochida", "구개음화 + 거센소리"],
    ["싫어", "sireo", "제12항 4"],
    ["뚫어", "ttureo", "제12항 4"],
    ["잃어", "ireo", "제12항 4"],
  ];

  it.each(contoh)("%s → %s (%s)", (masukan, harapan) => {
    expect(rom(masukan)).toBe(harapan);
  });

  it("tidak mengaspirasikan h untuk 체언 ㄱ/ㅂ (묵호, 집현전)", () => {
    expect(rom("묵호")).toBe("mukho");
    expect(rom("집현전")).toBe("jiphyeonjeon");
  });
});

describe("RR Korea — Opsi A: aspirasi 용언 -해/-했/-하, 체언 tetap h", () => {
  // Kebijakan di docs/KEBIJAKAN-KOREA-HA.md. Dasar pasal:
  // - 표준 발음법 제12항 붙임 1: 받침 ㄱ(ㄺ), ㅂ(ㄼ, ㄿ, ㅄ), ㄵ + ㅎ → ㅋ/ㅍ/ㄴㅊ.
  // - 국어의 로마자 표기법 제3장 제1항 4: 음운 변화 결과대로 적음.
  // - 제3장 제1항 4 다만: 체언에서 ㄱ/ㄷ/ㅂ 뒤 ㅎ은 밝혀 적음 (축하 chukha, 묵호 Mukho).
  // Baris di bawah ditulis untuk mengunci tiap pasal, bukan dari set tahan 1–3.
  const verba: ReadonlyArray<[string, string, string]> = [
    ["가득해", "gadeukae", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["시작해", "sijakae", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["시작할래", "sijakallae", "ㄱ + ㅎ → ㅋ, -할래 (붙임 1)"],
    ["시작했어", "sijakaesseo", "ㄱ + ㅎ → ㅋ, -했 (붙임 1)"],
    ["행복해", "haengbokae", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["기억해", "gieokae", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["생각해", "saenggakae", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["생각합니다", "saenggakamnida", "ㄱ + ㅎ → ㅋ, ㅂ + ㄴ → ㅁ (붙임 1)"],
    ["대답해", "daedapae", "ㅂ + ㅎ → ㅍ (붙임 1)"],
    ["부탁할게", "butakalge", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["선택했어", "seontaekaesseo", "ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["축하해", "chukahae", "용언 -해; 체언 축하와 달리 ㅎ 밝히지 않음 (제3장 제1항 4)"],
    ["축하합니다", "chukahamnida", "용언 -합니다 (제3장 제1항 4)"],
    ["축하해요", "chukahaeyo", "용언 -해요 (제3장 제1항 4)"],
    ["축하드려요", "chukadeuryeoyo", "용언 -드려요 (제3장 제1항 4)"],
    ["입학한", "ipakan", "bentuk 용언 입학하다: ㅂ + ㅎ → ㅍ, ㄱ + ㅎ → ㅋ (붙임 1)"],
    ["복학하다", "bokakada", "bentuk 용언 복학하다: ㄱ + ㅎ → ㅋ (붙임 1)"],
    [
      "역할할게",
      "yeokalhalge",
      "bentuk 용언 역할하다: ㄱ + ㅎ → ㅋ (붙임 1); 받침 ㄹ + ㅎ → h tetap",
    ],
  ];

  it.each(verba)("%s → %s (%s)", (masukan, harapan) => {
    expect(rom(masukan)).toBe(harapan);
  });

  const nomina: ReadonlyArray<[string, string, string]> = [
    ["축하", "chukha", "체언 (다만)"],
    ["축하를", "chukhareul", "체언 + partikel (다만)"],
    ["축하금", "chukhageum", "turunan 체언 (다만)"],
    ["축하한테", "chukhahante", "체언 + partikel 한테 (다만)"],
    ["역할", "yeokhal", "체언 (다만)"],
    ["역할을", "yeokhareul", "체언 + partikel (다만)"],
    ["북한", "bukhan", "체언 (다만)"],
    ["박해", "bakhae", "체언 (다만)"],
    ["입학", "iphak", "체언 (다만)"],
    ["복학생", "bokhaksaeng", "turunan 체언 (다만)"],
    ["묵호", "mukho", "체언, RR contoh resmi (다만)"],
    ["집현전", "jiphyeonjeon", "체언, RR contoh resmi (다만)"],
  ];

  it.each(nomina)("%s → %s (%s)", (masukan, harapan) => {
    expect(rom(masukan)).toBe(harapan);
  });

  it("tidak mengaspirasikan 받침 ㄹ/ㅇ/ㄴ/ㅁ + ㅎ", () => {
    expect(rom("말할래")).toBe("malhallae");
    expect(rom("사랑해")).toBe("saranghae");
    expect(rom("만날래")).toBe("mannallae");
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
