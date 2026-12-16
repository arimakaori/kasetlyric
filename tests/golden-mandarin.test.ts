/**
 * Evaluasi golden set Mandarin (Hanyu Pinyin).
 *
 * Peran berkas sama seperti Jepang dan Korea:
 *
 * - `mandarin-pengembangan.jsonl` — dipakai menyetel aturan; angkanya optimistis.
 * - `mandarin-terpisah.jsonl` — ditulis dari aturan sebelum mesin ada; ikut ambang.
 * - `mandarin-tahan.jsonl` — ditulis dan di-commit sebelum kode mesin; pengukuran bersih.
 * - `mandarin-tahan-2.jsonl` — sumber baru yang tidak dipakai menyetel; pengukuran bersih.
 * - `mandarin-modern.jsonl` — baris sintetis bergaya lirik, diukur terpisah.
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
  modern: join(FOLDER, "mandarin-modern.jsonl"),
  ragu: join(FOLDER, "mandarin-perlu-diperiksa.jsonl"),
};

interface Pasangan {
  zh: string;
  pinyin: string;
  ragu?: boolean;
  sumber?: string;
  catatan?: string;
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

function tulisLaporan(
  pengembangan: LaporanMandarin,
  terpisah: LaporanMandarin,
  tahan: LaporanMandarin,
  tahan2: LaporanMandarin,
  tahan3: LaporanMandarin,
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
    "## Ringkasan",
    "",
    `| Metrik | Terpisah (${terpisah.totalBaris}) | Tahan (${tahan.totalBaris}) | Tahan 2 (${tahan2.totalBaris}) | Tahan 3 (${tahan3.totalBaris}) | Modern (${modern.totalBaris}) | Pengembangan (${pengembangan.totalBaris}) |`,
    "| --- | --- | --- | --- | --- | --- | --- |",
    baris(
      "Baris (spasi)",
      terpisah.akurasiBaris,
      tahan.akurasiBaris,
      tahan2.akurasiBaris,
      tahan3.akurasiBaris,
      modern.akurasiBaris,
      pengembangan.akurasiBaris,
    ),
    baris(
      "Baris (longgar)",
      terpisah.akurasiBarisLonggar,
      tahan.akurasiBarisLonggar,
      tahan2.akurasiBarisLonggar,
      tahan3.akurasiBarisLonggar,
      modern.akurasiBarisLonggar,
      pengembangan.akurasiBarisLonggar,
    ),
    baris(
      "Suku kata",
      terpisah.akurasiSuku,
      tahan.akurasiSuku,
      tahan2.akurasiSuku,
      tahan3.akurasiSuku,
      modern.akurasiSuku,
      pengembangan.akurasiSuku,
    ),
    baris(
      "Kata",
      terpisah.akurasiKata,
      tahan.akurasiKata,
      tahan2.akurasiKata,
      tahan3.akurasiKata,
      modern.akurasiKata,
      pengembangan.akurasiKata,
    ),
    baris(
      "Persis mentah",
      terpisah.akurasiBarisKetat,
      tahan.akurasiBarisKetat,
      tahan2.akurasiBarisKetat,
      tahan3.akurasiBarisKetat,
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
    "Set tahan tidak dipakai menyetel aturan; kegagalannya dilaporkan apa adanya.",
    "Set tahan 3 ditulis dan di-commit **sebelum** perbaikan aturan Tahap 2 (`ade9bd0`),",
    "jadi angkanya pengukuran bersih, bukan hasil penyetelan.",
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
  let modern: Pasangan[];
  let ragu: Pasangan[];

  beforeAll(async () => {
    data = muatDataMandarin(JSON.parse(await readFile(BERKAS_DATA, "utf8")));
    pengembangan = await bacaJsonl(BERKAS.pengembangan);
    terpisah = await bacaJsonl(BERKAS.terpisah);
    tahan = await bacaJsonl(BERKAS.tahan);
    tahan2 = await bacaJsonl(BERKAS.tahan2);
    tahan3 = await bacaJsonl(BERKAS.tahan3);
    ragu = await bacaJsonl(BERKAS.ragu);

    const modernMentah = await bacaJsonl(BERKAS.modern);
    modern = modernMentah.filter((r) => r.ragu !== true);
    ragu = [...ragu, ...modernMentah.filter((r) => r.ragu === true)];

    expect(ragu.every((r) => r.ragu === true)).toBe(true);
    for (const daftar of [pengembangan, terpisah, tahan, tahan2, tahan3, modern]) {
      expect(daftar.every((r) => r.ragu !== true)).toBe(true);
    }
    // Set tahan, tahan 2, dan tahan 3 harus bisa ditelusuri ke sumbernya.
    for (const daftar of [tahan, tahan2, tahan3]) {
      expect(daftar.every((r) => typeof r.sumber === "string" && r.sumber.length > 0)).toBe(true);
    }
    expect(terpisah.length).toBeGreaterThanOrEqual(20);
    expect(tahan.length).toBeGreaterThanOrEqual(20);
    expect(tahan2.length).toBeGreaterThanOrEqual(20);
    expect(tahan3.length).toBeGreaterThanOrEqual(40);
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
    const hasilModern = bandingkanMandarin(modern, jalankan, opsi);
    const ambang = JSON.parse(
      await readFile(join(FOLDER, "mandarin-ambang.json"), "utf8"),
    ) as Ambang;

    await writeFile(
      BERKAS_LAPORAN,
      tulisLaporan(
        hasilPengembangan,
        hasilTerpisah,
        hasilTahan,
        hasilTahan2,
        hasilTahan3,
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
        satu("modern", hasilModern) +
        satu("pengembangan", hasilPengembangan),
    );

    for (const s of [
      ...hasilTerpisah.salah,
      ...hasilTahan.salah,
      ...hasilTahan2.salah,
      ...hasilTahan3.salah,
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
