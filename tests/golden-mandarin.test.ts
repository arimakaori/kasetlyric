/**
 * Evaluasi golden set Mandarin (Hanyu Pinyin).
 *
 * Peran berkas sama seperti Jepang dan Korea:
 *
 * - `mandarin-pengembangan.jsonl` — dipakai menyetel aturan; angkanya optimistis.
 * - `mandarin-terpisah.jsonl` — ditulis dari aturan sebelum mesin ada; ikut ambang.
 * - `mandarin-tahan.jsonl` — sudah dipakai menyetel (bukan independen).
 * - `mandarin-tahan-2.jsonl` — sudah dipakai menyetel (bukan independen).
 * - `mandarin-tahan-3.jsonl` — di-commit sebelum perbaikan, tetapi beberapa aturan
 *   Tahap 2 dipicu kegagalannya; dilaporkan terpisah, bukan independen.
 * - `mandarin-tahan-4.jsonl` — pengukuran independen; belum pernah dilihat mesin
 *   saat ditulis, diukur saja tanpa ambang dan tanpa menyetel aturan.
 * - `mandarin-modern.jsonl` — sudah dipakai menyetel (bukan independen).
 * - `mandarin-perlu-diperiksa.jsonl` — bacaan belum terverifikasi; tidak dihitung.
 *
 * Angka utama adalah **longgar** (spasi dibuang) dan **suku** (posisi suku kata).
 * Keduanya mengukur bacaan. Angka **baris** mempertahankan spasi kata, jadi ia
 * ikut menghukum perbedaan kebijakan pembagian kata: acuan memakai 正词法,
 * mesin memakai batas entri kamus. Perbedaan itu dilaporkan, bukan disembunyikan.
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { OPSI_MANDARIN_BAWAAN } from "../src/lib/opsiMandarin";
import { bandingkanMandarin, daftarSukuTanda } from "../src/lib/evaluasiMandarin";
import type { LaporanMandarin } from "../src/lib/evaluasiMandarin";
import { buatRomanizerMandarin, muatDataMandarin, sukuKeTanda } from "../src/lib/romaji/mandarin";
import type { DataMandarin } from "../src/lib/romaji/mandarin";

const AKAR = process.cwd();
const FOLDER = join(AKAR, "tests", "golden");
const BERKAS_DATA = join(AKAR, "public", "data-mandarin", "pinyin.json");
const BERKAS_LAPORAN = join(AKAR, "docs", "AKURASI-MANDARIN.md");

const BERKAS = {
  pengembangan: join(FOLDER, "mandarin-pengembangan.jsonl"),
  terpisah: join(FOLDER, "mandarin-terpisah.jsonl"),
  tahan: join(FOLDER, "mandarin-tahan.jsonl"),
  tahan2: join(FOLDER, "mandarin-tahan-2.jsonl"),
  tahan3: join(FOLDER, "mandarin-tahan-3.jsonl"),
  tahan4: join(FOLDER, "mandarin-tahan-4.jsonl"),
  modern: join(FOLDER, "mandarin-modern.jsonl"),
  ragu: join(FOLDER, "mandarin-perlu-diperiksa.jsonl"),
};

interface Pasangan {
  zh: string;
  pinyin: string;
  ragu?: boolean;
  sumber?: string;
  catatan?: string;
  kelompok?: string;
  aksara?: string;
}

interface AmbangSatu {
  baris: number;
  longgar: number;
  suku: number;
}

interface Ambang {
  terpisah: AmbangSatu;
  tahan: AmbangSatu;
  tahan2: AmbangSatu;
  tahan3: AmbangSatu;
  modern: AmbangSatu;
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

const aman = (teks: string) => teks.replace(/\|/g, "\\|");

function tabelSalah(laporan: LaporanMandarin): string[] {
  if (laporan.salah.length === 0) return ["Tidak ada."];
  const baris = [
    "| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const s of laporan.salah) {
    const spasiSaja = s.cocokLonggar && !s.cocok;
    baris.push(
      `| ${aman(s.zh)} | ${aman(s.acuan)} | ${aman(s.hasil)} | ${s.sukuBenar}/${s.sukuTotal} | ${
        spasiSaja ? "ya" : "tidak"
      } |`,
    );
  }
  return baris;
}

function ringkasan(nama: string, laporan: LaporanMandarin): string[] {
  const spasiSaja = laporan.salah.filter((s) => s.cocokLonggar && !s.cocok).length;
  return [
    `### ${nama} — ${laporan.totalBaris} baris dihitung`,
    "",
    `- Baris (spasi dipertahankan): ${laporan.akurasiBaris.toFixed(1)}% (${laporan.barisCocok}/${laporan.totalBaris})`,
    `- Baris (spasi dibuang): ${laporan.akurasiBarisLonggar.toFixed(1)}% (${laporan.barisCocokLonggar}/${laporan.totalBaris})`,
    `- Suku kata: ${laporan.akurasiSuku.toFixed(1)}% (${laporan.sukuCocok}/${laporan.totalSuku})`,
    `- Kata: ${laporan.akurasiKata.toFixed(1)}% (${laporan.kataCocok}/${laporan.totalKata})`,
    `- Persis mentah (kapital, apostrof): ${laporan.akurasiBarisKetat.toFixed(1)}% (${laporan.barisCocokKetat}/${laporan.totalBaris})`,
    `- Baris yang hanya berbeda pembagian kata: ${spasiSaja}`,
    "",
  ];
}

function ringkasanKelompok(
  nama: string,
  baris: Pasangan[],
  jalankan: (zh: string) => string,
  opsi: Parameters<typeof bandingkanMandarin>[2],
): string[] {
  if (baris.length === 0) return [];
  const laporan = bandingkanMandarin(baris, jalankan, opsi);
  return [
    `### Set tahan 4 — ${nama} (${laporan.totalBaris} baris)`,
    "",
    `- Baris (spasi dipertahankan): ${laporan.akurasiBaris.toFixed(1)}% (${laporan.barisCocok}/${laporan.totalBaris})`,
    `- Baris (spasi dibuang / longgar): ${laporan.akurasiBarisLonggar.toFixed(1)}% (${laporan.barisCocokLonggar}/${laporan.totalBaris})`,
    `- Suku kata: ${laporan.akurasiSuku.toFixed(1)}% (${laporan.sukuCocok}/${laporan.totalSuku})`,
    `- Baris yang hanya berbeda pembagian kata: ${laporan.salah.filter((s) => s.cocokLonggar && !s.cocok).length}`,
    "",
    ...tabelSalah(laporan),
    "",
  ];
}

function tulisLaporan(
  pengembangan: LaporanMandarin,
  terpisah: LaporanMandarin,
  tahan: LaporanMandarin,
  tahan2: LaporanMandarin,
  tahan3: LaporanMandarin,
  tahan4: LaporanMandarin,
  tahan4Kelompok: string[],
  modern: LaporanMandarin,
  ambang: Ambang,
  ragu: Pasangan[],
): string {
  const daftarRagu =
    ragu.length === 0
      ? ["Tidak ada."]
      : [
          "| Baris Han | Bacaan sementara | Sumber | Alasan |",
          "| --- | --- | --- | --- |",
          ...ragu.map(
            (r) =>
              `| ${aman(r.zh)} | ${aman(r.pinyin)} | ${aman(r.sumber ?? "—")} | ${aman(r.catatan ?? "—")} |`,
          ),
        ];

  const baris = (nama: string, ...nilai: number[]) =>
    `| ${nama} | ${nilai.map((n) => `${n.toFixed(1)}%`).join(" | ")} |`;

  return [
    "# AKURASI MANDARIN — KasetLyric",
    "",
    "> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.",
    "",
    "## Cara membaca angka ini",
    "",
    "Romanisasi Mandarin di sini adalah **Hanyu Pinyin** daratan, angka nada asli,",
    "dengan sandhi 一/不 **tidak** ditulis (GB/T 16159-2012 §6.5.2). Sandhi nada",
    "ketiga tidak pernah ditulis.",
    "",
    "Lima angka dilaporkan dan artinya berbeda:",
    "",
    "- **baris** — keluaran sama setelah normalisasi, spasi kata dihitung.",
    "- **longgar** — sama setelah spasi dibuang. Ini bacaan tanpa hukuman pemisahan kata.",
    "- **suku** — posisi suku kata dibandingkan satu per satu. Metrik bacaan paling ketat.",
    "- **kata** — token per spasi dibandingkan per posisi. Ini yang mengukur pemisahan kata.",
    "- **ketat** — keluaran mentah sama persis, termasuk huruf besar dan apostrof.",
    "",
    "Ambang CI memakai **longgar** dan **suku**, bukan baris. Alasannya nyata dan",
    "terukur: acuan golden memakai pembagian kata 正词法 (动宾, 主谓, 数量 dipisah,",
    "mis. 回家 → huí jiā), sedangkan mesin memakai batas entri kamus CC-CEDICT",
    "(回家 satu entri → huíjiā). Keduanya terbaca sama; yang berbeda hanya spasi.",
    "Jumlah baris yang **hanya** berbeda spasi dicatat di tiap ringkasan set.",
    "",
    "Pemisahan suku kata memakai daftar suku kata dari data kamus, bukan pola huruf,",
    "jadi `xian` tidak pernah dipecah menjadi `xi`+`an`.",
    "",
    "**Akurasi bacaan (suku kata) bukan akurasi ejaan spasi pinyin resmi.** Metrik",
    "suku kata dan longgar mengukur bacaan; metrik baris ikut menghukum kebijakan",
    "pemisahan kata. Tidak ada angka 100% dari set yang dipakai menyetel mesin yang",
    "dikutip sebagai akurasi independen.",
    "",
    "## Status set",
    "",
    "| Set | Status | Catatan |",
    "| --- | --- | --- |",
    "| terpisah | ambang CI | ditulis dari aturan sebelum mesin ada |",
    "| tahan | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu aturan 多少 dan lain-lain |",
    "| tahan 2 | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu 泊 dan lain-lain |",
    "| tahan 3 | bukan independen | di-commit sebelum perbaikan, tetapi beberapa aturan Tahap 2 dipicu kegagalannya |",
    "| tahan 4 | **independen** | ditulis dan di-commit sebelum diukur; tidak menyetel mesin |",
    "| modern | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu 过/个 dan lain-lain |",
    "| pengembangan | sudah dipakai menyetel | optimistis |",
    "| sampel lirik dev | sudah dipakai menyetel (bukan independen) | 220 baris lirik nyata, hanya kategori yang dilaporkan |",
    "",
    "## Sebelum dan sesudah perbaikan aturan",
    "",
    "| Set (baris) | Metrik | Sebelum perbaikan | Sesudah |",
    "| --- | --- | --- | --- |",
    `| tahan (${tahan.totalBaris}) | baris / longgar / suku | 50,0% / 91,7% / 98,5% | ${tahan.akurasiBaris.toFixed(1)}% / ${tahan.akurasiBarisLonggar.toFixed(1)}% / ${tahan.akurasiSuku.toFixed(1)}% |`,
    `| tahan 2 (${tahan2.totalBaris}) | baris / longgar / suku | 40,9% / 95,5% / 99,3% | ${tahan2.akurasiBaris.toFixed(1)}% / ${tahan2.akurasiBarisLonggar.toFixed(1)}% / ${tahan2.akurasiSuku.toFixed(1)}% |`,
    `| modern (${modern.totalBaris}) | baris / longgar / suku | 70,8% / 95,8% / 99,4% | ${modern.akurasiBaris.toFixed(1)}% / ${modern.akurasiBarisLonggar.toFixed(1)}% / ${modern.akurasiSuku.toFixed(1)}% |`,
    `| tahan 3 (${tahan3.totalBaris}) | baris / longgar / suku | 26,2% / 66,7% / 94,4% (ade9bd0) | ${tahan3.akurasiBaris.toFixed(1)}% / ${tahan3.akurasiBarisLonggar.toFixed(1)}% / ${tahan3.akurasiSuku.toFixed(1)}% |`,
    "",
    "Sampel lirik dev: 21 baris / 19 posisi selisih sebelum perbaikan, 16 posisi",
    "sesudah perbaikan. Angka sebelum perbaikan tahan, tahan 2, dan modern berasal",
    "dari catatan ambang Tahap 1; angka tahan 3 sebelum berasal dari pengukuran mesin",
    "di commit ade9bd0 (sebelum e48a63f).",
    "",
    "## Ringkasan",
    "",
    `| Metrik | Terpisah (${terpisah.totalBaris}) | Tahan (${tahan.totalBaris}) | Tahan 2 (${tahan2.totalBaris}) | Tahan 3 (${tahan3.totalBaris}) | Tahan 4 (${tahan4.totalBaris}) | Modern (${modern.totalBaris}) | Pengembangan (${pengembangan.totalBaris}) |`,
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    baris(
      "Baris (spasi)",
      terpisah.akurasiBaris,
      tahan.akurasiBaris,
      tahan2.akurasiBaris,
      tahan3.akurasiBaris,
      tahan4.akurasiBaris,
      modern.akurasiBaris,
      pengembangan.akurasiBaris,
    ),
    baris(
      "Baris (longgar)",
      terpisah.akurasiBarisLonggar,
      tahan.akurasiBarisLonggar,
      tahan2.akurasiBarisLonggar,
      tahan3.akurasiBarisLonggar,
      tahan4.akurasiBarisLonggar,
      modern.akurasiBarisLonggar,
      pengembangan.akurasiBarisLonggar,
    ),
    baris(
      "Suku kata",
      terpisah.akurasiSuku,
      tahan.akurasiSuku,
      tahan2.akurasiSuku,
      tahan3.akurasiSuku,
      tahan4.akurasiSuku,
      modern.akurasiSuku,
      pengembangan.akurasiSuku,
    ),
    baris(
      "Kata",
      terpisah.akurasiKata,
      tahan.akurasiKata,
      tahan2.akurasiKata,
      tahan3.akurasiKata,
      tahan4.akurasiKata,
      modern.akurasiKata,
      pengembangan.akurasiKata,
    ),
    baris(
      "Persis mentah",
      terpisah.akurasiBarisKetat,
      tahan.akurasiBarisKetat,
      tahan2.akurasiBarisKetat,
      tahan3.akurasiBarisKetat,
      tahan4.akurasiBarisKetat,
      modern.akurasiBarisKetat,
      pengembangan.akurasiBarisKetat,
    ),
    "",
    "Ambang CI (diisi tangan, lihat `tests/golden/mandarin-ambang.json`):",
    `terpisah **${ambang.terpisah.baris}%** baris · **${ambang.terpisah.longgar}%** longgar · **${ambang.terpisah.suku}%** suku;`,
    `tahan **${ambang.tahan.longgar}%** longgar · **${ambang.tahan.suku}%** suku;`,
    `tahan 2 **${ambang.tahan2.longgar}%** longgar · **${ambang.tahan2.suku}%** suku;`,
    `tahan 3 **${ambang.tahan3.longgar}%** longgar · **${ambang.tahan3.suku}%** suku;`,
    `modern **${ambang.modern.longgar}%** longgar · **${ambang.modern.suku}%** suku.`,
    "Tahan 4 diukur tanpa ambang CI dan tanpa menyetel aturan: ia pengukuran independen.",
    "Tahan, tahan 2, modern, dan sampel lirik dev **sudah dipakai menyetel (bukan",
    "independen)**; kegagalannya memicu aturan Tahap 2 lalu angkanya naik menjadi",
    "100%. Tahan 3 ditulis dan di-commit sebelum perbaikan (`ade9bd0`), tetapi beberapa",
    "aturan e48a63f dipicu kegagalannya, jadi ia juga bukan pengukuran independen penuh.",
    "",
    "## Ukuran dan bentuk data",
    "",
    "Data dibangun `scripts/siapkan-data-mandarin.mjs` dari Unihan `kMandarin` +",
    "`kSimplifiedVariant` dan CC-CEDICT, lalu di-commit di",
    "`public/data-mandarin/pinyin.json`. Skrip itu **tidak** dijalankan `build`",
    "maupun `pages.yml`, jadi build produksi tidak bergantung pada jaringan.",
    "Bentuknya: satu daftar suku kata yang diintern, lalu `kata`, `aksara`, `peta`,",
    "dan `kecuali` sebagai teks berindeks. Ukuran dan rincian ada di",
    "`docs/SUMBER-GOLDEN-MANDARIN.md`.",
    "",
    ...ringkasan("Set terpisah", terpisah),
    ...ringkasan("Set tahan", tahan),
    ...ringkasan("Set tahan 2", tahan2),
    ...ringkasan("Set tahan 3", tahan3),
    ...ringkasan("Set tahan 4", tahan4),
    ...tahan4Kelompok,
    ...ringkasan("Set pengembangan", pengembangan),
    ...ringkasan("Set gaya modern", modern),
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
    "## Baris set tahan 3 yang belum cocok (diukur terpisah)",
    "",
    ...tabelSalah(tahan3),
    "",
    "## Baris set tahan 4 yang belum cocok (independen)",
    "",
    ...tabelSalah(tahan4),
    "",
    "## Baris gaya modern yang belum cocok",
    "",
    ...tabelSalah(modern),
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

describe("golden set Mandarin", () => {
  let data: DataMandarin;
  let pengembangan: Pasangan[];
  let terpisah: Pasangan[];
  let tahan: Pasangan[];
  let tahan2: Pasangan[];
  let tahan3: Pasangan[];
  let tahan4: Pasangan[];
  let modern: Pasangan[];
  let ragu: Pasangan[];

  beforeAll(async () => {
    data = muatDataMandarin(JSON.parse(await readFile(BERKAS_DATA, "utf8")));
    pengembangan = await bacaJsonl(BERKAS.pengembangan);
    terpisah = await bacaJsonl(BERKAS.terpisah);
    tahan = await bacaJsonl(BERKAS.tahan);
    tahan2 = await bacaJsonl(BERKAS.tahan2);
    tahan3 = await bacaJsonl(BERKAS.tahan3);
    tahan4 = await bacaJsonl(BERKAS.tahan4);
    ragu = await bacaJsonl(BERKAS.ragu);

    const modernMentah = await bacaJsonl(BERKAS.modern);
    modern = modernMentah.filter((r) => r.ragu !== true);
    ragu = [...ragu, ...modernMentah.filter((r) => r.ragu === true)];

    expect(ragu.every((r) => r.ragu === true)).toBe(true);
    for (const daftar of [pengembangan, terpisah, tahan, tahan2, tahan3, tahan4, modern]) {
      expect(daftar.every((r) => r.ragu !== true)).toBe(true);
    }
    // Set tahan, tahan 2, tahan 3, dan tahan 4 harus bisa ditelusuri ke sumbernya.
    for (const daftar of [tahan, tahan2, tahan3, tahan4]) {
      expect(daftar.every((r) => typeof r.sumber === "string" && r.sumber.length > 0)).toBe(true);
    }
    expect(terpisah.length).toBeGreaterThanOrEqual(20);
    expect(tahan.length).toBeGreaterThanOrEqual(20);
    expect(tahan2.length).toBeGreaterThanOrEqual(20);
    expect(tahan3.length).toBeGreaterThanOrEqual(40);
    expect(tahan4.length).toBeGreaterThanOrEqual(40);
    expect(tahan4.every((r) => r.kelompok === "klasik" || r.kelompok === "modern")).toBe(true);
    expect(tahan4.every((r) => r.aksara === "sederhana" || r.aksara === "tradisional")).toBe(true);
  });

  it("mencapai ambang akurasi", async () => {
    const romanizer = buatRomanizerMandarin(data);
    const jalankan = (zh: string) => romanizer.romanisasi(zh, OPSI_MANDARIN_BAWAAN).teks;
    const opsi = { kamusSuku: daftarSukuTanda(data.suku, sukuKeTanda), keTanda: sukuKeTanda };

    const hasilPengembangan = bandingkanMandarin(pengembangan, jalankan, opsi);
    const hasilTerpisah = bandingkanMandarin(terpisah, jalankan, opsi);
    const hasilTahan = bandingkanMandarin(tahan, jalankan, opsi);
    const hasilTahan2 = bandingkanMandarin(tahan2, jalankan, opsi);
    const hasilTahan3 = bandingkanMandarin(tahan3, jalankan, opsi);
    const hasilTahan4 = bandingkanMandarin(tahan4, jalankan, opsi);
    const hasilModern = bandingkanMandarin(modern, jalankan, opsi);
    const ambang = JSON.parse(
      await readFile(join(FOLDER, "mandarin-ambang.json"), "utf8"),
    ) as Ambang;

    const tahan4Kelompok = [
      ...ringkasanKelompok(
        "klasik",
        tahan4.filter((r) => r.kelompok === "klasik"),
        jalankan,
        opsi,
      ),
      ...ringkasanKelompok(
        "modern",
        tahan4.filter((r) => r.kelompok === "modern"),
        jalankan,
        opsi,
      ),
      ...ringkasanKelompok(
        "klasik — sederhana",
        tahan4.filter((r) => r.kelompok === "klasik" && r.aksara === "sederhana"),
        jalankan,
        opsi,
      ),
      ...ringkasanKelompok(
        "klasik — tradisional",
        tahan4.filter((r) => r.kelompok === "klasik" && r.aksara === "tradisional"),
        jalankan,
        opsi,
      ),
      ...ringkasanKelompok(
        "modern — sederhana",
        tahan4.filter((r) => r.kelompok === "modern" && r.aksara === "sederhana"),
        jalankan,
        opsi,
      ),
      ...ringkasanKelompok(
        "modern — tradisional",
        tahan4.filter((r) => r.kelompok === "modern" && r.aksara === "tradisional"),
        jalankan,
        opsi,
      ),
    ];

    await writeFile(
      BERKAS_LAPORAN,
      tulisLaporan(
        hasilPengembangan,
        hasilTerpisah,
        hasilTahan,
        hasilTahan2,
        hasilTahan3,
        hasilTahan4,
        tahan4Kelompok,
        hasilModern,
        ambang,
        ragu,
      ),
      "utf8",
    );

    const satu = (nama: string, l: LaporanMandarin) =>
      `Mandarin ${nama.padEnd(12)} · ${l.barisCocok}/${l.totalBaris} · baris ${l.akurasiBaris.toFixed(1)}% · longgar ${l.akurasiBarisLonggar.toFixed(1)}% · suku ${l.akurasiSuku.toFixed(1)}% (${l.sukuCocok}/${l.totalSuku}) · kata ${l.akurasiKata.toFixed(1)}%\n`;

    process.stdout.write(
      "\n" +
        satu("terpisah", hasilTerpisah) +
        satu("tahan", hasilTahan) +
        satu("tahan 2", hasilTahan2) +
        satu("tahan 3", hasilTahan3) +
        satu("tahan 4", hasilTahan4) +
        satu("modern", hasilModern) +
        satu("pengembangan", hasilPengembangan),
    );

    for (const [label, daftar] of [
      ["klasik", tahan4.filter((r) => r.kelompok === "klasik")],
      ["modern", tahan4.filter((r) => r.kelompok === "modern")],
      ["sederhana", tahan4.filter((r) => r.aksara === "sederhana")],
      ["tradisional", tahan4.filter((r) => r.aksara === "tradisional")],
    ] as const) {
      const l = bandingkanMandarin(daftar, jalankan, opsi);
      process.stdout.write(
        `  tahan 4 ${label.padEnd(11)} · ${l.totalBaris} baris · baris ${l.akurasiBaris.toFixed(1)}% · longgar ${l.akurasiBarisLonggar.toFixed(1)}% · suku ${l.akurasiSuku.toFixed(1)}% (${l.sukuCocok}/${l.totalSuku})\n`,
      );
    }

    for (const s of [
      ...hasilTerpisah.salah,
      ...hasilTahan.salah,
      ...hasilTahan2.salah,
      ...hasilTahan3.salah,
      ...hasilTahan4.salah,
      ...hasilModern.salah,
    ]) {
      process.stdout.write(`  ✗ ${s.zh}\n    acuan: ${s.acuan}\n    hasil: ${s.hasil}\n`);
    }

    expect(hasilTerpisah.akurasiBaris).toBeGreaterThanOrEqual(ambang.terpisah.baris);
    expect(hasilTerpisah.akurasiBarisLonggar).toBeGreaterThanOrEqual(ambang.terpisah.longgar);
    expect(hasilTerpisah.akurasiSuku).toBeGreaterThanOrEqual(ambang.terpisah.suku);

    for (const [nama, laporan, batas] of [
      ["tahan", hasilTahan, ambang.tahan],
      ["tahan 2", hasilTahan2, ambang.tahan2],
      ["tahan 3", hasilTahan3, ambang.tahan3],
      ["modern", hasilModern, ambang.modern],
    ] as const) {
      expect(laporan.akurasiBarisLonggar, `${nama} longgar`).toBeGreaterThanOrEqual(batas.longgar);
      expect(laporan.akurasiSuku, `${nama} suku`).toBeGreaterThanOrEqual(batas.suku);
    }
  });
});
