import { describe, expect, it } from "vitest";
import { rakitLrc } from "./keluaran";
import type { DokumenLrc } from "./tipe";

const dokumen: DokumenLrc = {
  metadata: [
    ["ti", "Contoh"],
    ["ar", "Artis"],
    ["offset", "+120"],
  ],
  baris: [
    { waktu: "00:01.00", asli: "夜が明ける", romaji: "yoru ga akeru", status: "siap" },
    { waktu: "00:05.50", asli: "YES YES", romaji: "YES YES", status: "lewat" },
  ],
};

describe("rakitLrc", () => {
  it("mode romaji hanya menulis romaji", () => {
    const hasil = rakitLrc(dokumen, "romaji");
    expect(hasil).toContain("[ti:Contoh]");
    expect(hasil).toContain("[offset:+120]");
    expect(hasil).toContain("[00:01.00]yoru ga akeru");
    expect(hasil).not.toContain("夜が明ける");
    expect(hasil).not.toContain("[re:KasetLyric]");
  });

  it("mode dua baris menulis asli lalu romaji pada timestamp sama", () => {
    const hasil = rakitLrc(dokumen, "dua-baris");
    expect(hasil).toContain("[00:01.00]夜が明ける\n[00:01.00]yoru ga akeru");
    expect(hasil).toContain("[00:05.50]YES YES\n[00:05.50]YES YES");
  });

  it("mode bertag menambahkan [re:KasetLyric] sekali", () => {
    const hasil = rakitLrc(dokumen, "romaji-bertag");
    expect(hasil.match(/\[re:KasetLyric\]/g)).toHaveLength(1);
  });

  it("tidak menimpa tag re yang sudah ada", () => {
    const hasil = rakitLrc({ ...dokumen, metadata: [["re", "lain"]] }, "romaji-bertag");
    expect(hasil).toContain("[re:lain]");
    expect(hasil).not.toContain("[re:KasetLyric]");
  });

  it("memakai teks asli bila romaji kosong, bukan menghilangkan baris", () => {
    const hasil = rakitLrc(
      {
        metadata: [],
        baris: [{ waktu: "00:02.00", asli: "まだ", romaji: "", status: "menunggu" }],
      },
      "romaji",
    );
    expect(hasil).toBe("[00:02.00]まだ\n");
  });

  it("menulis baris tanpa timestamp apa adanya", () => {
    const hasil = rakitLrc(
      {
        metadata: [],
        baris: [{ waktu: null, asli: "teks polos", romaji: "teks polos", status: "lewat" }],
      },
      "romaji",
    );
    expect(hasil).toBe("teks polos\n");
  });

  it("selalu diakhiri satu newline", () => {
    const hasil = rakitLrc({ metadata: [], baris: [] }, "romaji");
    expect(hasil.endsWith("\n")).toBe(true);
    expect(hasil.endsWith("\n\n")).toBe(false);
  });
});
