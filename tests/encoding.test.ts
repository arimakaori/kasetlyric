import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Penjaga encoding.
 *
 * Sumber pernah rusak dengan cara yang tidak kelihatan di diff: satu berkas
 * ditulis ulang lewat alat yang membaca UTF-8 sebagai ANSI, lalu disimpan
 * sebagai "UTF-8" lagi. Hasilnya BOM di awal berkas dan karakter non-ASCII yang
 * berubah jadi dua-tiga huruf Latin yang tidak ada hubungannya — panah `←`
 * tampil sebagai dua huruf beraksen di halaman Mandarin/Korea/Inggris.
 *
 * Test ini memindai `src/` supaya kerusakan seperti itu gagal di CI, bukan
 * ketahuan dari tangkapan layar.
 */

const AKAR = fileURLToPath(new URL("../src", import.meta.url));
const EKSTENSI = new Set([".ts", ".tsx", ".css", ".json", ".md", ".html"]);

const BOM = "\ufeff";
const PENGGANTI = "\ufffd"; // U+FFFD
/** Karakter kendali C1; tidak pernah sah di teks sumber. */
const KENDALI_C1 = /[\u0080-\u009f]/;
/**
 * Huruf Latin yang muncul saat byte UTF-8 dibaca sebagai cp1252: awalan byte
 * multibyte (C2/C3/E2) jadi `Â`, `Ã`, `â`, lalu byte berikutnya jatuh ke blok
 * tanda baca Windows-1252.
 */
const AWALAN_MOJIBAKE = ["\u00c2", "\u00c3", "\u00e2"];
const LANJUTAN_MOJIBAKE =
  /[\u0080-\u00bf\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013\u2014\u2018\u2019\u201a\u201c\u201d\u201e\u2020\u2021\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]/;

function kumpulkanBerkas(direktori: string): string[] {
  const hasil: string[] = [];

  for (const entri of readdirSync(direktori, { withFileTypes: true })) {
    const jalur = join(direktori, entri.name);
    if (entri.isDirectory()) {
      hasil.push(...kumpulkanBerkas(jalur));
      continue;
    }
    const titik = entri.name.lastIndexOf(".");
    if (titik >= 0 && EKSTENSI.has(entri.name.slice(titik))) hasil.push(jalur);
  }

  return hasil;
}

describe("encoding sumber", () => {
  const berkas = kumpulkanBerkas(AKAR);

  it("menemukan berkas sumber untuk dipindai", () => {
    // Jaga-jaga supaya test ini tidak lulus hanya karena tidak membaca apa pun.
    expect(berkas.length).toBeGreaterThan(20);
  });

  it("tidak menyimpan BOM UTF-8", () => {
    const berBom = berkas.filter((jalur) => {
      const isi = readFileSync(jalur, "utf8");
      return isi.startsWith(BOM);
    });

    expect(berBom).toEqual([]);
  });

  it("tidak mengandung mojibake, karakter pengganti, atau kendali C1", () => {
    const temuan: string[] = [];

    for (const jalur of berkas) {
      const baris = readFileSync(jalur, "utf8").split(/\r?\n/);

      baris.forEach((isi, indeks) => {
        const alasan: string[] = [];
        if (KENDALI_C1.test(isi)) alasan.push("kendali C1");
        if (isi.includes(PENGGANTI)) alasan.push("U+FFFD");

        for (let k = 0; k < isi.length - 1; k += 1) {
          if (AWALAN_MOJIBAKE.includes(isi[k]) && LANJUTAN_MOJIBAKE.test(isi[k + 1])) {
            alasan.push("urutan mojibake");
            break;
          }
        }

        if (alasan.length > 0) {
          // Hanya nama berkas dan nomor baris: mencetak isinya akan menulis
          // mojibake itu ke log CI dan menyulitkan pembacaan.
          temuan.push(`${jalur.slice(AKAR.length + 1)}:${indeks + 1} (${alasan.join(", ")})`);
        }
      });
    }

    expect(temuan).toEqual([]);
  });
});
