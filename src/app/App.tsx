import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KepalaSitus } from "./KepalaSitus";
import { PanelUnggah } from "./PanelUnggah";
import { PanelPratinjau } from "./PanelPratinjau";
import { PanelUnduh } from "./PanelUnduh";
import { useRomanisasi } from "./useRomanisasi";
import { parseLrc } from "../lib/lrc/parse";
import { rakitLrc } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";
import { cariLirik } from "../lib/lrclib";
import type { HasilLrclib } from "../lib/lrclib";
import { bacaOpsi, simpanOpsi } from "../lib/opsiGaya";
import type { OpsiGaya } from "../lib/opsiGaya";
import { bacaTema, simpanTema, terapkanTema } from "../lib/tema";
import type { Tema } from "../lib/tema";
import { buatZip } from "../lib/zip";
import type { EntriZip } from "../lib/zip";
import type { DokumenLrc } from "../lib/tipe";

const DOKUMEN_KOSONG: DokumenLrc = { metadata: [], baris: [] };

function cariMeta(dokumen: DokumenLrc, kunci: string): string {
  return dokumen.metadata.find(([k]) => k.toLowerCase() === kunci)?.[1]?.trim() ?? "";
}

function namaDasar(dokumen: DokumenLrc): string {
  const judul = cariMeta(dokumen, "ti");
  const artis = cariMeta(dokumen, "ar");
  const gabung = [artis, judul].filter((x) => x.length > 0).join(" - ");
  return (gabung.length > 0 ? gabung : "kasetlyric").replace(/[\\/:*?"<>|]/g, "_");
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
  const [opsi, setOpsi] = useState<OpsiGaya>(() => bacaOpsi());
  const [tema, setTema] = useState<Tema>(() => bacaTema());
  const [dokumen, setDokumen] = useState<DokumenLrc>(DOKUMEN_KOSONG);
  const [aktif, setAktif] = useState<number | null>(null);
  const [mode, setMode] = useState<ModeKeluaran>("romaji");
  const [catatan, setCatatan] = useState<string | null>(null);

  const [hasilCari, setHasilCari] = useState<HasilLrclib[]>([]);
  const [sedangCari, setSedangCari] = useState(false);
  const [galatCari, setGalatCari] = useState<string | null>(null);
  const pembatalCari = useRef<AbortController | null>(null);

  const { fase, terunduh, total, galat, sibuk, unduh, cobaLagi, romanisasi } = useRomanisasi();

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

  const ubahOpsi = useCallback((baru: OpsiGaya) => {
    setOpsi(baru);
    simpanOpsi(baru);
  }, []);

  const putarTema = useCallback(() => {
    const urutan: Tema[] = ["sistem", "gelap", "terang"];
    const berikut = urutan[(urutan.indexOf(tema) + 1) % urutan.length] ?? "sistem";
    setTema(berikut);
    simpanTema(berikut);
    terapkanTema(berikut);
  }, [tema]);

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

  const tanganiBerkas = useCallback(
    async (berkas: File[]) => {
      if (berkas.length === 0) return;

      if (berkas.length === 1) {
        muatDokumen(await berkas[0]!.text());
        return;
      }

      setCatatan(`Mengolah ${berkas.length} berkas…`);

      try {
        const daftar = await Promise.all(
          berkas.map(async (f) => ({ nama: f.name, dok: parseLrc(await f.text()) })),
        );

        const semuaBaris = daftar.flatMap(({ dok }) =>
          dok.baris.filter((b) => b.asli.trim().length > 0).map((b) => b.asli),
        );
        const hasil = await romanisasiTeks(semuaBaris);

        let urutan = 0;
        const dipakai = new Set<string>();
        const entri: EntriZip[] = daftar.map(({ nama, dok }) => {
          const baris = dok.baris.map((b) => {
            if (b.asli.trim().length === 0) return b;
            const romaji = hasil[urutan] ?? "";
            urutan += 1;
            return { ...b, romaji, status: romaji.trim().length > 0 ? "siap" : "lewat" } as const;
          });
          return {
            nama: namaUnik(nama, dipakai),
            isi: new TextEncoder().encode(rakitLrc({ ...dok, baris }, mode)),
          };
        });

        unduhZip("kasetlyric-romaji.zip", entri);
        setCatatan(`${entri.length} berkas diunduh sebagai .zip.`);
      } catch (galatBerkas: unknown) {
        setCatatan(galatBerkas instanceof Error ? galatBerkas.message : String(galatBerkas));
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
      setCatatan("Tidak ada baris teks untuk diromanisasi.");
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
      setCatatan(galatJalan instanceof Error ? galatJalan.message : String(galatJalan));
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
      if (hasil.length === 0) setGalatCari("Tidak ada hasil. Coba kata kunci lain.");
    } catch (galatCariBaru: unknown) {
      if (pembatal.signal.aborted) return;
      setHasilCari([]);
      setGalatCari(galatCariBaru instanceof Error ? galatCariBaru.message : String(galatCariBaru));
    } finally {
      if (!pembatal.signal.aborted) setSedangCari(false);
    }
  }, []);

  const pilihHasil = useCallback(
    (hasil: HasilLrclib) => {
      const isi = hasil.lirikSinkron ?? hasil.lirikPolos ?? "";
      muatDokumen(isi);
      setHasilCari([]);
      setCatatan(
        hasil.lirikSinkron
          ? `Dimuat: ${hasil.judul} — ${hasil.artis}`
          : `Dimuat tanpa timestamp: ${hasil.judul} — ${hasil.artis}`,
      );
    },
    [muatDokumen],
  );

  const adaHasil = useMemo(
    () => dokumen.baris.some((b) => b.romaji.trim().length > 0),
    [dokumen.baris],
  );

  const bisaRomanisasi = fase === "siap" && dokumen.baris.length > 0 && !sibuk;

  return (
    <>
      <KepalaSitus tema={tema} faseKamus={fase} onPutarTema={putarTema} />

      <main className="tata-letak">
        <PanelUnggah
          opsi={opsi}
          onUbahOpsi={ubahOpsi}
          faseKamus={fase}
          terunduh={terunduh}
          total={total}
          onUnduhKamus={unduh}
          onNantiKamus={() => setCatatan("Romanisasi menunggu kamus diunduh.")}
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
          galatCari={galatCari}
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
          onUnduhLrc={() => unduhTeks(`${namaDasar(dokumen)}.lrc`, rakitLrc(dokumen, mode))}
          onUnduhZip={() =>
            unduhZip("kasetlyric-romaji.zip", [
              {
                nama: `${namaDasar(dokumen)}.lrc`,
                isi: new TextEncoder().encode(rakitLrc(dokumen, mode)),
              },
            ])
          }
        />
      </main>

      <footer className="situs-kaki">
        <span className="label">KasetLyric · UniDic · tanpa server</span>
        <span className="label">
          Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi.
        </span>
      </footer>

      {galat ? (
        <p className="catatan-global" role="alert">
          {galat}
        </p>
      ) : null}
      {catatan ? (
        <p className="catatan-global" role="status">
          {catatan}
        </p>
      ) : null}
    </>
  );
}
