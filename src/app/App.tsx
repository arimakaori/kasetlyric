import { useCallback, useEffect, useMemo, useState } from "react";
import { KepalaSitus } from "./KepalaSitus";
import { PanelUnggah } from "./PanelUnggah";
import { PanelPratinjau } from "./PanelPratinjau";
import { PanelUnduh } from "./PanelUnduh";
import { bacaOpsi, simpanOpsi } from "../lib/opsiGaya";
import type { OpsiGaya } from "../lib/opsiGaya";
import { bacaTema, simpanTema, terapkanTema } from "../lib/tema";
import type { Tema } from "../lib/tema";
import type { ModeKeluaran } from "../lib/keluaran";
import type { BarisLirik } from "../lib/tipe";
import type { FaseKamus } from "../components/StatusKamus";

const POLA_WAKTU = /^\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/;

/**
 * Potong baris teks menjadi baris pratinjau. Parser LRC lengkap (tag metadata,
 * offset, multi-timestamp) dipasang di Tahap 2; ini hanya untuk kerangka UI.
 */
function pratinjauDariTeks(teks: string): BarisLirik[] {
  return teks
    .split(/\r?\n/)
    .map((baris) => baris.trim())
    .filter((baris) => baris.length > 0 && !/^\[[a-z]+:/i.test(baris))
    .map((baris) => {
      const cocok = POLA_WAKTU.exec(baris);
      const isi = cocok ? baris.slice(cocok[0].length) : baris;
      const waktu = cocok
        ? `${cocok[1].padStart(2, "0")}:${cocok[2]}${cocok[3] ? `.${cocok[3]}` : ""}`
        : null;

      return { waktu, asli: isi, romaji: isi, status: "menunggu" as const };
    });
}

export function App() {
  const [opsi, setOpsi] = useState<OpsiGaya>(() => bacaOpsi());
  const [tema, setTema] = useState<Tema>(() => bacaTema());
  const [faseKamus, setFaseKamus] = useState<FaseKamus>("konfirmasi");
  const [terunduh, setTerunduh] = useState(0);
  const [baris, setBaris] = useState<BarisLirik[]>([]);
  const [aktif, setAktif] = useState<number | null>(null);
  const [mode, setMode] = useState<ModeKeluaran>("romaji");
  const [catatanKamus, setCatatanKamus] = useState<string | null>(null);
  const [catatanRomanisasi, setCatatanRomanisasi] = useState<string | null>(null);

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

  const tanganiBerkas = useCallback(async (berkas: File) => {
    const teks = await berkas.text();
    setBaris(pratinjauDariTeks(teks));
    setAktif(0);
    setCatatanRomanisasi(null);
  }, []);

  const tanganiTempel = useCallback((teks: string) => {
    setBaris(pratinjauDariTeks(teks));
    setAktif(0);
  }, []);

  const ubahBaris = useCallback((indeks: number, romaji: string) => {
    setBaris((lama) =>
      lama.map((b, i) => (i === indeks ? { ...b, romaji, status: "diedit" as const } : b)),
    );
  }, []);

  const bisaRomanisasi = faseKamus === "siap" && baris.length > 0;
  const bisaUnduh = baris.length > 0 && baris.some((b) => b.status !== "menunggu");

  const pesanKamus = useMemo(() => {
    if (faseKamus === "siap") return null;
    return "Pengunduh kamus 44 MB dipasang pada Tahap 2.";
  }, [faseKamus]);

  return (
    <>
      <KepalaSitus tema={tema} faseKamus={faseKamus} onPutarTema={putarTema} />

      <main className="tata-letak">
        <PanelUnggah
          opsi={opsi}
          onUbahOpsi={ubahOpsi}
          faseKamus={faseKamus}
          terunduh={terunduh}
          onUnduhKamus={() => {
            setCatatanKamus(pesanKamus);
            setTerunduh(0);
          }}
          onNantiKamus={() => setCatatanKamus("Romanisasi menunggu kamus diunduh.")}
          onCobaLagiKamus={() => {
            setFaseKamus("konfirmasi");
            setCatatanKamus(null);
          }}
          onBerkas={(berkas) => {
            void tanganiBerkas(berkas);
          }}
          onTempel={tanganiTempel}
          onRomanisasi={() => setCatatanRomanisasi("Mesin romanisasi dipasang pada Tahap 2.")}
          bisaRomanisasi={bisaRomanisasi}
        />

        <PanelPratinjau
          baris={baris}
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
          bisaUnduh={bisaUnduh}
          onUnduhLrc={() => setCatatanRomanisasi("Pengunduh .lrc dipasang pada Tahap 3.")}
          onUnduhZip={() => setCatatanRomanisasi("Batch .zip dipasang pada Tahap 3.")}
        />
      </main>

      <footer className="situs-kaki">
        <span className="label">KasetLyric · UniDic · tanpa server</span>
        <span className="label">
          Gaya visual terinspirasi estetika sci-fi industrial; tidak berafiliasi.
        </span>
      </footer>

      {catatanKamus ? (
        <p className="catatan-global" role="status">
          {catatanKamus}
        </p>
      ) : null}
      {catatanRomanisasi ? (
        <p className="catatan-global" role="status">
          {catatanRomanisasi}
        </p>
      ) : null}
    </>
  );
}
