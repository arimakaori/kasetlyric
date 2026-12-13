import { describe, expect, it } from "vitest";
import {
  BAHASA_BAWAAN,
  DAFTAR_BAHASA,
  bahasaDariDaftar,
  isi,
  jamak,
  kamus,
  KUNCI_BAHASA,
  normalisasiBahasa,
} from "../src/lib/i18n";
import { KUNCI_GALAT_WORKER } from "../src/lib/kamus/pesan";
import type { KodeGalatWorker } from "../src/lib/kamus/pesan";

/** Ratakan kamus menjadi `kunci.nested` → string. Bentuk jamak jadi `kunci.one/other`. */
function ratakan(nilai: unknown, awalan = ""): Map<string, string> {
  const hasil = new Map<string, string>();

  if (typeof nilai === "string") {
    hasil.set(awalan, nilai);
    return hasil;
  }

  if (nilai && typeof nilai === "object") {
    for (const [kunci, anak] of Object.entries(nilai as Record<string, unknown>)) {
      const jalur = awalan.length > 0 ? `${awalan}.${kunci}` : kunci;
      for (const [k, v] of ratakan(anak, jalur)) hasil.set(k, v);
    }
  }

  return hasil;
}

describe("kamus teks", () => {
  const id = ratakan(kamus("id"));
  const en = ratakan(kamus("en"));

  it("memiliki kunci yang sama persis di kedua bahasa", () => {
    const hanyaId = [...id.keys()].filter((k) => !en.has(k));
    const hanyaEn = [...en.keys()].filter((k) => !id.has(k));

    expect(hanyaId).toEqual([]);
    expect(hanyaEn).toEqual([]);
    expect(id.size).toBe(en.size);
  });

  it("tidak menyimpan string kosong", () => {
    for (const [kunci, nilai] of [...id, ...en]) {
      expect(nilai.trim().length, kunci).toBeGreaterThan(0);
    }
  });

  it("memakai penanda yang sama di kedua bahasa", () => {
    const penanda = (teks: string) => (teks.match(/\{(\w+)\}/g) ?? []).sort();

    for (const [kunci, nilai] of id) {
      expect(penanda(en.get(kunci) ?? ""), kunci).toEqual(penanda(nilai));
    }
  });
});

describe("pemetaan kode galat worker", () => {
  const kode: KodeGalatWorker[] = ["kamus-gagal", "kamus-tidak-tersimpan", "umum"];

  it("menutup semua kode yang mungkin dikirim worker", () => {
    expect(Object.keys(KUNCI_GALAT_WORKER).sort()).toEqual([...kode].sort());
  });

  it("menunjuk kunci locale yang ada di kedua bahasa", () => {
    const id = kamus("id").galat;
    const en = kamus("en").galat;

    for (const kunci of Object.values(KUNCI_GALAT_WORKER)) {
      expect(typeof id[kunci], `id.${kunci}`).toBe("string");
      expect(typeof en[kunci], `en.${kunci}`).toBe("string");
    }
  });
});

describe("deteksi bahasa", () => {
  it("memilih Indonesia untuk tag id*", () => {
    expect(bahasaDariDaftar(["id-ID", "en-US"])).toBe("id");
    expect(bahasaDariDaftar(["id"])).toBe("id");
  });

  it("memilih English untuk tag lain", () => {
    expect(bahasaDariDaftar(["en-GB", "id-ID"])).toBe("en");
    expect(bahasaDariDaftar(["ja-JP"])).toBe("en");
  });

  it("jatuh ke bahasa bawaan bila daftar kosong atau tidak ada", () => {
    expect(bahasaDariDaftar([])).toBe(BAHASA_BAWAAN);
    expect(bahasaDariDaftar(undefined)).toBe(BAHASA_BAWAAN);
    expect(bahasaDariDaftar(null)).toBe(BAHASA_BAWAAN);
  });

  it("menolak nilai tersimpan yang tidak dikenal", () => {
    expect(normalisasiBahasa("id")).toBe("id");
    expect(normalisasiBahasa("fr")).toBe(BAHASA_BAWAAN);
    expect(normalisasiBahasa(null)).toBe(BAHASA_BAWAAN);
  });

  it("hanya berisi dua bahasa", () => {
    expect([...DAFTAR_BAHASA]).toEqual(["id", "en"]);
  });

  it("memakai kunci penyimpanan yang stabil", () => {
    expect(KUNCI_BAHASA).toBe("kasetlyric:bahasa");
  });
});

describe("isi dan jamak", () => {
  it("mengisi penanda bernama", () => {
    expect(isi("Dimuat: {judul} — {artis}", { judul: "A", artis: "B" })).toBe("Dimuat: A — B");
  });

  it("membiarkan penanda tanpa nilai", () => {
    expect(isi("HTTP {status}", {})).toBe("HTTP {status}");
  });

  it("memilih bentuk jamak sesuai bahasa", () => {
    const bentuk = { one: "{n} berkas", other: "{n} berkas" };

    expect(jamak(1, "en", { one: "{n} file", other: "{n} files" })).toBe("1 file");
    expect(jamak(3, "en", { one: "{n} file", other: "{n} files" })).toBe("3 files");
    expect(jamak(3, "id", bentuk)).toBe("3 berkas");
  });
});
