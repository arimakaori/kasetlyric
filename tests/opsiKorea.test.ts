import { describe, expect, it } from "vitest";
import {
  KUNCI_OPSI_KOREA,
  OPSI_KOREA_BAWAAN,
  VERSI_SKEMA_OPSI_KOREA,
  normalisasiOpsiKorea,
} from "../src/lib/opsiKorea";

describe("opsi Korea", () => {
  it("memakai bawaan yang aman", () => {
    expect(normalisasiOpsiKorea(null)).toEqual(OPSI_KOREA_BAWAAN);
    expect(normalisasiOpsiKorea("bukan objek")).toEqual(OPSI_KOREA_BAWAAN);
    expect(OPSI_KOREA_BAWAAN).toEqual({ lintasKata: false, kapitalAwal: false });
  });

  it("membuang nilai yang salah tipe", () => {
    expect(normalisasiOpsiKorea({ lintasKata: "ya", kapitalAwal: 1 })).toEqual(OPSI_KOREA_BAWAAN);
  });

  it("mempertahankan nilai sah", () => {
    expect(normalisasiOpsiKorea({ lintasKata: true, kapitalAwal: true })).toEqual({
      lintasKata: true,
      kapitalAwal: true,
    });
  });

  it("memakai kunci penyimpanan dan versi skema yang stabil", () => {
    expect(KUNCI_OPSI_KOREA).toBe("kasetlyric:opsi-korea");
    expect(VERSI_SKEMA_OPSI_KOREA).toBe(1);
  });
});
