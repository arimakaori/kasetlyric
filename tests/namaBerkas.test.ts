import { describe, expect, it } from "vitest";
import { namaLrc, namaZip, sanitasiNama } from "../src/lib/namaBerkas";

describe("sanitasiNama", () => {
  it("mengganti karakter yang ditolak sistem berkas dengan spasi", () => {
    expect(sanitasiNama('Yoru: "Kaze"?')).toBe("Yoru Kaze");
    expect(sanitasiNama("a/b\\c|d*e<f>g")).toBe("a b c d e f g");
  });

  it("merapikan spasi berlebih", () => {
    expect(sanitasiNama("  Yoru    ni   Kakeru ")).toBe("Yoru ni Kakeru");
  });

  it("membuang titik dan spasi di ujung", () => {
    expect(sanitasiNama("Yoru ni Kakeru...")).toBe("Yoru ni Kakeru");
    expect(sanitasiNama(".berkas tersembunyi")).toBe("berkas tersembunyi");
  });

  it("mengembalikan string kosong bila tidak ada isi yang tersisa", () => {
    expect(sanitasiNama("   ")).toBe("");
    expect(sanitasiNama("///")).toBe("");
  });

  it("menormalkan bentuk Unicode", () => {
    // "ō" bisa datang sebagai satu titik kode atau o + makron.
    expect(sanitasiNama("Toukyou")).toBe("Toukyou");
    expect(sanitasiNama("Tōkyō".normalize("NFD"))).toBe("Tōkyō");
  });

  it("memberi awalan pada nama perangkat Windows", () => {
    expect(sanitasiNama("CON")).toBe("_CON");
    expect(sanitasiNama("nul")).toBe("_nul");
    expect(sanitasiNama("COM1")).toBe("_COM1");
    expect(sanitasiNama("Console")).toBe("Console");
  });

  it("memotong nama panjang sesuai batas", () => {
    expect(sanitasiNama("あ".repeat(200)).length).toBe(80);
    expect(sanitasiNama("あ".repeat(200), 10).length).toBe(10);
  });
});

describe("namaLrc", () => {
  it("memakai bentuk judul - artis", () => {
    expect(namaLrc("Yoru ni Kakeru", "YOASOBI")).toBe("Yoru ni Kakeru - YOASOBI.lrc");
  });

  it("melewati bagian yang kosong", () => {
    expect(namaLrc("Yoru ni Kakeru", "")).toBe("Yoru ni Kakeru.lrc");
    expect(namaLrc("", "YOASOBI")).toBe("YOASOBI.lrc");
  });

  it("memakai cadangan bila keduanya kosong", () => {
    expect(namaLrc("", "")).toBe("KasetLyric.lrc");
    expect(namaLrc("", "", "lirik-tempelan")).toBe("lirik-tempelan.lrc");
    expect(namaLrc("   ", "///", "  ")).toBe("KasetLyric.lrc");
  });

  it("membersihkan kedua bagian sebelum digabung", () => {
    expect(namaLrc("Yoru: Kaze", "YOASOBI?")).toBe("Yoru Kaze - YOASOBI.lrc");
  });

  it("tidak pernah menghasilkan nama kosong atau akhiran ganda", () => {
    const hasil = namaLrc(".", ".", ".");
    expect(hasil).toBe("KasetLyric.lrc");
    expect(hasil.endsWith(".lrc.lrc")).toBe(false);
  });
});

describe("namaZip", () => {
  it("mengganti akhiran .lrc", () => {
    expect(namaZip("Yoru ni Kakeru - YOASOBI.lrc")).toBe("Yoru ni Kakeru - YOASOBI.zip");
  });

  it("tidak menghasilkan akhiran ganda", () => {
    expect(namaZip("kasetlyric")).toBe("kasetlyric.zip");
  });
});
