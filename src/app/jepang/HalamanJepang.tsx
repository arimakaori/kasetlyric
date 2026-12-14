import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PanelUnggah } from "../PanelUnggah";
import { PanelPratinjau } from "../PanelPratinjau";
import { PanelUnduh } from "../PanelUnduh";
import { useRomanisasi } from "../useRomanisasi";
import { useTersimpan } from "../gudang";
import { JudulHalaman } from "../../components/JudulHalaman";
import { parseLrc } from "../../lib/lrc/parse";
import { rakitLrc } from "../../lib/keluaran";
import type { ModeKeluaran } from "../../lib/keluaran";
import { cariLirik, GalatLrclib } from "../../lib/lrclib";
import type { HasilLrclib } from "../../lib/lrclib";
import { bacaOpsi, simpanOpsi } from "../../lib/opsiGaya";
import type { OpsiGaya } from "../../lib/opsiGaya";
import { jamak, isi } from "../../lib/i18n";
import { useTeks } from "../../lib/i18n/konteks";
import { KUNCI_GALAT_WORKER } from "../../lib/kamus/pesan";
import type { FaseKamus } from "../../lib/kamus/fase";
import { namaLrc, namaZip } from "../../lib/namaBerkas";
import { buatZip } from "../../lib/zip";
import type { EntriZip } from "../../lib/zip";
import type { DokumenLrc } from "../../lib/tipe";

const DOKUMEN_KOSONG: DokumenLrc = { metadata: [], baris: [] };

/** Catatan status yang disimpan sebagai data, diterjemahkan saat dirender. */
type Catatan =
  | { jenis: "memproses"; n: number }
  | { jenis: "zipSelesai"; n: number }
  | { jenis: "tanpaBaris" }
  | { jenis: "tungguKamus" }
  | { jenis: "dimuat"; judul: string; artis: string; sinkron: boolean };

/** Galat pencarian disimpan sebagai kode supaya ikut berganti bahasa. */
type GalatPencarian = { jenis: "kode"; galat: GalatLrclib } | { jenis: "kosong" };

function cariMeta(dokumen: DokumenLrc, kunci: string): string {
  return dokumen.metadata.find(([k]) => k.toLowerCase() === kunci)?.[1]?.trim() ?? "";
}

function unduhBlob(nama: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = nama;
  tautan.click();
  URL.revokeObjectURL(url);
}

function unduhTeks(nama: string, isi: string): void {
  unduhBlob(nama, new Blob([isi], { type: "text/plain;charset=utf-8" }));
}

function unduhZip(nama: string, entri: EntriZip[]): void {
  const data = buatZip(entri);
  unduhBlob(nama, new Blob([data as BlobPart], { type: "application/zip" }));
}

function namaUnik(nama: string, dipakai: Set<string>): string {
  const dasar = nama.replace(/\.lrc$/i, "");
  let calon = `${dasar}.lrc`;
  let n = 2;
  while (dipakai.has(calon)) {
    calon = `${dasar} (${n}).lrc`;
    n += 1;
  }
  dipakai.add(calon);
  return calon;
}

interface HalamanJepangProps {
  /** Diteruskan ke header supaya indikator kamus ikut status Worker. */
  onFaseKamus: (fase: FaseKamus) => void;
}

/**
 * Halaman Jepang: alur romanisasi penuh.
 *
 * Seluruh state disimpan di gudang tab, jadi hasil romanisasi tidak hilang saat
 * pengguna mampir ke beranda. Worker hanya dibuat di halaman ini — beranda dan
 * halaman bahasa lain tidak pernah memuat WASM maupun kamus.
 */
export function HalamanJepang({ onFaseKamus }: HalamanJepangProps) {
  const { t, bahasa } = useTeks();

  const [opsi, setOpsi] = useState<OpsiGaya>(() => bacaOpsi());
  const [dokumen, setDokumen] = useTersimpan<DokumenLrc>("ja:dokumen", DOKUMEN_KOSONG);
  const [aktif, setAktif] = useTersimpan<number | null>("ja:aktif", null);
  const [mode, setMode] = useTersimpan<ModeKeluaran>("ja:mode", "romaji");
  const [catatan, setCatatan] = useTersimpan<Catatan | null>("ja:catatan", null);
  const [hasilCari, setHasilCari] = useTersimpan<HasilLrclib[]>("ja:hasil", []);
  const [galatCari, setGalatCari] = useTersimpan<GalatPencarian | null>("ja:galatCari", null);
  const [sedangCari, setSedangCari] = useState(false);
  const pembatalCari = useRef<AbortController | null>(null);

  const { fase, terunduh, total, galat, sibuk, unduh, cobaLagi, romanisasi } = useRomanisasi();

  useEffect(() => {
    onFaseKamus(fase);
  }, [fase, onFaseKamus]);

  const ubahOpsi = useCallback((baru: OpsiGaya) => {
    setOpsi(baru);
    simpanOpsi(baru);
  }, []);

  const muatDokumen = useCallback(
    (teks: string) => {
      const hasil = parseLrc(teks);
      setDokumen(hasil);
      setAktif(hasil.baris.length > 0 ? 0 : null);
      setCatatan(null);
    },
    [setAktif, setCatatan, setDokumen],
  );

  /** Romanisasi daftar teks, mengembalikan hasil sejajar indeks. */
  const romanisasiTeks = useCallback(
    async (daftar: string[]): Promise<string[]> => {
      if (daftar.length === 0) return [];
      return romanisasi(daftar, opsi);
    },
    [opsi, romanisasi],
  );

  /**
   * Nama berkas dari metadata: `Judul - Artis.lrc`, diromankan lebih dulu.
   *
   * Bila romanisasi gagal atau kosong, teks asli yang sudah dibersihkan dipakai.
   * Unduhan tidak boleh gagal hanya karena nama.
   */
  const namaDokumen = useCallback(
    async (dok: DokumenLrc, cadangan: string): Promise<string> => {
      const judul = cariMeta(dok, "ti");
      const artis = cariMeta(dok, "ar");
      if (judul.length === 0 && artis.length === 0) return namaLrc("", "", cadangan);

      try {
        const hasil = await romanisasiTeks([judul, artis].filter((x) => x.length > 0));
        let urutan = 0;
        const judulRomaji = judul.length > 0 ? (hasil[urutan++] ?? "") : "";
        const artisRomaji = artis.length > 0 ? (hasil[urutan++] ?? "") : "";
        return namaLrc(judulRomaji || judul, artisRomaji || artis, cadangan);
      } catch (galatNama: unknown) {
        if (import.meta.env.DEV) console.warn("[nama]", galatNama);
        return namaLrc(judul, artis, cadangan);
      }
    },
    [romanisasiTeks],
  );

  const tanganiBerkas = useCallback(
    async (berkas: File[]) => {
      if (berkas.length === 0) return;

      if (berkas.length === 1) {
        muatDokumen(await berkas[0]!.text());
        return;
      }

      setCatatan({ jenis: "memproses", n: berkas.length });

      try {
        const daftar = await Promise.all(
          berkas.map(async (f) => ({ nama: f.name, dok: parseLrc(await f.text()) })),
        );

        const semuaBaris = daftar.flatMap(({ dok }) =>
          dok.baris.filter((b) => b.asli.trim().length > 0).map((b) => b.asli),
        );
        const hasil = await romanisasiTeks(semuaBaris);

        // Nama tiap berkas juga diromankan, sekali jalan untuk semua metadata.
        const meta = daftar.map(({ dok }) => ({
          judul: cariMeta(dok, "ti"),
          artis: cariMeta(dok, "ar"),
        }));
        const label = meta
          .flatMap(({ judul, artis }) => [judul, artis])
          .filter((x) => x.length > 0);
        const labelRomaji = label.length > 0 ? await romanisasiTeks(label) : [];

        let posisiLabel = 0;
        const namaPer = meta.map(({ judul, artis }, i) => {
          const judulRomaji = judul.length > 0 ? (labelRomaji[posisiLabel++] ?? "") : "";
          const artisRomaji = artis.length > 0 ? (labelRomaji[posisiLabel++] ?? "") : "";
          const cadangan = daftar[i]!.nama.replace(/\.lrc$/i, "");
          return namaLrc(judulRomaji || judul, artisRomaji || artis, cadangan);
        });

        let urutan = 0;
        const dipakai = new Set<string>();
        const entri: EntriZip[] = daftar.map(({ dok }, i) => {
          const baris = dok.baris.map((b) => {
            if (b.asli.trim().length === 0) return b;
            const romaji = hasil[urutan] ?? "";
            urutan += 1;
            return { ...b, romaji, status: romaji.trim().length > 0 ? "siap" : "lewat" } as const;
          });
          return {
            nama: namaUnik(namaPer[i] ?? "", dipakai),
            isi: new TextEncoder().encode(rakitLrc({ ...dok, baris }, mode)),
          };
        });

        unduhZip("kasetlyric-romaji.zip", entri);
        setCatatan({ jenis: "zipSelesai", n: entri.length });
      } catch (galatBerkas: unknown) {
        if (import.meta.env.DEV) console.warn("[berkas]", galatBerkas);
        setCatatan({ jenis: "tanpaBaris" });
      }
    },
    [mode, muatDokumen, romanisasiTeks, setCatatan],
  );

  const ubahBaris = useCallback(
    (indeks: number, romaji: string) => {
      setDokumen((lama) => ({
        ...lama,
        baris: lama.baris.map((b, i) =>
          i === indeks ? { ...b, romaji, status: "diedit" as const } : b,
        ),
      }));
    },
    [setDokumen],
  );

  const jalankanRomanisasi = useCallback(async () => {
    const target = dokumen.baris
      .map((baris, indeks) => ({ baris, indeks }))
      .filter(({ baris }) => baris.asli.trim().length > 0);

    if (target.length === 0) {
      setCatatan({ jenis: "tanpaBaris" });
      return;
    }

    setCatatan(null);

    try {
      const hasil = await romanisasiTeks(target.map(({ baris }) => baris.asli));

      setDokumen((lama) => {
        const baris = [...lama.baris];
        target.forEach(({ indeks, baris: asal }, urutan) => {
          const romaji = hasil[urutan] ?? "";
          baris[indeks] = {
            ...asal,
            romaji,
            status: romaji.trim().length > 0 ? "siap" : "lewat",
          };
        });
        return { ...lama, baris };
      });
    } catch (galatJalan: unknown) {
      if (import.meta.env.DEV) console.warn("[romanisasi]", galatJalan);
      setCatatan({ jenis: "tanpaBaris" });
    }
  }, [dokumen, romanisasiTeks, setCatatan, setDokumen]);

  const cari = useCallback(
    async (kueri: string) => {
      pembatalCari.current?.abort();
      const pembatal = new AbortController();
      pembatalCari.current = pembatal;

      setSedangCari(true);
      setGalatCari(null);

      try {
        const hasil = await cariLirik(kueri, pembatal.signal);
        if (pembatal.signal.aborted) return;
        setHasilCari(hasil);
        if (hasil.length === 0) setGalatCari({ jenis: "kosong" });
      } catch (galatCariBaru: unknown) {
        if (pembatal.signal.aborted) return;
        setHasilCari([]);
        setGalatCari(
          galatCariBaru instanceof GalatLrclib
            ? { jenis: "kode", galat: galatCariBaru }
            : {
                jenis: "kode",
                galat: new GalatLrclib("lrclibJaringan", {}, { cause: galatCariBaru }),
              },
        );
      } finally {
        if (!pembatal.signal.aborted) setSedangCari(false);
      }
    },
    [setGalatCari, setHasilCari],
  );

  const pilihHasil = useCallback(
    (hasil: HasilLrclib) => {
      const teksLirik = hasil.lirikSinkron ?? hasil.lirikPolos ?? "";
      muatDokumen(teksLirik);
      setHasilCari([]);
      setCatatan({
        jenis: "dimuat",
        judul: hasil.judul,
        artis: hasil.artis,
        sinkron: Boolean(hasil.lirikSinkron),
      });
    },
    [muatDokumen, setCatatan, setHasilCari],
  );

  const adaHasil = useMemo(
    () => dokumen.baris.some((b) => b.romaji.trim().length > 0),
    [dokumen.baris],
  );

  const bisaRomanisasi = fase === "siap" && dokumen.baris.length > 0 && !sibuk;

  const unduhLrc = useCallback(async () => {
    const nama = await namaDokumen(dokumen, "kasetlyric");
    unduhTeks(nama, rakitLrc(dokumen, mode));
  }, [dokumen, mode, namaDokumen]);

  const unduhSatuZip = useCallback(async () => {
    const nama = await namaDokumen(dokumen, "kasetlyric");
    unduhZip(namaZip(nama), [{ nama, isi: new TextEncoder().encode(rakitLrc(dokumen, mode)) }]);
  }, [dokumen, mode, namaDokumen]);

  const galatCariTeks = useMemo(() => {
    if (!galatCari) return null;
    if (galatCari.jenis === "kosong") return t.catatan.cariKosong;
    return isi(t.galat[galatCari.galat.kode], galatCari.galat.nilai);
  }, [galatCari, t]);

  const catatanTeks = useMemo(() => {
    if (!catatan) return null;
    switch (catatan.jenis) {
      case "memproses":
        return jamak(catatan.n, bahasa, t.catatan.memproses);
      case "zipSelesai":
        return jamak(catatan.n, bahasa, t.catatan.zipSelesai);
      case "dimuat":
        return isi(catatan.sinkron ? t.catatan.dimuat : t.catatan.dimuatTanpaWaktu, {
          judul: catatan.judul,
          artis: catatan.artis,
        });
      case "tanpaBaris":
        return t.catatan.tanpaBaris;
      case "tungguKamus":
        return t.catatan.tungguKamus;
    }
  }, [catatan, bahasa, t]);

  return (
    <>
      <div className="kepala-halaman">
        <a className="remah" href="#/">
          ← {t.halaman.beranda}
        </a>
        <JudulHalaman kecil>{t.bahasa.ja.nama}</JudulHalaman>
      </div>

      <main className="tata-letak">
        <PanelUnggah
          opsi={opsi}
          onUbahOpsi={ubahOpsi}
          faseKamus={fase}
          terunduh={terunduh}
          total={total}
          onUnduhKamus={unduh}
          onNantiKamus={() => setCatatan({ jenis: "tungguKamus" })}
          onCobaLagiKamus={cobaLagi}
          onBerkas={(berkas) => {
            void tanganiBerkas(berkas);
          }}
          onTempel={muatDokumen}
          onRomanisasi={() => {
            void jalankanRomanisasi();
          }}
          bisaRomanisasi={bisaRomanisasi}
          onCari={(kueri) => {
            void cari(kueri);
          }}
          sedangCari={sedangCari}
          hasilCari={hasilCari}
          galatCari={galatCariTeks}
          onPilihHasil={pilihHasil}
        />

        <PanelPratinjau
          baris={dokumen.baris}
          aktif={aktif}
          onUbahBaris={ubahBaris}
          onPilihBaris={setAktif}
          onPilihSumber={() => {
            document.getElementById("seksi-unggah")?.scrollIntoView({ block: "start" });
            document.getElementById("tempel-lrc")?.focus();
          }}
        />

        <PanelUnduh
          mode={mode}
          onUbahMode={setMode}
          bisaUnduh={adaHasil}
          onUnduhLrc={() => {
            void unduhLrc();
          }}
          onUnduhZip={() => {
            void unduhSatuZip();
          }}
        />
      </main>

      {galat ? (
        <p className="catatan-global" role="alert">
          {t.galat[KUNCI_GALAT_WORKER[galat]]}
        </p>
      ) : null}
      {catatanTeks ? (
        <p className="catatan-global" role="status">
          {catatanTeks}
        </p>
      ) : null}
    </>
  );
}
