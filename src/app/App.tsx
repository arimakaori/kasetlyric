import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { KepalaSitus } from "./KepalaSitus";
import { Beranda } from "./beranda/Beranda";
import { useRute } from "./useRute";
import type { Bahasa } from "../lib/i18n";
import { bacaBahasa, simpanBahasa } from "../lib/i18n";
import { PenyediaTeks, useTeks } from "../lib/i18n/konteks";
import type { FaseKamus } from "../lib/kamus/fase";
import type { Tema } from "../lib/tema";
import {
  bacaGrid,
  bacaTema,
  simpanGrid,
  simpanTema,
  terapkanGrid,
  terapkanTema,
} from "../lib/tema";
import type { Grid } from "../lib/tema";

/**
 * Halaman Jepang dipisah ke chunk sendiri: Worker, lindera-wasm, dan kamus 44 MB
 * hanya boleh dimuat di sana. Beranda dan halaman bahasa lain tidak pernah
 * menyentuhnya.
 */
const HalamanJepang = lazy(() =>
  import("./jepang/HalamanJepang").then((modul) => ({ default: modul.HalamanJepang })),
);

/** Template unduh-saja untuk Inggris. */
const HalamanBahasa = lazy(() =>
  import("./bahasa/HalamanBahasa").then((modul) => ({ default: modul.HalamanBahasa })),
);

/** Halaman Korea: mesin aturan bunyi, tanpa kamus dan tanpa Worker. */
const HalamanKorea = lazy(() =>
  import("./korea/HalamanKorea").then((modul) => ({ default: modul.HalamanKorea })),
);

/**
 * Halaman Mandarin: Worker sendiri dan data pinyin 3,3 MB. Chunk terpisah
 * supaya beranda, Inggris, dan Korea tidak pernah memuatnya.
 */
const HalamanMandarin = lazy(() =>
  import("./mandarin/HalamanMandarin").then((modul) => ({ default: modul.HalamanMandarin })),
);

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
      <Kerangka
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

interface KerangkaProps {
  bahasa: Bahasa;
  tema: Tema;
  grid: Grid;
  onPilihTema: (tema: Tema) => void;
  onPilihBahasa: (bahasa: Bahasa) => void;
  onPutarGrid: () => void;
}

/**
 * Kerangka situs: header, halaman aktif, footer.
 *
 * Rute dibaca dari hash, jadi tombol back/forward peramban bekerja tanpa
 * penanganan riwayat sendiri. Judul tab dan `<html lang>` mengikuti rute dan
 * bahasa antarmuka.
 */
function Kerangka({ bahasa, tema, grid, onPilihTema, onPilihBahasa, onPutarGrid }: KerangkaProps) {
  const { t } = useTeks();
  const rute = useRute();

  // Fase kamus dilaporkan halaman Jepang; header hanya menampilkannya di sana.
  const [faseKamus, setFaseKamus] = useState<FaseKamus>("belum");
  const laporFase = useCallback((fase: FaseKamus) => setFaseKamus(fase), []);

  useEffect(() => {
    document.documentElement.lang = bahasa;
    document.title =
      rute.halaman === "beranda"
        ? t.meta.berandaJudul
        : `${t.bahasa[rute.kode].nama} — ${t.meta.judul}`;

    const deskripsi = document.querySelector('meta[name="description"]');
    if (deskripsi) {
      deskripsi.setAttribute(
        "content",
        rute.halaman === "beranda" ? t.meta.berandaDeskripsi : t.meta.deskripsi,
      );
    }
  }, [bahasa, rute, t]);

  return (
    <>
      <KepalaSitus
        tema={tema}
        bahasa={bahasa}
        grid={grid}
        faseKamus={rute.halaman === "lagu" && rute.kode === "ja" ? faseKamus : null}
        onPilihTema={onPilihTema}
        onPilihBahasa={onPilihBahasa}
        onPutarGrid={onPutarGrid}
      />

      {rute.halaman === "beranda" ? (
        <Beranda />
      ) : (
        <Suspense
          fallback={
            <p className="halaman-memuat" role="status">
              {t.halaman.memuat}
            </p>
          }
        >
          {rute.kode === "ja" ? (
            <HalamanJepang onFaseKamus={laporFase} />
          ) : rute.kode === "ko" ? (
            <HalamanKorea />
          ) : rute.kode === "zh" ? (
            <HalamanMandarin />
          ) : (
            <HalamanBahasa kode={rute.kode} />
          )}
        </Suspense>
      )}

      <footer className="situs-kaki">
        <span className="label">{t.kaki.kiri}</span>
        <span className="label">{t.kaki.kanan}</span>
        <p className="label kaki-atribusi">
          <a href="https://cc-cedict.org/wiki/" target="_blank" rel="noreferrer">
            {t.kaki.atribusiCedict}
          </a>
          {" · "}
          <a href="https://www.unicode.org/charts/unihan.html" target="_blank" rel="noreferrer">
            {t.kaki.atribusiUnihan}
          </a>
        </p>
      </footer>
    </>
  );
}
