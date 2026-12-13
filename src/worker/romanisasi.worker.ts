/**
 * Worker romanisasi.
 *
 * Semua pekerjaan berat ada di sini supaya UI tidak pernah membeku: unduhan
 * kamus 44 MB, ekstraksi zip, pemuatan WASM, dan analisis morfologis. Worker
 * memegang satu tokenizer seumur hidup dan memakainya ulang untuk setiap baris.
 */

import init, { loadDictionaryFromBytes, TokenizerBuilder } from "lindera-wasm";
import { downloadDictionary, hasDictionary, loadDictionaryFiles } from "lindera-wasm/opfs";
import dataPengecualian from "../../data/overrides.json";
import { NAMA_KAMUS, UKURAN_KAMUS, URL_KAMUS } from "../lib/kamus/konstanta";
import type { KodeGalatWorker, PesanDariWorker, PesanKeWorker } from "../lib/kamus/pesan";
import type { OpsiGaya } from "../lib/opsiGaya";
import { bacaPengecualian } from "../lib/overrides";
import { buatRomanizerJepang } from "../lib/romaji/jepang";
import type { TokenMirip, TokenizerMirip } from "../lib/romaji/jepang";
import type { Romanizer } from "../lib/romaji";

const pengecualian = bacaPengecualian(dataPengecualian);

let romanizer: Romanizer | null = null;
let memuat: Promise<Romanizer> | null = null;

function kirim(pesan: PesanDariWorker): void {
  self.postMessage(pesan);
}

function pesanGalat(galat: unknown): string {
  return galat instanceof Error ? galat.message : String(galat);
}

/**
 * Petakan galat ke kode yang bisa diterjemahkan UI.
 *
 * Hanya kanal galat yang berubah di fase ini: tokenizer, kamus, dan logika
 * romanisasi tidak disentuh.
 */
function kodeGalat(galat: unknown, bawaan: KodeGalatWorker): KodeGalatWorker {
  if (galat instanceof Error) {
    const nama = galat.name;
    if (nama === "QuotaExceededError" || nama === "NotAllowedError") {
      return "kamus-tidak-tersimpan";
    }
    if (/quota|storage|penyimpanan|opfs/i.test(galat.message)) {
      return "kamus-tidak-tersimpan";
    }
  }
  return bawaan;
}

/** Laporkan galat ke UI dalam bentuk kode; teks mentah hanya untuk log. */
function kirimGalat(galat: unknown, bawaan: KodeGalatWorker): void {
  kirim({ jenis: "galat", kode: kodeGalat(galat, bawaan), pesan: pesanGalat(galat) });
}

async function buatRomanizer(): Promise<Romanizer> {
  kirim({ jenis: "fase", fase: "memuat" });

  // Tanpa argumen: glue memakai `new URL("lindera_wasm_bg.wasm", import.meta.url)`,
  // yang diterjemahkan Vite menjadi aset ber-hash dan ikut menghormati `base`.
  await init();

  const berkas = await loadDictionaryFiles(NAMA_KAMUS);

  const kamus = loadDictionaryFromBytes(
    berkas.metadata,
    berkas.dictTrie,
    berkas.dictValsIdx,
    berkas.dictVals,
    berkas.dictWordsIdx,
    berkas.dictWords,
    berkas.matrixMtx,
    berkas.charDef,
    berkas.unk,
  );

  const tokenizer = new TokenizerBuilder().setDictionaryInstance(kamus).build();

  const mirip: TokenizerMirip = {
    tokenize: (teks: string) => tokenizer.tokenize(teks) as unknown as TokenMirip[],
  };

  return buatRomanizerJepang(mirip, pengecualian);
}

/** Muat kamus sekali; panggilan berikutnya memakai janji yang sama. */
function pastikanRomanizer(): Promise<Romanizer> {
  if (romanizer) return Promise.resolve(romanizer);

  memuat ??= buatRomanizer()
    .then((mesin) => {
      romanizer = mesin;
      kirim({ jenis: "fase", fase: "siap" });
      return mesin;
    })
    .catch((galat: unknown) => {
      memuat = null;
      kirimGalat(galat, "kamus-gagal");
      kirim({ jenis: "fase", fase: "gagal" });
      throw galat;
    });

  return memuat;
}

async function periksaStatus(): Promise<void> {
  if (romanizer) {
    kirim({ jenis: "fase", fase: "siap" });
    return;
  }

  try {
    const ada = await hasDictionary(NAMA_KAMUS);
    kirim({ jenis: "fase", fase: ada ? "siap" : "konfirmasi" });
  } catch {
    // OPFS tidak tersedia di sebagian mode privat. Unduhan akan gagal dengan pesan jelas.
    kirim({ jenis: "fase", fase: "konfirmasi" });
  }
}

async function unduhKamus(): Promise<void> {
  try {
    await downloadDictionary(URL_KAMUS, NAMA_KAMUS, {
      onProgress: ({ phase, loaded, total }) => {
        if (phase === "downloading") {
          kirim({
            jenis: "fase",
            fase: "mengunduh",
            terunduh: loaded ?? 0,
            total: total && total > 0 ? total : UKURAN_KAMUS,
          });
          return;
        }
        if (phase === "extracting") kirim({ jenis: "fase", fase: "mengekstrak" });
        if (phase === "storing") kirim({ jenis: "fase", fase: "menyimpan" });
      },
    });

    await pastikanRomanizer();
  } catch (galat) {
    kirimGalat(galat, "kamus-gagal");
    kirim({ jenis: "fase", fase: "gagal" });
  }
}

async function romanisasi(id: number, baris: string[], opsi: OpsiGaya): Promise<void> {
  try {
    const mesin = await pastikanRomanizer();
    kirim({ jenis: "hasil", id, teks: baris.map((b) => mesin.romanisasi(b, opsi).teks) });
  } catch {
    // Galat sudah dilaporkan di pastikanRomanizer; kirim hasil kosong agar UI tidak menggantung.
    kirim({ jenis: "hasil", id, teks: baris.map(() => "") });
  }
}

self.addEventListener("message", (peristiwa: MessageEvent<PesanKeWorker>) => {
  const pesan = peristiwa.data;

  switch (pesan.jenis) {
    case "status":
      void periksaStatus();
      break;
    case "unduh":
      void unduhKamus();
      break;
    case "romanisasi":
      void romanisasi(pesan.id, pesan.baris, pesan.opsi);
      break;
  }
});

export {};
