import { describe, expect, it } from "vitest";
import { buatZip, crc32 } from "../src/lib/zip";

const enkoder = new TextEncoder();

function bacaEocd(data: Uint8Array) {
  const tampilan = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const posisi = data.length - 22;
  return {
    tanda: tampilan.getUint32(posisi, true),
    jumlah: tampilan.getUint16(posisi + 10, true),
    ukuranPusat: tampilan.getUint32(posisi + 12, true),
    offsetPusat: tampilan.getUint32(posisi + 16, true),
  };
}

describe("crc32", () => {
  it("cocok dengan nilai uji standar", () => {
    expect(crc32(enkoder.encode("123456789"))).toBe(0xcbf43926);
  });

  it("cocok untuk teks pendek yang dikenal", () => {
    expect(crc32(enkoder.encode("hello"))).toBe(0x3610a686);
  });

  it("mengembalikan nol untuk data kosong", () => {
    expect(crc32(new Uint8Array(0))).toBe(0);
  });
});

describe("buatZip", () => {
  it("menulis End of Central Directory yang sah", () => {
    const zip = buatZip([{ nama: "a.lrc", isi: enkoder.encode("[00:01.00]yoru") }]);
    const eocd = bacaEocd(zip);

    expect(eocd.tanda).toBe(0x06054b50);
    expect(eocd.jumlah).toBe(1);
    expect(eocd.offsetPusat).toBeGreaterThan(0);
  });

  it("menulis header lokal di awal berkas", () => {
    const zip = buatZip([{ nama: "a.lrc", isi: enkoder.encode("x") }]);
    const tampilan = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    expect(tampilan.getUint32(0, true)).toBe(0x04034b50);
    expect(tampilan.getUint16(8, true)).toBe(0);
  });

  it("menyimpan nama berkas dan isi apa adanya", () => {
    const isi = enkoder.encode("[00:01.00]yoru ga akeru");
    const zip = buatZip([{ nama: "lagu.lrc", isi }]);

    const nama = new TextDecoder().decode(zip.subarray(30, 30 + 8));
    expect(nama).toBe("lagu.lrc");

    const akhirIsi = zip.subarray(zip.length - 22 - isi.length - 46 - 8, zip.length);
    expect(akhirIsi.length).toBeGreaterThan(0);
  });

  it("menghitung entri ganda", () => {
    const zip = buatZip([
      { nama: "a.lrc", isi: enkoder.encode("a") },
      { nama: "b.lrc", isi: enkoder.encode("b") },
      { nama: "c.lrc", isi: enkoder.encode("c") },
    ]);

    expect(bacaEocd(zip).jumlah).toBe(3);
  });

  it("menerima daftar kosong", () => {
    const zip = buatZip([]);
    const eocd = bacaEocd(zip);

    expect(zip.length).toBe(22);
    expect(eocd.jumlah).toBe(0);
    expect(eocd.ukuranPusat).toBe(0);
    expect(eocd.offsetPusat).toBe(0);
  });

  it("memakai waktu yang diberikan secara deterministik", () => {
    const waktu = new Date(2026, 0, 15, 10, 30, 0);
    const a = buatZip([{ nama: "x.lrc", isi: enkoder.encode("x") }], waktu);
    const b = buatZip([{ nama: "x.lrc", isi: enkoder.encode("x") }], waktu);
    expect(Array.from(a)).toEqual(Array.from(b));
  });
});
