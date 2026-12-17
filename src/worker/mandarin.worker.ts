/**
 * Worker romanisasi Mandarin.
 *
 * Semua pekerjaan berat ada di sini: unduh 3,3 MB, simpan di Cache Storage,
 * `JSON.parse`, pembangunan indeks kata/aksara, lalu romanisasi. Parse JSON
 * sendiri cuma 9 ms, tetapi pembangunan indeks 169 ms di desktop; di ponsel
 * dengan CPU lambat itu cukup untuk membekukan tab, jadi UI tidak pernah
 * menyentuhnya.
 *
 * Data diambil hanya ketika UI mengirim `muat`, dan UI hanya mengirim itu
 * setelah pengguna menekan Romanisasi lalu menyetujui dialog ukuran.
 */

import type { UkurDataMandarin } from "../lib/mandarin/pesan";
import type {
  KodeGalatMandarin,
  PesanDariWorkerMandarin,
  PesanKeWorkerMandarin,
} from "../lib/mandarin/pesan";
import {
  NAMA_CACHE_MANDARIN,
  UKURAN_DATA_MANDARIN,
  URL_DATA_MANDARIN,
} from "../lib/mandarin/konstanta";
import type { OpsiMandarin } from "../lib/opsiMandarin";
import { buatRomanizerMandarin, muatDataMandarin } from "../lib/romaji/mandarin";
import type { RomanizerMandarin } from "../lib/romaji";

let romanizer: RomanizerMandarin | null = null;
let memuat: Promise<RomanizerMandarin> | null = null;

function kirim(pesan: PesanDariWorkerMandarin): void {
  self.postMessage(pesan);
}

function teksGalat(galat: unknown): string {
  return galat instanceof Error ? galat.message : String(galat);
}

/** Cache Storage tidak tersedia di sebagian mode privat dan konteks non-aman. */
function adaCache(): boolean {
  return typeof caches !== "undefined";
}

async function bacaCache(): Promise<string | null> {
  if (!adaCache()) return null;
  const cache = await caches.open(NAMA_CACHE_MANDARIN);
  const balasan = await cache.match(URL_DATA_MANDARIN);
  return balasan ? balasan.text() : null;
}

async function simpanCache(buffer: ArrayBuffer): Promise<void> {
  if (!adaCache()) throw new Error("Cache Storage tidak tersedia.");
  const cache = await caches.open(NAMA_CACHE_MANDARIN);
  await cache.put(
    new Request(URL_DATA_MANDARIN),
    new Response(buffer, { headers: { "content-type": "application/json" } }),
  );
}

/**
 * Unduh sambil melaporkan kemajuan.
 *
 * `terunduh` menghitung byte yang sudah dibaca dari aliran, yaitu ukuran JSON
 * setelah gzip dilepas. Karena itu pembaginya `UKURAN_DATA_MANDARIN` (mentah),
 * bukan `content-length` yang berisi ukuran terkompresi. Angka mentah dan
 * terkompresi sama-sama disebut di dialog, jadi pengguna tidak tertipu.
 */
async function unduh(): Promise<ArrayBuffer> {
  const balasan = await fetch(URL_DATA_MANDARIN);
  if (!balasan.ok) throw new Error(`HTTP ${balasan.status}`);

  const aliran = balasan.body;
  if (!aliran) return balasan.arrayBuffer();

  const pembaca = aliran.getReader();
  const potongan: Uint8Array[] = [];
  let terunduh = 0;

  kirim({ jenis: "fase", fase: "mengunduh", terunduh: 0, total: UKURAN_DATA_MANDARIN });

  for (;;) {
    const { done, value } = await pembaca.read();
    if (done) break;
    if (!value) continue;
    potongan.push(value);
    terunduh += value.byteLength;
    kirim({
      jenis: "fase",
      fase: "mengunduh",
      terunduh: Math.min(terunduh, UKURAN_DATA_MANDARIN),
      total: UKURAN_DATA_MANDARIN,
    });
  }

  const gabungan = new Uint8Array(terunduh);
  let posisi = 0;
  for (const bagian of potongan) {
    gabungan.set(bagian, posisi);
    posisi += bagian.byteLength;
  }
  return gabungan.buffer;
}

/**
 * Ambil teks data: dari cache bila ada, kalau tidak unduh lalu simpan.
 * `tersimpan` melaporkan apakah hasilnya benar-benar masuk cache; bila tidak,
 * sesi ini tetap jalan tetapi kunjungan berikutnya akan menanyakan lagi.
 */
async function ambilTeks(): Promise<{ teks: string; tersimpan: boolean }> {
  try {
    const dariCache = await bacaCache();
    if (dariCache !== null) return { teks: dariCache, tersimpan: true };
  } catch {
    // Cache rusak atau ditolak: anggap belum ada, lalu unduh.
  }

  const buffer = await unduh();

  let tersimpan = true;
  try {
    await simpanCache(buffer);
  } catch {
    tersimpan = false;
  }

  return { teks: new TextDecoder("utf-8").decode(buffer), tersimpan };
}

async function bangun(): Promise<RomanizerMandarin> {
  const { teks, tersimpan } = await ambilTeks();

  kirim({
    jenis: "fase",
    fase: "menyiapkan",
    terunduh: UKURAN_DATA_MANDARIN,
    total: UKURAN_DATA_MANDARIN,
  });

  const mulaiParse = performance.now();
  const mentah: unknown = JSON.parse(teks);
  const selesaiParse = performance.now();
  const data = muatDataMandarin(mentah);
  const selesaiMuat = performance.now();

  const ukur: UkurDataMandarin = {
    parse: Math.round((selesaiParse - mulaiParse) * 10) / 10,
    muat: Math.round((selesaiMuat - selesaiParse) * 10) / 10,
  };

  // Teks JSON tidak dipakai lagi; lepaskan sebelum indeks dipakai berkeliling.
  const mesin = buatRomanizerMandarin(data);

  kirim({ jenis: "fase", fase: "siap", ukur });

  // Kabarkan setelah `siap`: menyimpan gagal bukan alasan menahan romanisasi,
  // tetapi pengguna berhak tahu bahwa kunjungan berikutnya akan mengunduh lagi.
  if (!tersimpan) {
    kirim({
      jenis: "galat",
      kode: "data-tidak-tersimpan",
      pesan: "pinyin.json tidak bisa disimpan di Cache Storage.",
    });
  }

  return mesin;
}

/** Muat sekali; panggilan berikutnya memakai janji yang sama. */
function pastikan(): Promise<RomanizerMandarin> {
  if (romanizer) return Promise.resolve(romanizer);

  memuat ??= bangun()
    .then((mesin) => {
      romanizer = mesin;
      return mesin;
    })
    .catch((galat: unknown) => {
      memuat = null;
      const kode: KodeGalatMandarin = "data-gagal";
      kirim({ jenis: "galat", kode, pesan: teksGalat(galat) });
      kirim({ jenis: "fase", fase: "gagal" });
      throw galat;
    });

  return memuat;
}

/** Status awal: hanya memeriksa cache, tidak pernah menyentuh jaringan. */
async function periksaStatus(): Promise<void> {
  if (romanizer) {
    kirim({ jenis: "fase", fase: "siap" });
    return;
  }

  try {
    const teks = await bacaCache();
    kirim({ jenis: "fase", fase: teks === null ? "belum" : "tersimpan" });
  } catch {
    kirim({ jenis: "fase", fase: "belum" });
  }
}

async function romanisasi(id: number, baris: string[], opsi: OpsiMandarin): Promise<void> {
  const mesin = romanizer;
  if (!mesin) {
    // UI seharusnya menunggu `siap`, tetapi permintaan tetap harus dijawab
    // supaya janji di UI tidak menggantung selamanya.
    kirim({ jenis: "galat", kode: "umum", pesan: "Data pinyin belum dimuat." });
    return;
  }

  kirim({ jenis: "hasil", id, teks: baris.map((b) => mesin.romanisasi(b, opsi).teks) });
}

self.addEventListener("message", (peristiwa: MessageEvent<PesanKeWorkerMandarin>) => {
  const pesan = peristiwa.data;

  switch (pesan.jenis) {
    case "status":
      void periksaStatus();
      break;
    case "muat":
      void pastikan().catch(() => {
        // Galat sudah dilaporkan di `pastikan`.
      });
      break;
    case "romanisasi":
      void romanisasi(pesan.id, pesan.baris, pesan.opsi);
      break;
  }
});

export {};
