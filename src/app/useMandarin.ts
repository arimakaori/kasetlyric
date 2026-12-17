/**
 * Jembatan UI ke worker romanisasi Mandarin.
 *
 * Worker dibuat sekali per siklus hidup komponen dan dihentikan saat dilepas.
 * Permintaan romanisasi diberi nomor supaya balasan yang datang tidak berurutan
 * tetap cocok dengan pemanggilnya. `muat` memakai satu janji bersama: menekan
 * Romanisasi dua kali tidak mengunduh dua kali.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { UKURAN_DATA_MANDARIN } from "../lib/mandarin/konstanta";
import type {
  FaseDataMandarin,
  KodeGalatMandarin,
  PesanDariWorkerMandarin,
  PesanKeWorkerMandarin,
  UkurDataMandarin,
} from "../lib/mandarin/pesan";
import type { OpsiMandarin } from "../lib/opsiMandarin";

interface TungguHasil {
  selesai: (teks: string[]) => void;
  gagal: (galat: Error) => void;
}

interface TungguMuat {
  selesai: () => void;
  gagal: (galat: Error) => void;
}

export interface GunaMandarin {
  fase: FaseDataMandarin;
  terunduh: number;
  total: number;
  /** Waktu parse dan pembangunan indeks di dalam Worker, bila sudah diukur. */
  ukur: UkurDataMandarin | null;
  /** Kode galat terakhir; UI yang menerjemahkan. `null` bila bersih. */
  galat: KodeGalatMandarin | null;
  sibuk: boolean;
  /**
   * `false` sampai Worker melaporkan status cache pertama. Tanpa ini, klik
   * Romanisasi di kunjungan kedua bisa mendahului status dan memunculkan dialog
   * padahal datanya sudah tersimpan.
   */
  diperiksa: boolean;
  /** Unduh bila perlu dan bangun indeks; selesai saat fase `siap`. */
  muat: () => Promise<void>;
  romanisasi: (baris: string[], opsi: OpsiMandarin) => Promise<string[]>;
}

export function useMandarin(): GunaMandarin {
  const [fase, setFase] = useState<FaseDataMandarin>("belum");
  const [terunduh, setTerunduh] = useState(0);
  const [total, setTotal] = useState(UKURAN_DATA_MANDARIN);
  const [ukur, setUkur] = useState<UkurDataMandarin | null>(null);
  const [galat, setGalat] = useState<KodeGalatMandarin | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [diperiksa, setDiperiksa] = useState(false);

  const pekerja = useRef<Worker | null>(null);
  const faseKini = useRef<FaseDataMandarin>("belum");
  const menunggu = useRef(new Map<number, TungguHasil>());
  const nomor = useRef(0);
  const tungguMuat = useRef<TungguMuat | null>(null);
  const janjiMuat = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const worker = new Worker(new URL("../worker/mandarin.worker.ts", import.meta.url), {
      type: "module",
    });

    const gagalkanSemua = (galatBaru: Error) => {
      for (const tunggu of menunggu.current.values()) tunggu.gagal(galatBaru);
      menunggu.current.clear();
      tungguMuat.current?.gagal(galatBaru);
      tungguMuat.current = null;
      janjiMuat.current = null;
    };

    worker.onmessage = (peristiwa: MessageEvent<PesanDariWorkerMandarin>) => {
      const pesan = peristiwa.data;

      if (pesan.jenis === "fase") {
        faseKini.current = pesan.fase;
        setFase(pesan.fase);
        setDiperiksa(true);

        if (typeof pesan.terunduh === "number") setTerunduh(pesan.terunduh);
        if (typeof pesan.total === "number" && pesan.total > 0) setTotal(pesan.total);
        if (pesan.ukur) setUkur(pesan.ukur);

        if (pesan.fase === "siap") {
          setSibuk(false);
          tungguMuat.current?.selesai();
          tungguMuat.current = null;
          return;
        }

        if (pesan.fase === "gagal") {
          setSibuk(false);
          tungguMuat.current?.gagal(new Error("Data pinyin gagal dimuat."));
          tungguMuat.current = null;
        }
        return;
      }

      if (pesan.jenis === "galat") {
        // Teks mentah hanya untuk log pengembang, tidak pernah tampil di UI.
        if (import.meta.env.DEV) console.warn("[mandarin]", pesan.kode, pesan.pesan);
        setGalat(pesan.kode);
        setSibuk(false);

        // Galat `data-tidak-tersimpan` datang setelah `siap`: romanisasi sudah
        // bisa jalan, jadi janji yang menunggu tidak boleh digagalkan.
        if (pesan.kode !== "data-tidak-tersimpan") gagalkanSemua(new Error(pesan.kode));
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
    const pesanAwal: PesanKeWorkerMandarin = { jenis: "status" };
    worker.postMessage(pesanAwal);

    const daftarTunggu = menunggu.current;

    return () => {
      worker.terminate();
      pekerja.current = null;
      for (const tunggu of daftarTunggu.values()) {
        tunggu.gagal(new Error("Worker dihentikan."));
      }
      daftarTunggu.clear();
      tungguMuat.current?.gagal(new Error("Worker dihentikan."));
      tungguMuat.current = null;
      janjiMuat.current = null;
    };
  }, []);

  const kirim = useCallback((pesan: PesanKeWorkerMandarin) => {
    pekerja.current?.postMessage(pesan);
  }, []);

  const muat = useCallback((): Promise<void> => {
    if (faseKini.current === "siap") return Promise.resolve();

    if (!pekerja.current) return Promise.reject(new Error("Worker belum siap."));
    if (janjiMuat.current) return janjiMuat.current;

    setGalat(null);
    setSibuk(true);

    const janji = new Promise<void>((selesai, gagal) => {
      tungguMuat.current = { selesai, gagal };
    });

    janjiMuat.current = janji;
    const bersihkan = () => {
      janjiMuat.current = null;
      tungguMuat.current = null;
    };
    janji.then(bersihkan, bersihkan);

    kirim({ jenis: "muat" });
    return janji;
  }, [kirim]);

  const romanisasi = useCallback(
    (baris: string[], opsi: OpsiMandarin): Promise<string[]> =>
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
        worker.postMessage({
          jenis: "romanisasi",
          id,
          baris,
          opsi,
        } satisfies PesanKeWorkerMandarin);
      }),
    [],
  );

  return { fase, terunduh, total, ukur, galat, sibuk, diperiksa, muat, romanisasi };
}
