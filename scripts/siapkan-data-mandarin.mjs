#!/usr/bin/env node
/**
 * Bangun data romanisasi Mandarin (Jalur B: Unihan kMandarin + CC-CEDICT).
 *
 * Skrip ini SENGAJA tidak dijalankan oleh `npm run build` maupun
 * `.github/workflows/pages.yml`. Keluarannya sudah di-commit di
 * `public/data-mandarin/pinyin.json`, jadi build produksi tidak bergantung pada
 * jaringan dan tidak gagal ketika CC-CEDICT naik versi. Jalankan manual:
 *
 *   node scripts/siapkan-data-mandarin.mjs            # bangun ulang dari cache
 *   node scripts/siapkan-data-mandarin.mjs --unduh    # paksa unduh ulang
 *   node scripts/siapkan-data-mandarin.mjs --periksa  # cek provenans keluaran
 *   node scripts/siapkan-data-mandarin.mjs --variasi=tanpa-penyaring
 *
 * Bila CC-CEDICT berubah, SHA-256 tidak cocok dan skrip berhenti. Itu disengaja:
 * data baru berarti bacaan bisa berubah, jadi golden set harus diperiksa ulang
 * sebelum hash diperbarui.
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, inflateRawSync } from "node:zlib";

const AKAR = process.cwd();
const CACHE = join(AKAR, ".data-mandarin-cache");
const KELUARAN = join(AKAR, "public", "data-mandarin", "pinyin.json");

/** Sumber yang di-pin. Ubah hanya setelah golden set diperiksa ulang. */
const SUMBER = {
  unihan: {
    url: "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip",
    berkas: "Unihan.zip",
    sha256: "4C93EA9C1F636451729A840978F1667A53886AF37BA854FDCCE109721C63D43E",
    versi: "Unicode 18.0.0 (2026-07-31)",
  },
  cedict: {
    url: "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz",
    berkas: "cedict.txt.gz",
    sha256: "820C3572AF885355920C52600A320750A3D5CD90C4C4E786EC8EB5C38AD8FE6F",
    tanggal: "2026-12-15T05:09:30Z",
  },
};

const NADA_DARI_HURUF = (() => {
  const dasar = {
    a: "āáǎà",
    o: "ōóǒò",
    e: "ēéěè",
    i: "īíǐì",
    u: "ūúǔù",
    ü: "ǖǘǚǜ",
  };
  const peta = new Map();
  for (const [huruf, daftar] of Object.entries(dasar)) {
    [...daftar].forEach((tanda, indeks) => peta.set(tanda, [huruf, indeks + 1]));
  }
  return peta;
})();

const args = new Set(process.argv.slice(2));
const paksaUnduh = args.has("--unduh");
const periksaSaja = args.has("--periksa");
const variasi = [...args].find((a) => a.startsWith("--variasi="))?.split("=")[1] ?? "";

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex").toUpperCase();

async function ambilBerkas(nama, info) {
  mkdirSync(CACHE, { recursive: true });
  const tujuan = join(CACHE, info.berkas);
  if (!paksaUnduh && existsSync(tujuan)) {
    const isi = readFileSync(tujuan);
    if (sha256(isi) === info.sha256) return isi;
    process.stdout.write(`${nama}: cache tidak cocok dengan hash ter-pin, unduh ulang.\n`);
  }

  process.stdout.write(`${nama}: mengunduh ${info.url}\n`);
  const balasan = await fetch(info.url);
  if (!balasan.ok) throw new Error(`${nama}: unduhan gagal (HTTP ${balasan.status})`);
  const isi = Buffer.from(await balasan.arrayBuffer());
  const hash = sha256(isi);
  if (hash !== info.sha256) {
    throw new Error(
      `${nama}: SHA-256 tidak cocok.\n  ter-pin : ${info.sha256}\n  unduhan: ${hash}\n` +
        "Sumber berubah. Periksa dulu apakah golden set Mandarin masih benar, lalu perbarui " +
        "hash di skrip ini dan catat tanggal baru di docs/SUMBER-GOLDEN-MANDARIN.md.",
    );
  }
  writeFileSync(tujuan, isi);
  return isi;
}

/** Nada untuk nasal silabis Unihan (ň, ǹ, ḿ, ń) yang tidak ada di tabel biasa. */
const NASAL_BERTANDA = new Map([
  ["ń", ["n", 2]],
  ["ň", ["n", 3]],
  ["ǹ", ["n", 4]],
  ["ḿ", ["m", 2]],
]);

/** "cháng" -> "chang2"; "de" -> "de5"; "lu:4" -> "lü4". */
function keNomor(suku) {
  const bersih = suku.trim().toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü");
  let nada = 0;
  let dasar = "";
  for (const huruf of bersih) {
    const tanda = NADA_DARI_HURUF.get(huruf);
    if (tanda) {
      dasar += tanda[0];
      nada = tanda[1];
      continue;
    }
    const nasal = NASAL_BERTANDA.get(huruf);
    if (nasal) {
      dasar += nasal[0];
      nada = nasal[1];
      continue;
    }
    dasar += huruf;
  }
  if (nada === 0) nada = 5;
  return `${dasar}${nada}`;
}

/**
 * CEDICT sudah memakai nada bernomor (`yin2`, `lu:4`, `de5`), bukan tanda nada.
 * Jangan lewat `keNomor`, karena itu akan menempelkan angka kedua.
 */
function keNomorCedict(suku) {
  const bersih = suku
    .trim()
    .toLowerCase()
    .replace(/u:/g, "ü")
    .replace(/v/g, "ü")
    .replace(/[^a-zü1-5]/g, "");
  if (bersih.length === 0) return "";
  return /[1-5]$/.test(bersih) ? bersih : `${bersih}5`;
}

/** Suku kata sah: huruf (termasuk ü) + satu angka nada. */
const SUKU_SAH = /^[a-zü]+[1-5]$/;

/** Baris CEDICT: `Trad Simp [pinyin] /gloss/`. */
function bacaCedict(buffer) {
  const teks = gunzipSync(buffer).toString("utf8");
  const baris = [];
  for (const isi of teks.split(/\r?\n/)) {
    if (!isi || isi.startsWith("#")) continue;
    const cocok = isi.match(/^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+\/(.*)\/$/);
    if (!cocok) continue;
    const [, trad, simp, pinyin, glosa] = cocok;
    baris.push({
      trad,
      simp,
      suku: pinyin
        .trim()
        .split(/\s+/)
        .map(keNomorCedict)
        .filter((s) => SUKU_SAH.test(s)),
      // CEDICT menandai nama diri dengan huruf kapital (Yi3, Bei3jing1).
      namaDiri: /[A-Z]/.test(pinyin),
      glosa,
    });
  }
  return baris;
}

/** Unihan: kMandarin dari `Unihan_Readings.txt`, varian dari `Unihan_Variants.txt`. */
function bacaUnihan(buffer) {
  const zip = bacaZip(buffer);

  const bacaan = zip.get("Unihan_Readings.txt");
  if (!bacaan) throw new Error("Unihan.zip tidak memuat Unihan_Readings.txt");
  const peta = new Map();
  for (const baris of bacaan.toString("utf8").split(/\r?\n/)) {
    if (!baris.startsWith("U+")) continue;
    const cocok = baris.match(/^U\+([0-9A-F]+)\tkMandarin\t(.*)$/);
    if (!cocok) continue;
    const aksara = String.fromCodePoint(parseInt(cocok[1], 16));
    peta.set(aksara, cocok[2].trim().split(/\s+/).map(keNomor));
  }

  // Peta tradisional -> sederhana diambil dari Unihan, bukan dari pasangan CEDICT:
  // CEDICT memuat padanan varian langka (么 -> 幺) yang merusak kata umum.
  // Dua arah dipakai: kSimplifiedVariant langsung, dan kebalikan dari
  // kTraditionalVariant untuk aksara seperti 裡 dan 乾 yang hanya tercatat
  // sebagai bentuk tradisional dari pasangan sederhananya.
  const varian = zip.get("Unihan_Variants.txt");
  const sederhana = new Map();
  const pasang = (dari, ke) => {
    if (dari !== ke && !sederhana.has(dari)) sederhana.set(dari, ke);
  };
  if (varian) {
    for (const baris of varian.toString("utf8").split(/\r?\n/)) {
      if (!baris.startsWith("U+")) continue;
      const cocok = baris.match(/^U\+([0-9A-F]+)\t(kSimplifiedVariant|kTraditionalVariant)\t(.*)$/);
      if (!cocok) continue;
      const diri = String.fromCodePoint(parseInt(cocok[1], 16));
      const bidang = cocok[2];
      for (const m of cocok[3].matchAll(/U\+([0-9A-F]+)/g)) {
        const lawan = String.fromCodePoint(parseInt(m[1], 16));
        if (bidang === "kSimplifiedVariant") pasang(diri, lawan);
        else pasang(lawan, diri);
      }
    }
  }

  return { bacaan: peta, sederhana };
}

/** Pembaca ZIP minimal (deflate/store) supaya tidak menambah dependensi. */
function bacaZip(buffer) {
  const hasil = new Map();
  let posisi = buffer.length - 22;
  while (posisi >= 0 && buffer.readUInt32LE(posisi) !== 0x06054b50) posisi -= 1;
  if (posisi < 0) throw new Error("ZIP: end of central directory tidak ditemukan");
  const jumlah = buffer.readUInt16LE(posisi + 10);
  let pusat = buffer.readUInt32LE(posisi + 16);
  for (let i = 0; i < jumlah; i += 1) {
    if (buffer.readUInt32LE(pusat) !== 0x02014b50) throw new Error("ZIP: central directory rusak");
    const metode = buffer.readUInt16LE(pusat + 10);
    const ukuranPadat = buffer.readUInt32LE(pusat + 20);
    const panjangNama = buffer.readUInt16LE(pusat + 28);
    const panjangEkstra = buffer.readUInt16LE(pusat + 30);
    const panjangKomentar = buffer.readUInt16LE(pusat + 32);
    const offsetLokal = buffer.readUInt32LE(pusat + 42);
    const nama = buffer.toString("utf8", pusat + 46, pusat + 46 + panjangNama);
    const awalData =
      offsetLokal +
      30 +
      buffer.readUInt16LE(offsetLokal + 26) +
      buffer.readUInt16LE(offsetLokal + 28);
    const padat = buffer.subarray(awalData, awalData + ukuranPadat);
    hasil.set(nama, metode === 0 ? padat : inflateRawSync(padat));
    pusat += 46 + panjangNama + panjangEkstra + panjangKomentar;
  }
  return hasil;
}

/**
 * Lapis penyaring duplikat (keputusan pengguna, Tahap 0 pertanyaan 4):
 * (a) buang glosa "variant of / old variant of / surname / abbr. / used in"
 *     dan pinyin berhuruf kapital (nama diri) selama masih ada alternatif.
 * (b) daftar frekuensi kata berlisensi jelas: TIDAK dipakai, tidak ada daftar
 *     yang lisensinya terverifikasi kompatibel.
 * (c) sisanya: baris pertama di berkas, ditambah daftar pengecualian.
 */
const GLOSA_DIBUANG = [
  "variant of",
  "old variant of",
  "surname ",
  "abbr. for",
  "used in ",
  "see ",
  "archaic variant of",
  "ancient variant of",
];

function layak(entri) {
  const glosa = entri.glosa.toLowerCase();
  return {
    glosaVarian: GLOSA_DIBUANG.some((g) => glosa.startsWith(g)),
    namaDiri: entri.namaDiri,
  };
}

/**
 * CEDICT menandai interjeksi slang seperti 我去 ("what the ...!") sebagai satu
 * kata. Di lirik rangkaian seperti itu adalah pronomina + verba yang harus
 * dibaca terpisah (我去过北京 → wǒ qùguo běijīng), jadi entri slang yang dimulai
 * pronomina tidak masuk kamus frasa. Entri slang lain dibiarkan.
 */
const PRONOMINA_CEDICT = new Set([..."我你您他她它们咱"]);
const interjeksiPronomina = (entri) =>
  [...entri.simp].length >= 2 &&
  PRONOMINA_CEDICT.has([...entri.simp][0]) &&
  /^\((?:internet )?slang\)/i.test(entri.glosa);

/**
 * Nama diri yang berakhir partikel gramatikal bukan kata untuk lirik: 美的
 * [Mei3 di2] (merek Midea) membuat 最美的邂逅 dibaca měidí, padahal 的 di sana
 * partikel de5. Hanya enam entri seperti ini di CC-CEDICT.
 */
const PARTIKEL_AKHIR = /[的了着著吗嗎吧呢啊]$/;
const namaDiriBerpartikel = (entri) =>
  entri.namaDiri && [...entri.simp].length >= 2 && PARTIKEL_AKHIR.test(entri.simp);

function pilihEntri(daftar, pakaiPenyaring) {
  if (daftar.length === 1) return daftar[0];

  let kandidat = daftar;
  if (pakaiPenyaring) {
    const tanpaVarian = kandidat.filter((e) => !layak(e).glosaVarian);
    if (tanpaVarian.length > 0) kandidat = tanpaVarian;
    const tanpaNama = kandidat.filter((e) => !layak(e).namaDiri);
    if (tanpaNama.length > 0) kandidat = tanpaNama;
  }

  return kandidat[0];
}

function susun(entriCedict, unihanBacaan, unihanSederhana, pakaiPenyaring) {
  const perSimp = new Map();
  const perTrad = new Map();
  for (const entri of entriCedict) {
    if (interjeksiPronomina(entri)) continue;
    if (namaDiriBerpartikel(entri)) continue;
    if (!perSimp.has(entri.simp)) perSimp.set(entri.simp, []);
    perSimp.get(entri.simp).push(entri);
    if (!perTrad.has(entri.trad)) perTrad.set(entri.trad, []);
    perTrad.get(entri.trad).push(entri);
  }

  const kata = new Map();
  const buangKata = [];
  for (const [kunci, daftar] of perSimp) {
    const suku = pilihEntri(daftar, pakaiPenyaring).suku;
    const sah = suku.length === [...kunci].length && suku.every((s) => SUKU_SAH.test(s));
    if (!sah) {
      buangKata.push(kunci);
      continue;
    }
    kata.set(kunci, suku);
  }

  /**
   * Bacaan yang sengaja ditimpa. CEDICT memilih entri pertama menurut urutan
   * berkas, dan urutan itu bukan urutan pemakaian. Hanya entri yang alasannya
   * bisa ditunjukkan dari dua kamus independen boleh masuk sini.
   */
  const KHUSUS = new Map([
    // 多少: CEDICT memuat [duo1 shao3] "amount" lebih dulu. Bentuk tanya, yang
    // mayoritas dipakai di lirik, netral menurut CEDICT [duo1 shao5] dan
    // Wiktionary ("duōshao, duōshǎo", label daratan = duōshao).
    ["多少", "duo1 shao5"],
    // 或多或少: entri CEDICT salah urutan suku (huo4 duo1 huo4 shao3).
    // Idiomnya 或多或少 duō shǎo huò shǎo.
    ["或多或少", "duo1 shao3 huo4 shao3"],
    // 结果: CC-CEDICT memuat 結果 [jie1 guo3] "berbuah" lebih dulu. Bentuk
    // "hasil / akhirnya" (jiéguǒ) adalah bacaan utama di kamus standar dan yang
    // lazim di lirik.
    ["结果", "jie2 guo3"],
  ]);
  for (const [kunci, pinyin] of KHUSUS) {
    if (!kata.has(kunci)) continue;
    const suku = pinyin
      .split(" ")
      .map(keNomorCedict)
      .filter((s) => SUKU_SAH.test(s));
    if (suku.length === [...kunci].length) kata.set(kunci, suku);
  }

  /**
   * Aksara yang punya verba sebagai aksara tunggal menurut glosa CEDICT
   * ("to sing", "to count"). Dipakai mesin untuk memutuskan apakah 过 sesudah
   * aksara itu partikel aspek (netral) atau verba penuh.
   */
  const verba = new Set();
  for (const entri of entriCedict) {
    if ([...entri.simp].length !== 1) continue;
    if (!/^to\b/.test(entri.glosa)) continue;
    const sifat = layak(entri);
    if (sifat.glosaVarian || sifat.namaDiri) continue;
    verba.add(entri.simp);
  }

  // Peta karakter tradisional -> sederhana berasal dari Unihan kSimplifiedVariant.
  const petaKarakter = new Map();
  for (const [dari, ke] of unihanSederhana) {
    if ([...dari].length === 1 && [...ke].length === 1) petaKarakter.set(dari, ke);
  }

  // Pengecualian kata/aksara tradisional yang bacaannya berbeda dari bentuk
  // sederhana hasil konversi. Ini yang menjaga 髮 fà, 乾 gān, 著 zhe/zhù.
  const kecuali = new Map();
  for (const [trad, daftar] of perTrad) {
    const sendiri = pilihEntri(daftar, pakaiPenyaring).suku;
    if (sendiri.length !== [...trad].length || !sendiri.every((s) => SUKU_SAH.test(s))) continue;
    const konversi = [...trad].map((c) => petaKarakter.get(c) ?? c).join("");
    // Bila tidak ada aksara yang berubah, ini bukan perbedaan tradisional:
    // CEDICT juga memuat entri nama diri yang memakai aksara sederhana sebagai
    // bentuk "tradisional" (万 [Mo4] untuk marga), dan entri seperti itu akan
    // menimpa bacaan kata biasa. Hanya beda akibat penyederhanaan yang dicatat.
    if (trad === konversi) continue;
    const bacaanKonversi = kata.get(konversi);
    if (!bacaanKonversi || bacaanKonversi.join(" ") !== sendiri.join(" ")) {
      kecuali.set(trad, sendiri);
    }
  }

  // Suku kata yang dipakai kamus + Unihan, diurutkan supaya keluaran stabil.
  const sukuSet = new Set();
  for (const daftar of kata.values()) for (const s of daftar) sukuSet.add(s);
  for (const daftar of unihanBacaan.values()) for (const s of daftar) sukuSet.add(s);
  for (const daftar of kecuali.values()) for (const s of daftar) sukuSet.add(s);
  const suku = [...sukuSet].sort();
  const indeks = new Map(suku.map((s, i) => [s, i]));
  const nomor = (daftar) => daftar.map((s) => indeks.get(s)).join(" ");

  const kunciUrut = [...kata.keys()].sort();
  const aksaraUrut = [...unihanBacaan.keys()].sort();

  return {
    suku,
    kata: kunciUrut.map((k) => `${k}\t${nomor(kata.get(k))}`).join("\n"),
    aksara: aksaraUrut.map((k) => `${k}\t${nomor(unihanBacaan.get(k))}`).join("\n"),
    peta: [...petaKarakter.keys()]
      .sort()
      .map((k) => `${k}${petaKarakter.get(k)}`)
      .join("\n"),
    kecuali: [...kecuali.keys()]
      .sort()
      .map((k) => `${k}\t${nomor(kecuali.get(k))}`)
      .join("\n"),
    verba: [...verba].sort().join(""),
    statistik: {
      entriCedict: entriCedict.length,
      kata: kata.size,
      kataDibuang: buangKata.length,
      petaKarakter: petaKarakter.size,
      kecuali: kecuali.size,
      aksara: unihanBacaan.size,
      suku: suku.length,
      verba: verba.size,
    },
  };
}

async function main() {
  if (periksaSaja) {
    if (!existsSync(KELUARAN)) throw new Error(`Belum ada ${KELUARAN}`);
    const data = JSON.parse(readFileSync(KELUARAN, "utf8"));
    process.stdout.write(
      `Data Mandarin ter-commit: ${(statSync(KELUARAN).size / 1e6).toFixed(3)} MB\n` +
        `  Unihan : ${data.sumber.unihan} · ${data.sumber.unihanSha256}\n` +
        `  CEDICT : ${data.sumber.cedict} · ${data.sumber.cedictSha256}\n` +
        `  kata ${data.statistik.kata} · peta ${data.statistik.petaKarakter} · ` +
        `kecuali ${data.statistik.kecuali} · aksara ${data.statistik.aksara} · suku ${data.statistik.suku}\n`,
    );
    return;
  }

  const unihanZip = await ambilBerkas("Unihan", SUMBER.unihan);
  const cedictGz = await ambilBerkas("CC-CEDICT", SUMBER.cedict);

  const unihan = bacaUnihan(unihanZip);
  const entri = bacaCedict(cedictGz);
  const pakaiPenyaring = variasi !== "tanpa-penyaring";
  const isi = susun(entri, unihan.bacaan, unihan.sederhana, pakaiPenyaring);

  const keluaran = {
    versi: 1,
    sumber: {
      unihan: SUMBER.unihan.versi,
      unihanSha256: SUMBER.unihan.sha256,
      cedict: SUMBER.cedict.tanggal,
      cedictSha256: SUMBER.cedict.sha256,
      cedictUrl: SUMBER.cedict.url,
      lisensiData: "CC BY-SA 4.0 (CC-CEDICT) + Unicode Terms of Use (Unihan)",
      skrip: "scripts/siapkan-data-mandarin.mjs",
      penyaringDuplikat: pakaiPenyaring ? "lapis-a" : "tanpa",
    },
    suku: isi.suku,
    kata: isi.kata,
    aksara: isi.aksara,
    peta: isi.peta,
    kecuali: isi.kecuali,
    verba: isi.verba,
    statistik: isi.statistik,
  };

  const target = variasi
    ? join(AKAR, "public", "data-mandarin", `pinyin-${variasi}.json`)
    : KELUARAN;
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(keluaran)}\n`, "utf8");

  const ukuran = statSync(target).size;
  process.stdout.write(
    `Ditulis ${target} (${(ukuran / 1e6).toFixed(3)} MB)\n` +
      `kata ${isi.statistik.kata} · peta ${isi.statistik.petaKarakter} · ` +
      `kecuali ${isi.statistik.kecuali} · aksara ${isi.statistik.aksara} · ` +
      `suku ${isi.statistik.suku} · entri CEDICT ${isi.statistik.entriCedict}\n`,
  );
}

await main();
