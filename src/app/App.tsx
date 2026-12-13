import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KepalaSitus } from "./KepalaSitus";
import { PanelUnggah } from "./PanelUnggah";
import { PanelPratinjau } from "./PanelPratinjau";
import { PanelUnduh } from "./PanelUnduh";
import { useRomanisasi } from "./useRomanisasi";
import { parseLrc } from "../lib/lrc/parse";
import { rakitLrc } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";
import { cariLirik, GalatLrclib } from "../lib/lrclib";
import type { HasilLrclib } from "../lib/lrclib";
import { bacaOpsi, simpanOpsi } from "../lib/opsiGaya";
import type { OpsiGaya } from "../lib/opsiGaya";
import { bacaTema, simpanTema, terapkanTema } from "../lib/tema";
import type { Tema } from "../lib/tema";
import { bacaGrid, simpanGrid, terapkanGrid } from "../lib/tema";
import type { Grid } from "../lib/tema";
import { bacaBahasa, jamak, isi, simpanBahasa } from "../lib/i18n";
import type { Bahasa } from "../lib/i18n";
import { PenyediaTeks, useTeks } from "../lib/i18n/konteks";
import { KUNCI_GALAT_WORKER } from "../lib/kamus/pesan";
import { namaLrc, namaZip } from "../lib/namaBerkas";
import { buatZip } from "../lib/zip";
import type { EntriZip } from "../lib/zip";
import type { DokumenLrc } from "../lib/tipe";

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

export function App() {
  const [bahasa, setBahasa] = useState<Bahasa>(() => bacaBahasa());
  const [tema, setTema] = useState<Tema>(() => bacaTema());
  const [grid, setGrid] = useState<Grid>(() => bacaGrid());

  useEffect(() => {
    terapkanTema(tema);
  }, [tema]);

  useEffect(() => {
    if (tema !== "sistem" || typeof matchMedia !== "function") return;

    const kueri = matchMedia("(prefers-color-scheme: dark)");
    const dengar = () => terapkanTema(tema);
    kueri.addEventListener("change", dengar);
    return () => kueri.removeEventListener("change", dengar);
  }, [tema]);

  useEffect(() => {
    terapkanGrid(grid);
  }, [grid]);

  const pilihTema = useCallback((baru: Tema) => {
    setTema(baru);
    simpanTema(baru);
    terapkanTema(baru);
  }, []);

  const putarGrid = useCallback(() => {
    setGrid((lama) => {
      const baru: Grid = lama === "nyala" ? "mati" : "nyala";
      simpanGrid(baru);
      terapkanGrid(baru);
      return baru;
    });
  }, []);

  const pilihBahasa = useCallback((baru: Bahasa) => {
    setBahasa(baru);
    simpanBahasa(baru);
  }, []);

  return (
    <PenyediaTeks bahasa={bahasa}>
      <IsiAplikasi
        bahasa={bahasa}
        tema={tema}
        grid={grid}
        onPilihTema={pilihTema}
        onPilihBahasa={pilihBahasa}
        onPutarGrid={putarGrid}
      />
    </PenyediaTeks>
  );
}

interface IsiAplikasiProps {
  bahasa: Bahasa;
  tema: Tema;
  grid: Grid;
  onPilihTema: (tema: Tema) => void;
  onPilihBahasa: (bahasa: Bahasa) => void;
  onPutarGrid: () => void;
}

function IsiAplikasi({
  bahasa,
  tema,
  grid,
  onPilihTema,
  onPilihBahasa,
  onPutarGrid,
}: IsiAplikasiProps) {
  const { t } = useTeks();

  const [opsi, setOpsi] = useState<OpsiGaya>(() => bacaOpsi());
  const [dokumen, setDokumen] = useState<DokumenLrc>(DOKUMEN_KOSONG);
  const [aktif, setAktif] = useState<number | null>(null);
  const [mode, setMode] = useState<ModeKeluaran>("romaji");
  const [catatan, setCatatan] = useState<Catatan | null>(null);

  const [hasilCari, setHasilCari] = useState<HasilLrclib[]>([]);
  const [sedangCari, setSedangCari] = useState(false);
  const [galatCari, setGalatCari] = useState<GalatPencarian | null>(null);
  const pembatalCari = useRef<AbortController | null>(null);

  const { fase, terunduh, total, galat, sibuk, unduh, cobaLagi, romanisasi } = useRomanisasi();

  /* Bahasa ikut menentukan atribut `<html lang>`, judul tab, dan deskripsi. */
  useEffect(() => {
    document.documentElement.lang = bahasa;
    document.title = t.meta.judul;

    const deskripsi = document.querySelector('meta[name="description"]');
    if (deskripsi) deskripsi.setAttribute("content", t.meta.deskripsi);
  }, [bahasa, t]);

  const ubahOpsi = useCallback((baru: OpsiGaya) => {
    setOpsi(baru);
    simpanOpsi(baru);
  }, []);

  const muatDokumen = useCallback((teks: string) => {
    const hasil = parseLrc(teks);
    setDokumen(hasil);
    setAktif(hasil.baris.length > 0 ? 0 : null);
    setCatatan(null);
  }, []);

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
    [mode, muatDokumen, romanisasiTeks],
  );

  const ubahBaris = useCallback((indeks: number, romaji: string) => {
    setDokumen((lama) => ({
      ...lama,
      baris: lama.baris.map((b, i) =>
        i === indeks ? { ...b, romaji, status: "diedit" as const } : b,
      ),
    }));
  }, []);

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
  }, [dokumen, romanisasiTeks]);

  const cari = useCallback(async (kueri: string) => {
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
  }, []);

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
    [muatDokumen],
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
      <KepalaSitus
        tema={tema}
        bahasa={bahasa}
        grid={grid}
        faseKamus={fase}
        onPilihTema={onPilihTema}
        onPilihBahasa={onPilihBahasa}
        onPutarGrid={onPutarGrid}
      />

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

      <footer className="situs-kaki">
        <span className="label">{t.kaki.kiri}</span>
        <span className="label">{t.kaki.kanan}</span>
      </footer>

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
