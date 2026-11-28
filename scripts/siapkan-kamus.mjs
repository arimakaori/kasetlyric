#!/usr/bin/env node
/**
 * Menyiapkan kamus UniDic untuk KasetLyric.
 *
 * 1. Unduh `lindera-unidic-7.0.0.zip` (44 MB) bila belum ada.
 * 2. Verifikasi SHA-256. Gagal = hentikan, jangan pakai berkas ragu.
 * 3. Simpan zip di `public/kamus/` supaya disajikan same-origin (tidak di-commit).
 * 4. Ekstrak ke `.kamus/unidic/` untuk dipakai skrip evaluasi di Node.
 *
 * Pemakaian:
 *   node scripts/siapkan-kamus.mjs
 *   node scripts/siapkan-kamus.mjs --paksa     # unduh ulang
 *   node scripts/siapkan-kamus.mjs --tanpa-ekstrak
 */

import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { inflateRawSync } from "node:zlib";

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const KAMUS = {
  nama: "unidic",
  versi: "7.0.0",
  berkasZip: "lindera-unidic-7.0.0.zip",
  url: "https://github.com/lindera/lindera/releases/download/v7.0.0/lindera-unidic-7.0.0.zip",
  sha256: "e87a6364c78a0531be59db291eb85f125a694cd687a4ca70a5faae6652099c6e",
  byte: 46_359_996,
};

const FOLDER_ZIP = "public/kamus";
const FOLDER_EKSTRAK = ".kamus/unidic";

const argumen = new Set(process.argv.slice(2));
const paksa = argumen.has("--paksa");
const tanpaEkstrak = argumen.has("--tanpa-ekstrak");

function log(pesan) {
  process.stdout.write(`${pesan}\n`);
}

async function adaBerkas(path) {
  try {
    const info = await stat(path);
    return info.isFile();
  } catch {
    return false;
  }
}

async function sha256(path) {
  const hash = createHash("sha256");
  hash.update(await readFile(path));
  return hash.digest("hex");
}

async function unduh(url, tujuan) {
  log(`Mengunduh kamus (44 MB) dari ${url}`);
  const respons = await fetch(url, { redirect: "follow" });

  if (!respons.ok || !respons.body) {
    throw new Error(`Unduhan gagal: HTTP ${respons.status}`);
  }

  const total = Number(respons.headers.get("content-length") ?? 0);
  let terunduh = 0;
  let terakhir = 0;

  // Penghitung harus berupa Transform: memasang listener "data" pada sumber
  // akan mengalirkan stream dan merebut potongan dari pipeline.
  const penghitung = new Transform({
    transform(potongan, _encoding, selesai) {
      terunduh += potongan.length;
      if (terunduh - terakhir > 5_000_000 || terunduh === total) {
        terakhir = terunduh;
        const persen = total > 0 ? Math.floor((terunduh / total) * 100) : 0;
        log(`  ${persen}% · ${(terunduh / 1_000_000).toFixed(1)} MB`);
      }
      selesai(null, potongan);
    },
  });

  await mkdir(dirname(tujuan), { recursive: true });
  const sementara = `${tujuan}.part`;
  await pipeline(Readable.fromWeb(respons.body), penghitung, createWriteStream(sementara));
  await rm(tujuan, { force: true });
  await rename(sementara, tujuan);
}

/** Baca central directory zip dan kembalikan daftar entri berkas. */
function bacaEntriZip(buffer) {
  const tampilan = new DataView(buffer);
  const byte = new Uint8Array(buffer);

  let eocd = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65_557); i -= 1) {
    if (tampilan.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }

  if (eocd < 0) throw new Error("Zip tidak sah: End of Central Directory tidak ditemukan.");

  const jumlah = tampilan.getUint16(eocd + 10, true);
  let posisi = tampilan.getUint32(eocd + 16, true);
  const entri = [];

  for (let i = 0; i < jumlah; i += 1) {
    if (tampilan.getUint32(posisi, true) !== 0x02014b50) {
      throw new Error("Zip tidak sah: entri Central Directory rusak.");
    }

    const metode = tampilan.getUint16(posisi + 10, true);
    const ukuranPadat = tampilan.getUint32(posisi + 20, true);
    const panjangNama = tampilan.getUint16(posisi + 28, true);
    const panjangExtra = tampilan.getUint16(posisi + 30, true);
    const panjangKomentar = tampilan.getUint16(posisi + 32, true);
    const offsetLokal = tampilan.getUint32(posisi + 42, true);
    const nama = new TextDecoder().decode(byte.subarray(posisi + 46, posisi + 46 + panjangNama));

    posisi += 46 + panjangNama + panjangExtra + panjangKomentar;

    if (nama.endsWith("/")) continue;

    const namaLokal = tampilan.getUint16(offsetLokal + 26, true);
    const extraLokal = tampilan.getUint16(offsetLokal + 28, true);
    const awalData = offsetLokal + 30 + namaLokal + extraLokal;
    const padat = byte.subarray(awalData, awalData + ukuranPadat);

    if (metode !== 0 && metode !== 8) {
      throw new Error(`Metode kompresi ${metode} tidak didukung untuk ${nama}.`);
    }

    entri.push({
      nama,
      isi: metode === 8 ? new Uint8Array(inflateRawSync(padat)) : new Uint8Array(padat),
    });
  }

  return entri;
}

async function ekstrak(zipPath, tujuan) {
  const berkas = await readFile(zipPath);
  const buffer = berkas.buffer.slice(berkas.byteOffset, berkas.byteOffset + berkas.byteLength);
  const entri = bacaEntriZip(buffer);

  // Buang folder pembungkus bersama (zip Lindera menaruh semua di `lindera-unidic/`).
  const bagian = entri.map(({ nama }) => nama.split("/"));
  const awalan =
    bagian.length > 0 && bagian.every((b) => b.length > 1 && b[0] === bagian[0][0]) ? 1 : 0;

  await rm(tujuan, { recursive: true, force: true });
  await mkdir(tujuan, { recursive: true });

  let jumlah = 0;
  for (const { nama, isi } of entri) {
    const bersih = nama
      .split("/")
      .slice(awalan)
      .filter((x) => x && x !== ".." && x !== ".");
    if (bersih.length === 0) continue;

    const path = join(tujuan, ...bersih);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, isi);
    jumlah += 1;
  }

  return jumlah;
}

async function main() {
  const zipPath = join(AKAR, FOLDER_ZIP, KAMUS.berkasZip);

  if (paksa) await rm(zipPath, { force: true });

  if (!(await adaBerkas(zipPath))) {
    await unduh(KAMUS.url, zipPath);
  }

  const hash = await sha256(zipPath);
  if (hash !== KAMUS.sha256) {
    await rm(zipPath, { force: true });
    throw new Error(
      `SHA-256 kamus tidak cocok.\n  diharapkan: ${KAMUS.sha256}\n  didapat:    ${hash}\nBerkas dihapus.`,
    );
  }

  const info = await stat(zipPath);
  log(
    `Kamus siap: ${FOLDER_ZIP}/${KAMUS.berkasZip} · ${(info.size / 1_000_000).toFixed(2)} MB · SHA-256 cocok`,
  );

  if (!tanpaEkstrak) {
    const folder = join(AKAR, FOLDER_EKSTRAK);
    const jumlah = await ekstrak(zipPath, folder);
    log(`Diekstrak ${jumlah} berkas ke ${FOLDER_EKSTRAK}/ untuk evaluasi.`);
  }
}

main().catch((galat) => {
  process.stderr.write(`\nGAGAL: ${galat.message}\n`);
  process.exitCode = 1;
});
