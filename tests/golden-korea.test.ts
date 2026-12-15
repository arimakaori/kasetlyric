/**
 * Evaluasi golden set Korea (Revised Romanization).
 *
 * Tiga berkas dipakai dengan peran berbeda, sama seperti set Jepang:
 *
 * - `korea-pengembangan.jsonl` — dipakai menyetel aturan dan daftar
 *   pengecualian. Angkanya optimistis.
 * - `korea-terpisah.jsonl` — ditulis dari pengetahuan aturan RR tanpa melihat
 *   keluaran mesin. **Ambang CI memakai set ini.**
 * - `korea-tahan.jsonl` — ditulis setelah mesin selesai dan tidak pernah dipakai
 *   menyetel; angkanya pengukuran bersih.
 * - `korea-tahan-2.jsonl` — set tahan kedua, disusun dari sumber domain publik
 *   yang belum pernah dipakai menyetel aturan. Angkanya pengukuran bersih dan
 *   **tidak** dipakai sebagai ambang; kegagalannya dilaporkan, bukan ditambal.
 *
 * `korea-perlu-diperiksa.jsonl` menampung baris yang bacaannya belum
 * terverifikasi. Baris itu tidak dihitung sama sekali; berkasnya hanya untuk
 * diperiksa manusia.
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import dataPengecualian from "../data/overrides-korea.json";
import { OPSI_KOREA_BAWAAN } from "../src/lib/opsiKorea";
import { bacaPengecualian } from "../src/lib/overrides";
import { buatRomanizerKorea } from "../src/lib/romaji/korea";
import { bandingkanKorea } from "../src/lib/evaluasiKorea";
import type { LaporanKorea } from "../src/lib/evaluasiKorea";

const AKAR = process.cwd();
const FOLDER = join(AKAR, "tests", "golden");
const BERKAS_PENGEMBANGAN = join(FOLDER, "korea-pengembangan.jsonl");
const BERKAS_TERPISAH = join(FOLDER, "korea-terpisah.jsonl");
const BERKAS_TAHAN = join(FOLDER, "korea-tahan.jsonl");
const BERKAS_TAHAN_2 = join(FOLDER, "korea-tahan-2.jsonl");
const BERKAS_RAGU = join(FOLDER, "korea-perlu-diperiksa.jsonl");
const BERKAS_AMBANG = join(FOLDER, "korea-ambang.json");
const BERKAS_LAPORAN = join(AKAR, "docs", "AKURASI-KOREA.md");

interface Pasangan {
  ko: string;
  romaji: string;
  ragu?: boolean;
  sumber?: string;
  catatan?: string;
}

interface Ambang {
  baris: number;
  kata: number;
  tahan2?: {
    baris: number;
    kata: number;
  };
  catatan?: string;
}

async function bacaJsonl(path: string): Promise<Pasangan[]> {
  const isi = await readFile(path, "utf8");
  return isi
    .split(/\r?\n/)
    .map((baris) => baris.trim())
    .filter((baris) => baris.length > 0)
    .map((baris) => JSON.parse(baris) as Pasangan);
}

async function bacaAmbang(laporan: LaporanKorea): Promise<Ambang> {
  try {
    return JSON.parse(await readFile(BERKAS_AMBANG, "utf8")) as Ambang;
  } catch {
    const awal: Ambang = {
      baris: Math.max(0, Math.floor(laporan.akurasiBaris) - 2),
      kata: Math.max(0, Math.floor(laporan.akurasiKata) - 2),
      catatan: "Dibuat otomatis dari pengukuran pertama set terpisah, lalu dibekukan.",
    };
    await writeFile(BERKAS_AMBANG, `${JSON.stringify(awal, null, 2)}\n`, "utf8");
    return awal;
  }
}

const aman = (teks: string) => teks.replace(/\|/g, "\\|");

function tabelSalah(laporan: LaporanKorea): string[] {
  if (laporan.salah.length === 0) return ["Tidak ada."];

  const baris = ["| Baris Korea | Acuan | Hasil | Kata benar |", "| --- | --- | --- | --- |"];
  for (const s of laporan.salah) {
    baris.push(
      `| ${aman(s.ko)} | ${aman(s.acuan)} | ${aman(s.hasil)} | ${s.kataBenar}/${s.kataTotal} |`,
    );
  }
  return baris;
}

function ringkasan(nama: string, laporan: LaporanKorea): string[] {
  return [
    `### ${nama}`,
    "",
    `- Baris (spasi dipertahankan): ${laporan.akurasiBaris.toFixed(1)}% (${laporan.barisCocok}/${laporan.totalBaris})`,
    `- Baris (spasi dibuang): ${laporan.akurasiBarisLonggar.toFixed(1)}% (${laporan.barisCocokLonggar}/${laporan.totalBaris})`,
    `- Kata: ${laporan.akurasiKata.toFixed(1)}% (${laporan.kataCocok}/${laporan.totalKata})`,
    "",
  ];
}

function tulisLaporan(
  pengembangan: LaporanKorea,
  terpisah: LaporanKorea,
  tahan: LaporanKorea,
  tahan2: LaporanKorea,
  ambang: Ambang,
  ragu: Pasangan[],
): string {
  const daftarRagu =
    ragu.length === 0
      ? ["Tidak ada."]
      : [
          "| Baris Korea | Bacaan sementara | Alasan |",
          "| --- | --- | --- |",
          ...ragu.map((r) => `| ${aman(r.ko)} | ${aman(r.romaji)} | ${aman(r.catatan ?? "—")} |`),
        ];

  return [
    "# AKURASI KOREA — KasetLyric",
    "",
    "> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.",
    "",
    "## Cara membaca angka ini",
    "",
    "Romanisasi Korea memakai **Revised Romanization** (국어의 로마자 표기법, 2000)",
    "berdasarkan bunyi. Berbeda dari Jepang, spasi kata Korea adalah bagian dari",
    "ejaan, jadi angka utama **mempertahankan spasi**: NFKC, huruf kecil, hanya",
    "huruf Latin yang dihitung. Angka longgar (spasi dibuang) ikut dilaporkan",
    "sebagai pembanding, bukan ambang.",
    "",
    "Yang tidak ditebak mesin dan karena itu lewat `data/overrides-korea.json`:",
    "ㄴ 첨가 (학여울, 꽃잎), kata majemuk ㄴ+ㄹ (신문로), dan ㅎ awal morfem yang",
    "tetap ditulis h (집현전). Nama diri tidak punya logika khusus.",
    "",
    "## Ringkasan",
    "",
    "| Metrik | Set terpisah (ambang) | Set tahan | Set tahan 2 | Set pengembangan |",
    "| --- | --- | --- | --- | --- |",
    `| Akurasi baris (spasi) | ${terpisah.akurasiBaris.toFixed(1)}% | ${tahan.akurasiBaris.toFixed(1)}% | ${tahan2.akurasiBaris.toFixed(1)}% | ${pengembangan.akurasiBaris.toFixed(1)}% |`,
    `| Akurasi baris (longgar) | ${terpisah.akurasiBarisLonggar.toFixed(1)}% | ${tahan.akurasiBarisLonggar.toFixed(1)}% | ${tahan2.akurasiBarisLonggar.toFixed(1)}% | ${pengembangan.akurasiBarisLonggar.toFixed(1)}% |`,
    `| Akurasi kata | ${terpisah.akurasiKata.toFixed(1)}% | ${tahan.akurasiKata.toFixed(1)}% | ${tahan2.akurasiKata.toFixed(1)}% | ${pengembangan.akurasiKata.toFixed(1)}% |`,
    "",
    `Ambang CI saat ini: **${ambang.baris}%** baris · **${ambang.kata}%** kata.`,
    "Ambang hanya dihitung dari set terpisah. Set tahan dan set tahan 2 angkanya",
    "dilaporkan apa adanya; kegagalannya tidak dipakai menyetel aturan.",
    "",
    ...ringkasan("Set terpisah", terpisah),
    ...ringkasan("Set tahan", tahan),
    ...ringkasan("Set tahan 2", tahan2),
    ...ringkasan("Set pengembangan", pengembangan),
    "## Baris set terpisah yang belum cocok",
    "",
    ...tabelSalah(terpisah),
    "",
    "## Baris set tahan yang belum cocok",
    "",
    ...tabelSalah(tahan),
    "",
    "## Baris set tahan 2 yang belum cocok",
    "",
    ...tabelSalah(tahan2),
    "",
    "## Baris set pengembangan yang belum cocok",
    "",
    ...tabelSalah(pengembangan),
    "",
    "## Perlu diperiksa manusia (tidak dihitung)",
    "",
    ...daftarRagu,
    "",
  ].join("\n");
}

describe("golden set Korea", () => {
  let romanizer: ReturnType<typeof buatRomanizerKorea>;
  let pengembangan: Pasangan[];
  let terpisah: Pasangan[];
  let tahan: Pasangan[];
  let tahan2: Pasangan[];
  let ragu: Pasangan[];

  beforeAll(async () => {
    romanizer = buatRomanizerKorea(bacaPengecualian(dataPengecualian));
    pengembangan = await bacaJsonl(BERKAS_PENGEMBANGAN);
    terpisah = await bacaJsonl(BERKAS_TERPISAH);
    tahan = await bacaJsonl(BERKAS_TAHAN);
    tahan2 = await bacaJsonl(BERKAS_TAHAN_2);
    ragu = await bacaJsonl(BERKAS_RAGU);

    expect(ragu.every((r) => r.ragu === true)).toBe(true);
    for (const daftar of [pengembangan, terpisah, tahan, tahan2]) {
      expect(daftar.every((r) => r.ragu !== true)).toBe(true);
    }
    // Set tahan 2 harus bisa ditelusuri ke sumber domain publiknya.
    expect(tahan2.every((r) => typeof r.sumber === "string" && r.sumber.length > 0)).toBe(true);
  });

  it("mencapai ambang akurasi pada set terpisah", async () => {
    const jalankan = (ko: string) => romanizer.romanisasi(ko, OPSI_KOREA_BAWAAN).teks;
    const hasilTerpisah = bandingkanKorea(terpisah, jalankan);
    const hasilPengembangan = bandingkanKorea(pengembangan, jalankan);
    const hasilTahan = bandingkanKorea(tahan, jalankan);
    const hasilTahan2 = bandingkanKorea(tahan2, jalankan);
    const ambang = await bacaAmbang(hasilTerpisah);

    await writeFile(
      BERKAS_LAPORAN,
      tulisLaporan(hasilPengembangan, hasilTerpisah, hasilTahan, hasilTahan2, ambang, ragu),
      "utf8",
    );

    process.stdout.write(
      `\nKorea terpisah  · baris ${hasilTerpisah.akurasiBaris.toFixed(1)}% · longgar ${hasilTerpisah.akurasiBarisLonggar.toFixed(1)}% · kata ${hasilTerpisah.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan     · baris ${hasilTahan.akurasiBaris.toFixed(1)}% · longgar ${hasilTahan.akurasiBarisLonggar.toFixed(1)}% · kata ${hasilTahan.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan 2   · baris ${hasilTahan2.akurasiBaris.toFixed(1)}% · longgar ${hasilTahan2.akurasiBarisLonggar.toFixed(1)}% · kata ${hasilTahan2.akurasiKata.toFixed(1)}%\n` +
        `Korea pengembangan · baris ${hasilPengembangan.akurasiBaris.toFixed(1)}% · kata ${hasilPengembangan.akurasiKata.toFixed(1)}%\n`,
    );

    for (const s of [...hasilTerpisah.salah, ...hasilTahan.salah, ...hasilTahan2.salah]) {
      process.stdout.write(`  ✗ ${s.ko}\n    acuan: ${s.acuan}\n    hasil: ${s.hasil}\n`);
    }

    expect(hasilTerpisah.akurasiBaris).toBeGreaterThanOrEqual(ambang.baris);
    expect(hasilTerpisah.akurasiKata).toBeGreaterThanOrEqual(ambang.kata);

    // Set tahan 2 ikut dijaga, tetapi angkanya tidak dipakai menyetel aturan.
    const ambangTahan2 = ambang.tahan2 ?? { baris: ambang.baris, kata: ambang.kata };
    expect(hasilTahan2.akurasiBaris).toBeGreaterThanOrEqual(ambangTahan2.baris);
    expect(hasilTahan2.akurasiKata).toBeGreaterThanOrEqual(ambangTahan2.kata);
  });
});
