/**
 * Jembatan UI ke worker romanisasi.
 *
 * Worker dibuat sekali per siklus hidup komponen dan dihentikan saat dilepas.
 * Permintaan diberi nomor supaya balasan yang datang tidak berurutan tetap
 * cocok dengan pemanggilnya.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { FaseKamus } from "../lib/kamus/fase";
import { UKURAN_KAMUS } from "../lib/kamus/konstanta";
import type { KodeGalatWorker, PesanDariWorker, PesanKeWorker } from "../lib/kamus/pesan";
import type { OpsiGaya } from "../lib/opsiGaya";

interface Tunggu {
  selesai: (teks: string[]) => void;
  gagal: (galat: Error) => void;
}

export interface GunaRomanisasi {
  fase: FaseKamus;
  terunduh: number;
  total: number;
  /** Kode galat terakhir; UI yang menerjemahkan. `null` bila bersih. */
  galat: KodeGalatWorker | null;
  sibuk: boolean;
  unduh: () => void;
  cobaLagi: () => void;
  romanisasi: (baris: string[], opsi: OpsiGaya) => Promise<string[]>;
}

export function useRomanisasi(): GunaRomanisasi {
  const [fase, setFase] = useState<FaseKamus>("belum");
  const [terunduh, setTerunduh] = useState(0);
  const [total, setTotal] = useState(UKURAN_KAMUS);
  const [galat, setGalat] = useState<KodeGalatWorker | null>(null);
  const [sibuk, setSibuk] = useState(false);

  const pekerja = useRef<Worker | null>(null);
  const menunggu = useRef(new Map<number, Tunggu>());
  const nomor = useRef(0);

  useEffect(() => {
    const worker = new Worker(new URL("../worker/romanisasi.worker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (peristiwa: MessageEvent<PesanDariWorker>) => {
      const pesan = peristiwa.data;

      if (pesan.jenis === "fase") {
        setFase(pesan.fase);
        if (pesan.fase === "siap" || pesan.fase === "gagal") setSibuk(false);
        if (typeof pesan.terunduh === "number") setTerunduh(pesan.terunduh);
        if (typeof pesan.total === "number" && pesan.total > 0) setTotal(pesan.total);
        if (pesan.fase === "siap") setGalat(null);
        return;
      }

      if (pesan.jenis === "galat") {
        // Teks mentah hanya untuk log pengembang, tidak pernah tampil di UI.
        if (import.meta.env.DEV) {
          console.warn("[worker]", pesan.kode, pesan.pesan);
        }
        setGalat(pesan.kode);
        setSibuk(false);
        return;
      }

      const tunggu = menunggu.current.get(pesan.id);
      if (!tunggu) return;
      menunggu.current.delete(pesan.id);
      tunggu.selesai(pesan.teks);
      // Tanpa ini tombol Romanisasi tetap mati setelah pemakaian pertama.
      if (menunggu.current.size === 0) setSibuk(false);
    };

    pekerja.current = worker;
    const pesanAwal: PesanKeWorker = { jenis: "status" };
    worker.postMessage(pesanAwal);

    const daftarTunggu = menunggu.current;

    return () => {
      worker.terminate();
      pekerja.current = null;
      for (const tunggu of daftarTunggu.values()) {
        tunggu.gagal(new Error("Worker dihentikan."));
      }
      daftarTunggu.clear();
    };
  }, []);

  const kirim = useCallback((pesan: PesanKeWorker) => {
    pekerja.current?.postMessage(pesan);
  }, []);

  const unduh = useCallback(() => {
    setGalat(null);
    setSibuk(true);
    setTerunduh(0);
    setFase("mengunduh");
    kirim({ jenis: "unduh" });
  }, [kirim]);

  const cobaLagi = useCallback(() => {
    setGalat(null);
    setFase("konfirmasi");
    kirim({ jenis: "status" });
  }, [kirim]);

  const romanisasi = useCallback(
    (baris: string[], opsi: OpsiGaya): Promise<string[]> =>
      new Promise<string[]>((selesai, gagal) => {
        const worker = pekerja.current;
        if (!worker) {
          gagal(new Error("Worker belum siap."));
          return;
        }

        nomor.current += 1;
        const id = nomor.current;
        menunggu.current.set(id, { selesai, gagal });
        setSibuk(true);
        worker.postMessage({ jenis: "romanisasi", id, baris, opsi } satisfies PesanKeWorker);
      }),
    [],
  );

  return { fase, terunduh, total, galat, sibuk, unduh, cobaLagi, romanisasi };
}
