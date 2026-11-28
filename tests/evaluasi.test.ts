import { describe, expect, it } from "vitest";
import { bandingkan, normalisasi, normalisasiDasar, pecahKata } from "../src/lib/evaluasi";

describe("normalisasiDasar", () => {
  it("menyeragamkan huruf besar/kecil dan NFKC", () => {
    expect(normalisasiDasar("ＹＯＲＵ")).toBe("yoru");
  });

  it("menyamakan macron dengan vokal ganda", () => {
    expect(normalisasiDasar("tōkyō")).toBe("tookyoo");
    expect(normalisasiDasar("kōhī")).toBe("koohii");
  });

  it("menyamakan `ou` dengan `oo`", () => {
    expect(normalisasiDasar("toukyou")).toBe("tookyoo");
    expect(normalisasiDasar("omou")).toBe("omoo");
  });

  it("membuang tanda baca tapi mempertahankan spasi", () => {
    expect(normalisasiDasar('Kimi o, "aishiteru"!')).toBe("kimi o aishiteru");
  });

  it("merapikan spasi berlebih", () => {
    expect(normalisasiDasar("a   b")).toBe("a b");
  });
});

describe("normalisasi", () => {
  it("membuang seluruh spasi", () => {
    expect(normalisasi("Yoru ga akeru")).toBe("yorugaakeru");
    expect(normalisasi("Yorugaakeru")).toBe("yorugaakeru");
  });

  it("menyamakan gaya vokal panjang dan penempatan spasi", () => {
    expect(normalisasi("Toukyou e ikou")).toBe(normalisasi("Tōkyō e ikō"));
  });
});

describe("pecahKata", () => {
  it("memecah setelah normalisasi", () => {
    expect(pecahKata("Kimi no namae o yobu")).toEqual(["kimi", "no", "namae", "o", "yobu"]);
  });

  it("mengembalikan daftar kosong untuk teks kosong", () => {
    expect(pecahKata("")).toEqual([]);
    expect(pecahKata("   ")).toEqual([]);
  });
});

describe("bandingkan", () => {
  const jalankan = (jp: string) => {
    if (jp === "夜") return "Yoru";
    if (jp === "空") return "Sora ga aoi";
    return "";
  };

  it("menghitung baris cocok tanpa memedulikan spasi", () => {
    const laporan = bandingkan([{ jp: "夜", romaji: "yoru" }], jalankan);
    expect(laporan.barisCocok).toBe(1);
    expect(laporan.akurasiBaris).toBe(100);
  });

  it("memisahkan akurasi longgar dan ketat", () => {
    const laporan = bandingkan([{ jp: "空", romaji: "soragaaoi" }], jalankan);
    expect(laporan.akurasiBaris).toBe(100);
    expect(laporan.akurasiBarisKetat).toBe(0);
  });

  it("menghitung kata acuan yang muncul utuh", () => {
    const laporan = bandingkan([{ jp: "空", romaji: "Sora ga aoi" }], jalankan);
    expect(laporan.kataCocok).toBe(3);
    expect(laporan.totalKata).toBe(3);
    expect(laporan.akurasiKata).toBe(100);
  });

  it("mencatat baris yang salah beserta rinciannya", () => {
    const laporan = bandingkan([{ jp: "海", romaji: "Umi" }], jalankan);
    expect(laporan.barisCocok).toBe(0);
    expect(laporan.salah).toHaveLength(1);
    expect(laporan.salah[0]?.jp).toBe("海");
    expect(laporan.salah[0]?.hasil).toBe("");
    expect(laporan.salah[0]?.kataBenar).toBe(0);
  });

  it("mengembalikan nol untuk set kosong", () => {
    const laporan = bandingkan([], jalankan);
    expect(laporan.akurasiBaris).toBe(0);
    expect(laporan.akurasiKata).toBe(0);
    expect(laporan.salah).toEqual([]);
  });
});
