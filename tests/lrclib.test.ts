import { describe, expect, it } from "vitest";
import { petakanHasil, urlCari } from "../src/lib/lrclib";

describe("urlCari", () => {
  it("meng-encode kueri", () => {
    expect(urlCari("夜に駆ける")).toBe(
      `https://lrclib.net/api/search?q=${encodeURIComponent("夜に駆ける")}`,
    );
  });

  it("memangkas spasi di ujung", () => {
    expect(urlCari("  ado  ")).toBe("https://lrclib.net/api/search?q=ado");
  });

  it("meng-encode ampersand dan spasi", () => {
    expect(urlCari("yoasobi & ado")).toContain("q=yoasobi%20%26%20ado");
  });
});

describe("petakanHasil", () => {
  it("mengembalikan daftar kosong untuk masukan bukan array", () => {
    expect(petakanHasil(null)).toEqual([]);
    expect(petakanHasil({})).toEqual([]);
    expect(petakanHasil("teks")).toEqual([]);
  });

  it("memetakan entri lengkap", () => {
    const hasil = petakanHasil([
      {
        id: 1,
        trackName: "Yoru ni Kakeru",
        artistName: "YOASOBI",
        albumName: "THE BOOK",
        duration: 261,
        instrumental: false,
        syncedLyrics: "[00:01.00]yoru",
        plainLyrics: "yoru",
      },
    ]);

    expect(hasil).toEqual([
      {
        id: 1,
        judul: "Yoru ni Kakeru",
        artis: "YOASOBI",
        album: "THE BOOK",
        durasi: 261,
        instrumental: false,
        lirikSinkron: "[00:01.00]yoru",
        lirikPolos: "yoru",
      },
    ]);
  });

  it("membuang entri tanpa id, tanpa judul, atau tanpa lirik", () => {
    const hasil = petakanHasil([
      { id: "1", trackName: "A" },
      { id: 2, trackName: "" },
      { id: 3, trackName: "C", syncedLyrics: "   ", plainLyrics: "" },
      { id: 4, trackName: "D", plainLyrics: "lirik" },
    ]);

    expect(hasil.map((h) => h.id)).toEqual([4]);
  });

  it("menormalkan lirik kosong menjadi null", () => {
    const hasil = petakanHasil([
      { id: 1, trackName: "A", syncedLyrics: "[00:01.00]x", plainLyrics: "  " },
    ]);

    expect(hasil[0]?.lirikPolos).toBeNull();
    expect(hasil[0]?.lirikSinkron).toBe("[00:01.00]x");
  });

  it("memberi nilai aman untuk bidang yang hilang", () => {
    const hasil = petakanHasil([{ id: 9, trackName: "A", plainLyrics: "x" }]);

    expect(hasil[0]).toMatchObject({ artis: "", album: "", durasi: 0, instrumental: false });
  });

  it("hanya menandai instrumental bila nilainya benar-benar true", () => {
    const hasil = petakanHasil([
      { id: 1, trackName: "A", plainLyrics: "x", instrumental: "yes" },
      { id: 2, trackName: "B", plainLyrics: "y", instrumental: true },
    ]);

    expect(hasil.map((h) => h.instrumental)).toEqual([false, true]);
  });
});
