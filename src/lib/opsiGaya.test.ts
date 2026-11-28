import { describe, expect, it } from "vitest";
import { OPSI_BAWAAN, normalisasiOpsi } from "./opsiGaya";

describe("normalisasiOpsi", () => {
  it("mengembalikan bawaan untuk masukan kosong", () => {
    expect(normalisasiOpsi(undefined)).toEqual(OPSI_BAWAAN);
    expect(normalisasiOpsi(null)).toEqual(OPSI_BAWAAN);
    expect(normalisasiOpsi("bukan objek")).toEqual(OPSI_BAWAAN);
  });

  it("mempertahankan nilai yang sah", () => {
    const hasil = normalisasiOpsi({
      sistem: "hepburn-tradisional",
      vokalPanjang: "macron",
      partikelWa: "ha",
      partikelO: "wo",
      partikelE: "he",
      spasiKata: false,
      kapitalAwal: false,
    });

    expect(hasil).toEqual({
      sistem: "hepburn-tradisional",
      vokalPanjang: "macron",
      partikelWa: "ha",
      partikelO: "wo",
      partikelE: "he",
      spasiKata: false,
      kapitalAwal: false,
    });
  });

  it("mengganti nilai tak dikenal dengan bawaan per bidang", () => {
    const hasil = normalisasiOpsi({
      sistem: "nihongo",
      vokalPanjang: 42,
      partikelWa: true,
      spasiKata: "ya",
    });

    expect(hasil.sistem).toBe(OPSI_BAWAAN.sistem);
    expect(hasil.vokalPanjang).toBe(OPSI_BAWAAN.vokalPanjang);
    expect(hasil.partikelWa).toBe(OPSI_BAWAAN.partikelWa);
    expect(hasil.spasiKata).toBe(OPSI_BAWAAN.spasiKata);
  });

  it("tidak mengubah objek masukan", () => {
    const masukan = { sistem: "hepburn-tradisional" };
    normalisasiOpsi(masukan);
    expect(masukan).toEqual({ sistem: "hepburn-tradisional" });
  });
});
