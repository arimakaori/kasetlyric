import { describe, expect, it } from "vitest";
import { bacaPengecualian, potongPengecualian } from "../src/lib/overrides";

describe("bacaPengecualian", () => {
  it("membuang entri rusak tanpa melempar", () => {
    const data = [
      { pola: "本気", bacaan: "maji" },
      { pola: "", bacaan: "kosong" },
      { pola: "x", bacaan: "" },
      { pola: 123, bacaan: "y" },
      null,
      "bukan objek",
    ];

    expect(bacaPengecualian(data)).toEqual([{ pola: "本気", bacaan: "maji" }]);
  });

  it("mengembalikan daftar kosong untuk masukan bukan array", () => {
    expect(bacaPengecualian(null)).toEqual([]);
    expect(bacaPengecualian({})).toEqual([]);
    expect(bacaPengecualian("teks")).toEqual([]);
  });

  it("menyimpan catatan bila ada", () => {
    const hasil = bacaPengecualian([{ pola: "明日", bacaan: "ashita", catatan: "bukan asu" }]);
    expect(hasil[0]?.catatan).toBe("bukan asu");
  });

  it("mengurutkan pola terpanjang lebih dulu", () => {
    const hasil = bacaPengecualian([
      { pola: "エンド", bacaan: "endo" },
      { pola: "エンドロール", bacaan: "End roll" },
      { pola: "エン", bacaan: "en" },
    ]);

    expect(hasil.map((p) => p.pola)).toEqual(["エンドロール", "エンド", "エン"]);
  });
});

describe("potongPengecualian", () => {
  const daftar = bacaPengecualian([
    { pola: "エンドロール", bacaan: "End roll" },
    { pola: "本気", bacaan: "maji" },
  ]);

  it("mengembalikan satu potongan teks bila daftar kosong", () => {
    expect(potongPengecualian("本気", [])).toEqual([{ jenis: "teks", isi: "本気" }]);
  });

  it("menggabungkan teks di antara dua pola", () => {
    const hasil = potongPengecualian("本気でエンドロール", daftar);
    expect(hasil).toEqual([
      { jenis: "romaji", isi: "maji" },
      { jenis: "teks", isi: "で" },
      { jenis: "romaji", isi: "End roll" },
    ]);
  });

  it("memakai pola terpanjang pada posisi yang sama", () => {
    const hasil = potongPengecualian("エンドロール", daftar);
    expect(hasil).toEqual([{ jenis: "romaji", isi: "End roll" }]);
  });

  it("menghasilkan teks utuh bila tidak ada yang cocok", () => {
    const hasil = potongPengecualian("夜が明ける", daftar);
    expect(hasil).toEqual([{ jenis: "teks", isi: "夜が明ける" }]);
  });

  it("menangani baris kosong", () => {
    expect(potongPengecualian("", daftar)).toEqual([{ jenis: "teks", isi: "" }]);
  });
});
