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
 * - `korea-tahan-3.jsonl` — set tahan ketiga, sumber domain publik baru (시조,
 *   《님의 침묵》, 민요) yang belum dilihat saat aturan ㅎ disetel. Sama seperti
 *   tahan 2: pengukuran bersih, bukan bahan penyetelan.
 * - `korea-modern.jsonl` — baris sintetis bergaya lirik modern (akhiran -해,
 *   partikel, kata serapan, campuran Latin). Baris `ragu: true` tidak dihitung
 *   dan masuk daftar periksa; sisanya diukur terpisah dari set sastra.
 * - `korea-tahan-4.jsonl` — set tahan keempat, ditulis setelah kebijakan
 *   Opsi A (-해) diputuskan supaya perubahan aturan itu punya pengukuran yang
 *   belum pernah dilihat. Isinya sintetis bergaya lirik dengan -해/-했어/-할래
 *   dan 체언 ㅎ; acuan tiap baris mengutip pasal. Bukan bahan penyetelan.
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
const BERKAS_TAHAN_3 = join(FOLDER, "korea-tahan-3.jsonl");
const BERKAS_TAHAN_4 = join(FOLDER, "korea-tahan-4.jsonl");
const BERKAS_MODERN = join(FOLDER, "korea-modern.jsonl");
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
  tahan3?: {
    baris: number;
    kata: number;
  };
  tahan4?: {
    baris: number;
    kata: number;
  };
  modern?: {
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
    `### ${nama} — ${laporan.totalBaris} baris dihitung`,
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
  tahan3: LaporanKorea,
  tahan4: LaporanKorea,
  modern: LaporanKorea,
  ambang: Ambang,
  ragu: Pasangan[],
): string {
  const daftarRagu =
    ragu.length === 0
      ? ["Tidak ada."]
      : [
          "| Baris Korea | Bacaan sementara | Sumber | Alasan |",
          "| --- | --- | --- | --- |",
          ...ragu.map(
            (r) =>
              `| ${aman(r.ko)} | ${aman(r.romaji)} | ${aman(r.sumber ?? "—")} | ${aman(r.catatan ?? "—")} |`,
          ),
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
    "Setiap angka di bawah disertai ukuran setnya. Tidak ada klaim akurasi penuh",
    "yang berlaku umum: set sastra disusun dari teks lama (ejaan diperbarui),",
    "jadi angkanya **belum** mewakili lirik modern. Set `korea-modern.jsonl`",
    "diukur terpisah justru untuk menunjukkan jarak itu.",
    "",
    "Yang tidak ditebak mesin dan karena itu lewat `data/overrides-korea.json`:",
    "ㄴ 첨가 (학여울, 꽃잎, 못잊어), kata majemuk ㄴ+ㄹ (신문로), ㄹㄹ pada 갈잎,",
    "dan ㅎ awal morfem yang tetap ditulis h (집현전). Nama diri tidak punya",
    "logika khusus. Kebijakan Opsi A untuk `-해/-했/-하` (aspirasi tanpa `h`",
    "pada 용언, 체언 tetap `h` lewat daftar kecil di mesin) ada di",
    "`docs/KEBIJAKAN-KOREA-HA.md`.",
    "",
    "## Ringkasan set sastra",
    "",
    `| Metrik | Terpisah (${terpisah.totalBaris}) | Tahan (${tahan.totalBaris}) | Tahan 2 (${tahan2.totalBaris}) | Tahan 3 (${tahan3.totalBaris}) | Tahan 4 (${tahan4.totalBaris}) | Pengembangan (${pengembangan.totalBaris}) |`,
    "| --- | --- | --- | --- | --- | --- | --- |",
    `| Akurasi baris (spasi) | ${terpisah.akurasiBaris.toFixed(1)}% | ${tahan.akurasiBaris.toFixed(1)}% | ${tahan2.akurasiBaris.toFixed(1)}% | ${tahan3.akurasiBaris.toFixed(1)}% | ${tahan4.akurasiBaris.toFixed(1)}% | ${pengembangan.akurasiBaris.toFixed(1)}% |`,
    `| Akurasi baris (longgar) | ${terpisah.akurasiBarisLonggar.toFixed(1)}% | ${tahan.akurasiBarisLonggar.toFixed(1)}% | ${tahan2.akurasiBarisLonggar.toFixed(1)}% | ${tahan3.akurasiBarisLonggar.toFixed(1)}% | ${tahan4.akurasiBarisLonggar.toFixed(1)}% | ${pengembangan.akurasiBarisLonggar.toFixed(1)}% |`,
    `| Akurasi kata | ${terpisah.akurasiKata.toFixed(1)}% | ${tahan.akurasiKata.toFixed(1)}% | ${tahan2.akurasiKata.toFixed(1)}% | ${tahan3.akurasiKata.toFixed(1)}% | ${tahan4.akurasiKata.toFixed(1)}% | ${pengembangan.akurasiKata.toFixed(1)}% |`,
    "",
    "## Gaya modern (terpisah)",
    "",
    `- Baris dihitung: ${modern.totalBaris} (baris ragu tidak dihitung)`,
    `- Akurasi baris (spasi): ${modern.akurasiBaris.toFixed(1)}% (${modern.barisCocok}/${modern.totalBaris})`,
    `- Akurasi baris (longgar): ${modern.akurasiBarisLonggar.toFixed(1)}% (${modern.barisCocokLonggar}/${modern.totalBaris})`,
    `- Akurasi kata: ${modern.akurasiKata.toFixed(1)}% (${modern.kataCocok}/${modern.totalKata})`,
    "",
    `Ambang CI: **${ambang.baris}%** baris · **${ambang.kata}%** kata pada set terpisah;`,
    `tahan 2 **${ambang.tahan2?.baris ?? ambang.baris}%**, tahan 3 **${ambang.tahan3?.baris ?? ambang.baris}%**,`,
    `tahan 4 **${ambang.tahan4?.baris ?? ambang.baris}%**,`,
    `gaya modern **${ambang.modern?.baris ?? ambang.baris}%** (per metrik yang sama).`,
    "Set tahan tidak dipakai menyetel aturan; kegagalannya dilaporkan apa adanya.",
    "",
    ...ringkasan("Set terpisah", terpisah),
    ...ringkasan("Set tahan", tahan),
    ...ringkasan("Set tahan 2", tahan2),
    ...ringkasan("Set tahan 3", tahan3),
    ...ringkasan("Set tahan 4", tahan4),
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
    "## Baris set tahan 3 yang belum cocok",
    "",
    ...tabelSalah(tahan3),
    "",
    "## Baris set tahan 4 yang belum cocok",
    "",
    ...tabelSalah(tahan4),
    "",
    "## Baris set pengembangan yang belum cocok",
    "",
    ...tabelSalah(pengembangan),
    "",
    "## Baris gaya modern yang belum cocok",
    "",
    ...tabelSalah(modern),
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
  let tahan3: Pasangan[];
  let tahan4: Pasangan[];
  let modern: Pasangan[];

  beforeAll(async () => {
    romanizer = buatRomanizerKorea(bacaPengecualian(dataPengecualian));
    pengembangan = await bacaJsonl(BERKAS_PENGEMBANGAN);
    terpisah = await bacaJsonl(BERKAS_TERPISAH);
    tahan = await bacaJsonl(BERKAS_TAHAN);
    tahan2 = await bacaJsonl(BERKAS_TAHAN_2);
    ragu = await bacaJsonl(BERKAS_RAGU);
    tahan3 = await bacaJsonl(BERKAS_TAHAN_3);
    tahan4 = await bacaJsonl(BERKAS_TAHAN_4);
    // Baris ragu di set modern dipisah: tidak dihitung, ikut daftar periksa.
    const modernMentah = await bacaJsonl(BERKAS_MODERN);
    modern = modernMentah.filter((r) => r.ragu !== true);
    ragu = [...ragu, ...modernMentah.filter((r) => r.ragu === true)];

    expect(ragu.every((r) => r.ragu === true)).toBe(true);
    for (const daftar of [pengembangan, terpisah, tahan, tahan2, tahan3, tahan4, modern]) {
      expect(daftar.every((r) => r.ragu !== true)).toBe(true);
    }
    // Set tahan 2, 3, dan 4 harus bisa ditelusuri ke sumbernya, dan tiap baris
    // tahan 4 mengutip pasal di `catatan`.
    for (const daftar of [tahan2, tahan3, tahan4]) {
      expect(daftar.every((r) => typeof r.sumber === "string" && r.sumber.length > 0)).toBe(true);
    }
    expect(tahan4.every((r) => typeof r.catatan === "string" && r.catatan.length > 0)).toBe(true);
    expect(tahan3.length).toBeGreaterThanOrEqual(40);
    expect(tahan4.length).toBeGreaterThanOrEqual(30);
    expect(modern.length).toBeGreaterThanOrEqual(40);
  });

  it("mencapai ambang akurasi pada set terpisah", async () => {
    const jalankan = (ko: string) => romanizer.romanisasi(ko, OPSI_KOREA_BAWAAN).teks;
    const hasilTerpisah = bandingkanKorea(terpisah, jalankan);
    const hasilPengembangan = bandingkanKorea(pengembangan, jalankan);
    const hasilTahan = bandingkanKorea(tahan, jalankan);
    const hasilTahan2 = bandingkanKorea(tahan2, jalankan);
    const hasilTahan3 = bandingkanKorea(tahan3, jalankan);
    const hasilTahan4 = bandingkanKorea(tahan4, jalankan);
    const hasilModern = bandingkanKorea(modern, jalankan);
    const ambang = await bacaAmbang(hasilTerpisah);

    await writeFile(
      BERKAS_LAPORAN,
      tulisLaporan(
        hasilPengembangan,
        hasilTerpisah,
        hasilTahan,
        hasilTahan2,
        hasilTahan3,
        hasilTahan4,
        hasilModern,
        ambang,
        ragu,
      ),
      "utf8",
    );

    process.stdout.write(
      `\nKorea terpisah  · ${hasilTerpisah.barisCocok}/${hasilTerpisah.totalBaris} · baris ${hasilTerpisah.akurasiBaris.toFixed(1)}% · longgar ${hasilTerpisah.akurasiBarisLonggar.toFixed(1)}% · kata ${hasilTerpisah.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan     · ${hasilTahan.barisCocok}/${hasilTahan.totalBaris} · baris ${hasilTahan.akurasiBaris.toFixed(1)}% · kata ${hasilTahan.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan 2   · ${hasilTahan2.barisCocok}/${hasilTahan2.totalBaris} · baris ${hasilTahan2.akurasiBaris.toFixed(1)}% · kata ${hasilTahan2.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan 3   · ${hasilTahan3.barisCocok}/${hasilTahan3.totalBaris} · baris ${hasilTahan3.akurasiBaris.toFixed(1)}% · kata ${hasilTahan3.akurasiKata.toFixed(1)}%\n` +
        `Korea tahan 4   · ${hasilTahan4.barisCocok}/${hasilTahan4.totalBaris} · baris ${hasilTahan4.akurasiBaris.toFixed(1)}% · kata ${hasilTahan4.akurasiKata.toFixed(1)}%\n` +
        `Korea modern    · ${hasilModern.barisCocok}/${hasilModern.totalBaris} · baris ${hasilModern.akurasiBaris.toFixed(1)}% · kata ${hasilModern.akurasiKata.toFixed(1)}%\n` +
        `Korea pengembangan · ${hasilPengembangan.barisCocok}/${hasilPengembangan.totalBaris} · baris ${hasilPengembangan.akurasiBaris.toFixed(1)}% · kata ${hasilPengembangan.akurasiKata.toFixed(1)}%\n`,
    );

    for (const s of [
      ...hasilTerpisah.salah,
      ...hasilTahan.salah,
      ...hasilTahan2.salah,
      ...hasilTahan3.salah,
      ...hasilTahan4.salah,
    ]) {
      process.stdout.write(`  ✗ ${s.ko}\n    acuan: ${s.acuan}\n    hasil: ${s.hasil}\n`);
    }

    expect(hasilTerpisah.akurasiBaris).toBeGreaterThanOrEqual(ambang.baris);
    expect(hasilTerpisah.akurasiKata).toBeGreaterThanOrEqual(ambang.kata);

    // Set tahan 2 dan 3 ikut dijaga, tetapi angkanya tidak dipakai menyetel aturan.
    const ambangTahan2 = ambang.tahan2 ?? { baris: ambang.baris, kata: ambang.kata };
    expect(hasilTahan2.akurasiBaris).toBeGreaterThanOrEqual(ambangTahan2.baris);
    expect(hasilTahan2.akurasiKata).toBeGreaterThanOrEqual(ambangTahan2.kata);

    const ambangTahan3 = ambang.tahan3 ?? { baris: ambang.baris, kata: ambang.kata };
    expect(hasilTahan3.akurasiBaris).toBeGreaterThanOrEqual(ambangTahan3.baris);
    expect(hasilTahan3.akurasiKata).toBeGreaterThanOrEqual(ambangTahan3.kata);

    // Set tahan 4: pengukuran bersih untuk kebijakan Opsi A (-해).
    const ambangTahan4 = ambang.tahan4 ?? { baris: ambang.baris, kata: ambang.kata };
    expect(hasilTahan4.akurasiBaris).toBeGreaterThanOrEqual(ambangTahan4.baris);
    expect(hasilTahan4.akurasiKata).toBeGreaterThanOrEqual(ambangTahan4.kata);

    const ambangModern = ambang.modern ?? { baris: ambang.baris, kata: ambang.kata };
    expect(hasilModern.akurasiBaris).toBeGreaterThanOrEqual(ambangModern.baris);
    expect(hasilModern.akurasiKata).toBeGreaterThanOrEqual(ambangModern.kata);
  });
});
