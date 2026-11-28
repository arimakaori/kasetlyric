/**
 * Evaluasi golden set Jepang.
 *
 * Ada dua berkas, dan pemisahannya penting untuk kejujuran angka:
 *
 * - `jepang.jsonl` — set pengembangan. Dipakai untuk menyetel aturan dan
 *   kamus pengecualian, jadi hasilnya optimistis secara bawaan.
 * - `terpisah.jsonl` — set uji mandiri. Ditulis dari pengetahuan bacaan tanpa
 *   melihat keluaran mesin, tidak dipakai menyetel apa pun. Ambang CI memakai
 *   set ini supaya tidak menilai diri sendiri.
 *
 * Angka dari set pengembangan tetap dilaporkan, tapi bukan bukti akurasi.
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { OPSI_BAWAAN } from "../src/lib/opsiGaya";
import { bacaPengecualian } from "../src/lib/overrides";
import { buatRomanizerJepang } from "../src/lib/romaji/jepang";
import type { Romanizer } from "../src/lib/romaji";
import { bandingkan } from "../src/lib/evaluasi";
import type { LaporanAkurasi } from "../src/lib/evaluasi";
import { tokenizerUniDic } from "./dukungan/analyzer";

const AKAR = process.cwd();
const FOLDER_GOLDEN = join(AKAR, "tests", "golden");
const BERKAS_PENGEMBANGAN = join(FOLDER_GOLDEN, "jepang.jsonl");
const BERKAS_TERPISAH = join(FOLDER_GOLDEN, "terpisah.jsonl");
const BERKAS_TAHAN = join(FOLDER_GOLDEN, "tahan.jsonl");
const BERKAS_AMBANG = join(FOLDER_GOLDEN, "ambang.json");
const BERKAS_LAPORAN = join(AKAR, "docs", "AKURASI.md");

interface Pasangan {
  jp: string;
  romaji: string;
  catatan?: string;
}

interface Ambang {
  baris: number;
  kata: number;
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

async function bacaAmbang(laporan: LaporanAkurasi): Promise<Ambang> {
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

function tabelSalah(laporan: LaporanAkurasi): string[] {
  if (laporan.salah.length === 0) return ["Tidak ada."];

  const baris = ["| Baris Jepang | Acuan | Hasil | Kata benar |", "| --- | --- | --- | --- |"];
  for (const s of laporan.salah) {
    baris.push(
      `| ${aman(s.jp)} | ${aman(s.acuan)} | ${aman(s.hasil)} | ${s.kataBenar}/${s.kataTotal} |`,
    );
  }
  return baris;
}

function ringkasan(nama: string, laporan: LaporanAkurasi): string[] {
  return [
    `### ${nama}`,
    "",
    `- Baris: ${laporan.akurasiBaris.toFixed(1)}% (${laporan.barisCocok}/${laporan.totalBaris})`,
    `- Kata: ${laporan.akurasiKata.toFixed(1)}% (${laporan.kataCocok}/${laporan.totalKata})`,
    `- Baris ketat (spasi dipertahankan): ${laporan.akurasiBarisKetat.toFixed(1)}% (${laporan.barisCocokKetat}/${laporan.totalBaris})`,
    "",
  ];
}

function tulisLaporan(
  pengembangan: LaporanAkurasi,
  terpisah: LaporanAkurasi,
  tahan: LaporanAkurasi,
  ambang: Ambang,
): string {
  return [
    "# AKURASI — KasetLyric",
    "",
    "> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.",
    "",
    "## Cara membaca angka ini",
    "",
    "Akurasi utama dihitung **tanpa spasi**. Spasi adalah opsi gaya pengguna",
    "(`spasiKata`), bukan bagian dari kebenaran bacaan, jadi tidak dihitung salah.",
    "Normalisasi: NFKC, huruf kecil, macron disamakan dengan vokal ganda, `ou`",
    "disamakan dengan `oo`, tanda baca dibuang. Angka **ketat** (spasi dipertahankan)",
    "ikut dilaporkan sebagai informasi, bukan ambang.",
    "",
    "Tiga berkas dipakai, dan ketiganya bukan bukti yang setara:",
    "",
    "- **Set pengembangan** (`tests/golden/jepang.jsonl`) dipakai untuk menyetel aturan",
    "  dan kamus pengecualian. Angkanya optimistis secara bawaan.",
    "- **Set terpisah** (`tests/golden/terpisah.jsonl`) ditulis dari pengetahuan bacaan",
    "  tanpa melihat keluaran mesin. **Ambang CI memakai set ini.** Satu barisnya",
    "  (`側にいて`) kemudian memicu aturan konteks 側; setelah itu baris tersebut",
    "  tidak lagi sepenuhnya bebas dari penyetelan.",
    "- **Set tahan** (`tests/golden/tahan.jsonl`) ditulis setelah semua aturan ada dan",
    "  **tidak pernah dipakai menyetel apa pun**. Angkanya dilaporkan apa adanya,",
    "  tidak mengunci CI, supaya tetap bisa dilihat sebagai pengukuran bersih.",
    "",
    "## Ringkasan",
    "",
    "| Metrik | Set terpisah (ambang) | Set tahan (bersih) | Set pengembangan |",
    "| --- | --- | --- | --- |",
    `| Akurasi baris | ${terpisah.akurasiBaris.toFixed(1)}% | ${tahan.akurasiBaris.toFixed(1)}% | ${pengembangan.akurasiBaris.toFixed(1)}% |`,
    `| Akurasi kata | ${terpisah.akurasiKata.toFixed(1)}% | ${tahan.akurasiKata.toFixed(1)}% | ${pengembangan.akurasiKata.toFixed(1)}% |`,
    `| Akurasi baris ketat | ${terpisah.akurasiBarisKetat.toFixed(1)}% | ${tahan.akurasiBarisKetat.toFixed(1)}% | ${pengembangan.akurasiBarisKetat.toFixed(1)}% |`,
    "",
    `Ambang CI saat ini: **${ambang.baris}%** baris · **${ambang.kata}%** kata.`,
    "",
    ...ringkasan("Set terpisah", terpisah),
    ...ringkasan("Set tahan", tahan),
    ...ringkasan("Set pengembangan", pengembangan),
    "## Baris set terpisah yang belum cocok",
    "",
    ...tabelSalah(terpisah),
    "",
    "## Baris set tahan yang belum cocok",
    "",
    ...tabelSalah(tahan),
    "",
    "## Baris set pengembangan yang belum cocok",
    "",
    ...tabelSalah(pengembangan),
    "",
  ].join("\n");
}

describe("golden set Jepang", () => {
  let romanizer: Romanizer;
  let pengembangan: Pasangan[];
  let terpisah: Pasangan[];
  let tahan: Pasangan[];

  beforeAll(async () => {
    const tokenizer = await tokenizerUniDic();
    const data = JSON.parse(await readFile(join(AKAR, "data", "overrides.json"), "utf8"));
    romanizer = buatRomanizerJepang(tokenizer, bacaPengecualian(data));
    pengembangan = await bacaJsonl(BERKAS_PENGEMBANGAN);
    terpisah = await bacaJsonl(BERKAS_TERPISAH);
    tahan = await bacaJsonl(BERKAS_TAHAN);
  }, 180_000);

  it("set terpisah mencapai ambang akurasi", async () => {
    const jalankan = (jp: string) => romanizer.romanisasi(jp, OPSI_BAWAAN).teks;
    const hasilTerpisah = bandingkan(terpisah, jalankan);
    const hasilPengembangan = bandingkan(pengembangan, jalankan);
    const hasilTahan = bandingkan(tahan, jalankan);
    const ambang = await bacaAmbang(hasilTerpisah);

    await writeFile(
      BERKAS_LAPORAN,
      tulisLaporan(hasilPengembangan, hasilTerpisah, hasilTahan, ambang),
      "utf8",
    );

    process.stdout.write(
      `\nSet terpisah  · baris ${hasilTerpisah.akurasiBaris.toFixed(1)}% · kata ${hasilTerpisah.akurasiKata.toFixed(1)}% · ketat ${hasilTerpisah.akurasiBarisKetat.toFixed(1)}%\n` +
        `Set tahan     · baris ${hasilTahan.akurasiBaris.toFixed(1)}% · kata ${hasilTahan.akurasiKata.toFixed(1)}% · ketat ${hasilTahan.akurasiBarisKetat.toFixed(1)}%\n` +
        `Set pengembangan · baris ${hasilPengembangan.akurasiBaris.toFixed(1)}% · kata ${hasilPengembangan.akurasiKata.toFixed(1)}%\n`,
    );

    for (const s of [...hasilTerpisah.salah, ...hasilTahan.salah]) {
      process.stdout.write(`  ✗ ${s.jp}\n    acuan: ${s.acuan}\n    hasil: ${s.hasil}\n`);
    }

    expect(hasilTerpisah.akurasiBaris).toBeGreaterThanOrEqual(ambang.baris);
    expect(hasilTerpisah.akurasiKata).toBeGreaterThanOrEqual(ambang.kata);
  }, 180_000);
});
