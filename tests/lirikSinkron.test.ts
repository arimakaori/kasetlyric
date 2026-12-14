import { describe, expect, it } from "vitest";
import { hanyaSinkron, punyaWaktu } from "../src/lib/lirikSinkron";
import { parseLrc } from "../src/lib/lrc/parse";
import { rakitLrc } from "../src/lib/keluaran";
import { buatZip } from "../src/lib/zip";
import type { HasilLrclib } from "../src/lib/lrclib";

function hasil(ubah: Partial<HasilLrclib> = {}): HasilLrclib {
  return {
    id: 1,
    judul: "Lagu",
    artis: "Artis",
    album: "Album",
    durasi: 200,
    instrumental: false,
    lirikSinkron: "[00:01.00]baris",
    lirikPolos: "baris",
    ...ubah,
  };
}

const SUMBER = [
  "[ti:夜航]",
  "[ar:星河乐队]",
  "[1:2]baris pertama",
  "[00:18.10]baris kedua",
  "[00:23.75]baris ketiga",
].join("\n");

describe("hanyaSinkron", () => {
  it("membuang hasil yang tidak punya lirik bertimestamp", () => {
    const daftar = [
      hasil({ id: 1 }),
      hasil({ id: 2, lirikSinkron: null }),
      hasil({ id: 3, lirikSinkron: "   " }),
      hasil({ id: 4 }),
    ];

    expect(hanyaSinkron(daftar).map((h) => h.id)).toEqual([1, 4]);
  });

  it("mempertahankan hasil yang punya lirik polos sekaligus sinkron", () => {
    const satu = hasil({ lirikPolos: "baris" });

    expect(hanyaSinkron([satu])).toEqual([satu]);
  });

  it("mengembalikan daftar kosong bila tidak ada yang lolos", () => {
    expect(hanyaSinkron([hasil({ lirikSinkron: null })])).toEqual([]);
    expect(hanyaSinkron([])).toEqual([]);
  });
});

describe("punyaWaktu", () => {
  it("menemukan timestamp pada bentuk yang tidak biasa", () => {
    expect(punyaWaktu(parseLrc(SUMBER))).toBe(true);
  });

  it("menolak teks tanpa timestamp sama sekali", () => {
    expect(punyaWaktu(parseLrc("baris tanpa waktu\nbaris kedua"))).toBe(false);
    expect(punyaWaktu(parseLrc("[ti:Lagu]\n[ar:Artis]"))).toBe(false);
    expect(punyaWaktu(parseLrc(""))).toBe(false);
  });
});

describe("unduhan non-Jepang", () => {
  const mentah = new TextEncoder().encode(SUMBER);

  it("menyimpan byte sumber apa adanya", () => {
    const isi = new Uint8Array(mentah);
    const kembali = new TextDecoder("utf-8").decode(isi);

    expect(kembali).toBe(SUMBER);
    expect(Buffer.from(isi).equals(Buffer.from(mentah))).toBe(true);
  });

  it("tidak boleh lewat rakitLrc, karena timestamp akan ditulis ulang", () => {
    // Alasan aturan ini: rakitLrc menormalkan timestamp `[1:2]` menjadi
    // `[01:02.00]`, jadi berkas hasilnya tidak lagi sama dengan sumber.
    const hasilRakit = rakitLrc(parseLrc(SUMBER), "romaji");

    expect(hasilRakit).not.toBe(SUMBER);
    expect(hasilRakit).toContain("01:02");
  });

  it("memasukkan byte mentah ke zip tanpa perubahan", () => {
    const entri = [{ nama: "夜航 - 星河乐队.lrc", isi: new Uint8Array(mentah) }];
    const zip = buatZip(entri);

    // Header zip lokal diawali `PK\x03\x04`; nama entri tersimpan sebagai UTF-8.
    expect(new TextDecoder("latin1").decode(zip.slice(0, 4))).toBe("PK\u0003\u0004");
    expect(new TextDecoder("utf-8").decode(zip)).toContain("夜航 - 星河乐队.lrc");
  });
});
