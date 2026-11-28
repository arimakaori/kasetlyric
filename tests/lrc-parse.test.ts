import { describe, expect, it } from "vitest";
import { ambilMeta, ambilTimestamp, normalisasiWaktu, parseLrc } from "../src/lib/lrc/parse";

describe("normalisasiWaktu", () => {
  it("memberi padding menit dan detik", () => {
    expect(normalisasiWaktu("1", "2")).toBe("01:02");
    expect(normalisasiWaktu("12", "34")).toBe("12:34");
  });

  it("menyeragamkan pecahan ke dua atau tiga digit", () => {
    expect(normalisasiWaktu("0", "5", "3")).toBe("00:05.30");
    expect(normalisasiWaktu("0", "5", "30")).toBe("00:05.30");
    expect(normalisasiWaktu("0", "5", "345")).toBe("00:05.345");
  });
});

describe("ambilTimestamp", () => {
  it("mengambil satu timestamp dan sisa teks", () => {
    expect(ambilTimestamp("[00:12.34]夜が明ける")).toEqual({
      waktu: ["00:12.34"],
      teks: "夜が明ける",
    });
  });

  it("mengambil beberapa timestamp berurutan", () => {
    expect(ambilTimestamp("[00:10.00][01:20.50]同じ歌詞")).toEqual({
      waktu: ["00:10.00", "01:20.50"],
      teks: "同じ歌詞",
    });
  });

  it("menerima pemisah titik dua untuk pecahan", () => {
    expect(ambilTimestamp("[00:12:34]teks").waktu).toEqual(["00:12.34"]);
  });

  it("mengembalikan daftar kosong bila tidak ada timestamp", () => {
    expect(ambilTimestamp("tanpa waktu")).toEqual({ waktu: [], teks: "tanpa waktu" });
  });

  it("berhenti bila timestamp tidak berurutan dari awal", () => {
    expect(ambilTimestamp("teks [00:01.00]")).toEqual({
      waktu: [],
      teks: "teks [00:01.00]",
    });
  });
});

describe("parseLrc", () => {
  it("memisahkan metadata dan baris", () => {
    const dokumen = parseLrc(["[ti:Judul]", "[ar:Penyanyi]", "[00:01.00]夜が明ける"].join("\n"));

    expect(dokumen.metadata).toEqual([
      ["ti", "Judul"],
      ["ar", "Penyanyi"],
    ]);
    expect(dokumen.baris).toEqual([
      { waktu: "00:01.00", asli: "夜が明ける", romaji: "", status: "menunggu" },
    ]);
  });

  it("memecah baris multi-timestamp menjadi beberapa baris", () => {
    const dokumen = parseLrc("[00:10.00][00:40.00]サビ");
    expect(dokumen.baris.map((b) => b.waktu)).toEqual(["00:10.00", "00:40.00"]);
    expect(dokumen.baris.every((b) => b.asli === "サビ")).toBe(true);
  });

  it("menyimpan baris tanpa timestamp sebagai teks lepas", () => {
    const dokumen = parseLrc("baris lepas");
    expect(dokumen.baris[0]).toEqual({
      waktu: null,
      asli: "baris lepas",
      romaji: "",
      status: "menunggu",
    });
  });

  it("mempertahankan baris kosong di tengah sebagai jeda", () => {
    const dokumen = parseLrc("[00:01.00]satu\n\n[00:02.00]dua");
    expect(dokumen.baris).toHaveLength(3);
    expect(dokumen.baris[1]).toEqual({ waktu: null, asli: "", romaji: "", status: "lewat" });
  });

  it("membuang baris kosong di ujung dokumen", () => {
    const dokumen = parseLrc("[00:01.00]satu\n\n\n");
    expect(dokumen.baris).toHaveLength(1);
  });

  it("menangani CRLF dan spasi berlebih", () => {
    const dokumen = parseLrc("[00:01.00]  satu  \r\n[00:02.00]dua\r\n");
    expect(dokumen.baris.map((b) => b.asli)).toEqual(["satu", "dua"]);
  });

  it("tidak menganggap timestamp sebagai metadata", () => {
    const dokumen = parseLrc("[00:01.00]teks");
    expect(dokumen.metadata).toEqual([]);
  });

  it("menerima dokumen kosong", () => {
    expect(parseLrc("")).toEqual({ metadata: [], baris: [] });
  });
});

describe("ambilMeta", () => {
  const metadata: Array<[string, string]> = [
    ["ti", "Judul"],
    ["ar", "Penyanyi"],
  ];

  it("mencari tanpa membedakan huruf besar/kecil", () => {
    expect(ambilMeta(metadata, "TI")).toBe("Judul");
  });

  it("mengembalikan null bila tidak ada", () => {
    expect(ambilMeta(metadata, "al")).toBeNull();
  });
});
