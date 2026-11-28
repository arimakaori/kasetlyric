import { useCallback, useEffect, useMemo, useState } from "react";
import { KepalaSitus } from "./KepalaSitus";
import { PanelUnggah } from "./PanelUnggah";
import { PanelPratinjau } from "./PanelPratinjau";
import { PanelUnduh } from "./PanelUnduh";
import { useRomanisasi } from "./useRomanisasi";
import { parseLrc } from "../lib/lrc/parse";
import { rakitLrc } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";
import { bacaOpsi, simpanOpsi } from "../lib/opsiGaya";
import type { OpsiGaya } from "../lib/opsiGaya";
import { bacaTema, simpanTema, terapkanTema } from "../lib/tema";
import type { Tema } from "../lib/tema";
import type { DokumenLrc } from "../lib/tipe";

const DOKUMEN_KOSONG: DokumenLrc = { metadata: [], baris: [] };

function namaBerkas(dokumen: DokumenLrc): string {
  const cari = (kunci: string) =>
    dokumen.metadata.find(([k]) => k.toLowerCase() === kunci)?.[1]?.trim() ?? "";

  const judul = cari("ti");
  const artis = cari("ar");
  const dasar = [artis, judul].filter((x) => x.length > 0).join(" - ");

  return `${dasar.length > 0 ? dasar : "kasetlyric"}.lrc`.replace(/[\\/:*?"<>|]/g, "_");
}

function unduhTeks(nama: string, isi: string): void {
  const blob = new Blob([isi], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = nama;
  tautan.click();
  URL.revokeObjectURL(url);
}

export function App() {
  const [opsi, setOpsi] = useState<OpsiGaya>(() => bacaOpsi());
  const [tema, setTema] = useState<Tema>(() => bacaTema());
  const [dokumen, setDokumen] = useState<DokumenLrc>(DOKUMEN_KOSONG);
  const [aktif, setAktif] = useState<number | null>(null);
  const [mode, setMode] = useState<ModeKeluaran>("romaji");
  const [catatan, setCatatan] = useState<string | null>(null);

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

  const tanganiBerkas = useCallback(
    async (berkas: File) => {
      muatDokumen(await berkas.text());
    },
    [muatDokumen],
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
      const hasil = await romanisasi(
        target.map(({ baris }) => baris.asli),
        opsi,
      );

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
    } catch (galat: unknown) {
      setCatatan(galat instanceof Error ? galat.message : String(galat));
    }
  }, [dokumen, opsi, romanisasi]);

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
          onUnduhLrc={() => unduhTeks(namaBerkas(dokumen), rakitLrc(dokumen, mode))}
          onUnduhZip={() => setCatatan("Batch .zip dipasang pada tahap berikutnya.")}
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
