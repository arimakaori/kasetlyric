import { describe, expect, it } from "vitest";
import { KODE_LAGU, RUTE_BERANDA, hashUntuk, uraiHash } from "../src/lib/rute";
import type { Rute } from "../src/lib/rute";

describe("uraiHash", () => {
  it("mengenali setiap halaman bahasa", () => {
    for (const kode of KODE_LAGU) {
      expect(uraiHash(`#/${kode}`)).toEqual({ halaman: "lagu", kode });
    }
  });

  it("memakai beranda untuk hash kosong dan akar", () => {
    for (const hash of ["", "#", "#/", "#//", "   ", "#   "]) {
      expect(uraiHash(hash)).toEqual(RUTE_BERANDA);
    }
  });

  it("mengabaikan garis miring berlebih dan besar kecil huruf", () => {
    expect(uraiHash("#/ja/")).toEqual({ halaman: "lagu", kode: "ja" });
    expect(uraiHash("#/JA")).toEqual({ halaman: "lagu", kode: "ja" });
    expect(uraiHash("ja")).toEqual({ halaman: "lagu", kode: "ja" });
    expect(uraiHash("  #/Ko  ")).toEqual({ halaman: "lagu", kode: "ko" });
  });

  it("jatuh ke beranda untuk kode yang tidak dikenal", () => {
    for (const hash of ["#/fr", "#/ja2", "#/own", "#/ja/zh"]) {
      expect(uraiHash(hash)).toEqual(RUTE_BERANDA);
    }
  });
});

describe("hashUntuk", () => {
  it("membalikkan uraiHash untuk semua rute yang ada", () => {
    const rute: Rute[] = [
      RUTE_BERANDA,
      ...KODE_LAGU.map((kode) => ({ halaman: "lagu", kode }) as const),
    ];

    for (const satu of rute) {
      expect(uraiHash(hashUntuk(satu))).toEqual(satu);
    }
  });

  it("memakai bentuk hash yang bisa dipakai langsung di href", () => {
    expect(hashUntuk(RUTE_BERANDA)).toBe("#/");
    expect(hashUntuk({ halaman: "lagu", kode: "zh" })).toBe("#/zh");
  });
});

describe("KODE_LAGU", () => {
  it("berisi empat bahasa tanpa duplikat", () => {
    expect([...KODE_LAGU]).toEqual(["ja", "zh", "ko", "en"]);
    expect(new Set(KODE_LAGU).size).toBe(KODE_LAGU.length);
  });
});
