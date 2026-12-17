import { describe, expect, it } from "vitest";
import {
  NAMA_CADANGAN,
  NAMA_ZIP_LIRIK,
  NAMA_ZIP_PINYIN,
  NAMA_ZIP_ROMAJA,
  NAMA_ZIP_ROMAJI,
  namaDariSuntingan,
  namaLrc,
  namaUnik,
  namaZip,
  sanitasiNama,
} from "../src/lib/namaBerkas";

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

  it("melipat huruf lebar penuh lewat NFKC", () => {
    // Nama dari sumber Jepang/Tiongkok kadang memakai bentuk penuh.
    expect(sanitasiNama("ＹＯＲＵ")).toBe("YORU");
    expect(sanitasiNama("夜航　概要")).toBe("夜航 概要");
  });

  it("membuang karakter tak terlihat", () => {
    expect(sanitasiNama("Yoru\u200bni\u200dKakeru")).toBe("YoruniKakeru");
    expect(sanitasiNama("\ufeffBOM")).toBe("BOM");
    expect(sanitasiNama("Ta\u0000b")).toBe("Tab");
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
    expect(namaLrc("", "")).toBe(`${NAMA_CADANGAN}.lrc`);
    expect(namaLrc("", "", "lirik-tempelan")).toBe("lirik-tempelan.lrc");
    expect(namaLrc("   ", "///", "  ")).toBe(`${NAMA_CADANGAN}.lrc`);
  });

  it("membersihkan kedua bagian sebelum digabung", () => {
    expect(namaLrc("Yoru: Kaze", "YOASOBI?")).toBe("Yoru Kaze - YOASOBI.lrc");
  });

  it("tidak pernah menghasilkan nama kosong atau akhiran ganda", () => {
    const hasil = namaLrc(".", ".", ".");
    expect(hasil).toBe(`${NAMA_CADANGAN}.lrc`);
    expect(hasil.endsWith(".lrc.lrc")).toBe(false);
  });

  it("mempertahankan aksara asli saat romanisasi tidak dipakai", () => {
    // Halaman Mandarin/Korea memakai judul apa adanya; aksara tidak dibuang.
    expect(namaLrc("夜航", "星河乐队")).toBe("夜航 - 星河乐队.lrc");
    expect(namaLrc("야간 항해", "별의밴드")).toBe("야간 항해 - 별의밴드.lrc");
  });
});

describe("namaDariSuntingan", () => {
  it("membersihkan suntingan dan menambahkan akhiran", () => {
    expect(namaDariSuntingan("Lagu: Uji/Berkas?")).toBe("Lagu Uji Berkas.lrc");
  });

  it("tidak menggandakan akhiran .lrc yang ikut diketik", () => {
    expect(namaDariSuntingan("Lagu Uji.lrc")).toBe("Lagu Uji.lrc");
    expect(namaDariSuntingan("Lagu Uji.LRC")).toBe("Lagu Uji.lrc");
  });

  it("jatuh ke nama cadangan bila isinya habis setelah dibersihkan", () => {
    expect(namaDariSuntingan("   ")).toBe(`${NAMA_CADANGAN}.lrc`);
    expect(namaDariSuntingan("///")).toBe(`${NAMA_CADANGAN}.lrc`);
    expect(namaDariSuntingan(".lrc")).toBe(`${NAMA_CADANGAN}.lrc`);
  });

  it("menjaga suntingan panjang tetap di bawah batas", () => {
    expect(namaDariSuntingan("あ".repeat(300)).length).toBe(124);
  });
});

describe("namaZip", () => {
  it("mengganti akhiran .lrc", () => {
    expect(namaZip("Yoru ni Kakeru - YOASOBI.lrc")).toBe("Yoru ni Kakeru - YOASOBI.zip");
  });

  it("tidak menghasilkan akhiran ganda", () => {
    expect(namaZip("kasetlyric")).toBe("kasetlyric.zip");
  });

  it("memakai nama arsip tetap per jenis halaman", () => {
    expect(NAMA_ZIP_ROMAJI).toBe("KasetLyric-romaji.zip");
    expect(NAMA_ZIP_ROMAJA).toBe("KasetLyric-romaja.zip");
    expect(NAMA_ZIP_PINYIN).toBe("KasetLyric-pinyin.zip");
    expect(NAMA_ZIP_LIRIK).toBe("KasetLyric-lirik.zip");
  });
});

describe("namaUnik", () => {
  it("memberi nomor urut pada duplikat di dalam satu arsip", () => {
    const dipakai = new Set<string>();
    const nama = "Yoru ni Kakeru - YOASOBI.lrc";

    expect(namaUnik(nama, dipakai)).toBe(nama);
    expect(namaUnik(nama, dipakai)).toBe("Yoru ni Kakeru - YOASOBI (2).lrc");
    expect(namaUnik(nama, dipakai)).toBe("Yoru ni Kakeru - YOASOBI (3).lrc");
  });

  it("tidak menomori nama yang berbeda", () => {
    const dipakai = new Set<string>();

    expect(namaUnik("A.lrc", dipakai)).toBe("A.lrc");
    expect(namaUnik("B.lrc", dipakai)).toBe("B.lrc");
    expect(namaUnik("A.lrc", dipakai)).toBe("A (2).lrc");
  });

  it("mengabaikan besar kecilnya akhiran", () => {
    const dipakai = new Set<string>();

    expect(namaUnik("A.LRC", dipakai)).toBe("A.lrc");
    expect(namaUnik("A.LRC", dipakai)).toBe("A (2).lrc");
  });
});
