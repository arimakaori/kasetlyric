import { describe, expect, it } from "vitest";
import { TEMA_BAWAAN, normalisasiTema, temaEfektif } from "./tema";

describe("normalisasiTema", () => {
  it("menerima tiga nilai sah", () => {
    expect(normalisasiTema("terang")).toBe("terang");
    expect(normalisasiTema("gelap")).toBe("gelap");
    expect(normalisasiTema("sistem")).toBe("sistem");
  });

  it("jatuh ke bawaan untuk nilai lain", () => {
    expect(normalisasiTema("dark")).toBe(TEMA_BAWAAN);
    expect(normalisasiTema(null)).toBe(TEMA_BAWAAN);
    expect(normalisasiTema(123)).toBe(TEMA_BAWAAN);
  });
});

describe("temaEfektif", () => {
  it("mengikuti sistem hanya bila tema = sistem", () => {
    expect(temaEfektif("sistem", true)).toBe("gelap");
    expect(temaEfektif("sistem", false)).toBe("terang");
  });

  it("pilihan eksplisit mengalahkan sistem", () => {
    expect(temaEfektif("terang", true)).toBe("terang");
    expect(temaEfektif("gelap", false)).toBe("gelap");
  });
});
