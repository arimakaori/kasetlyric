import { useCallback, useMemo, useRef, useState } from "react";
import dataPengecualian from "../../../data/overrides-korea.json";
import { Panel } from "../../components/Panel";
import { Tombol } from "../../components/Tombol";
import { PanelSumber } from "../../components/PanelSumber";
import type { PesanCari } from "../../components/PanelSumber";
import { PilihanGayaKorea } from "../../components/PilihanGayaKorea";
import { PilihanMode } from "../../components/PilihanMode";
import { JudulHalaman } from "../../components/JudulHalaman";
import { RemahBeranda } from "../../components/RemahBeranda";
import { PanelPratinjau } from "../PanelPratinjau";
import { PanelUnduh } from "../PanelUnduh";
import { useTersimpan } from "../gudang";
import { parseLrc } from "../../lib/lrc/parse";
import { rakitLrc } from "../../lib/keluaran";
import type { ModeKeluaran } from "../../lib/keluaran";
import { cariLirik, GalatLrclib } from "../../lib/lrclib";
import type { HasilLrclib } from "../../lib/lrclib";
import { bacaOpsiKorea, simpanOpsiKorea } from "../../lib/opsiKorea";
import type { OpsiKorea } from "../../lib/opsiKorea";
import { bacaPengecualian } from "../../lib/overrides";
import { buatRomanizerKorea } from "../../lib/romaji/korea";
import { jamak, isi } from "../../lib/i18n";
import { useTeks } from "../../lib/i18n/konteks";
import {
  NAMA_CADANGAN,
  NAMA_ZIP_ROMAJA,
  namaDariSuntingan,
  namaLrc,
  namaUnik,
  namaZip,
} from "../../lib/namaBerkas";
import { buatZip } from "../../lib/zip";
import type { EntriZip } from "../../lib/zip";
import type { DokumenLrc } from "../../lib/tipe";

const DOKUMEN_KOSONG: DokumenLrc = { metadata: [], baris: [] };

/** Mesin Korea berjalan langsung di UI: tanpa kamus, tanpa Worker. */
const mesin = buatRomanizerKorea(bacaPengecualian(dataPengecualian));

/** Asal lirik aktif, dipakai untuk menyusun nama berkas otomatis. */
interface Sumber {
  judul: string;
  artis: string;
  /** Nama berkas unggahan tanpa akhiran, bila lirik datang dari unggahan. */
  berkas: string;
}

/** Catatan status yang disimpan sebagai data, diterjemahkan saat dirender. */
type Catatan =
  | { jenis: "memproses"; n: number }
  | { jenis: "zipSelesai"; n: number }
  | { jenis: "tanpaBaris" }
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

/**
 * Halaman Korea: romanisasi Revised Romanization penuh.
 *
 * Alurnya sama dengan halaman Jepang, tapi tidak ada kamus dan tidak ada
 * Worker: mesin Korea hanya tabel aturan bunyi, jadi hasilnya langsung.
 * Seluruh state disimpan di gudang tab, jadi hasil tidak hilang saat pindah
 * rute.
 */
export function HalamanKorea() {
  const { t, bahasa } = useTeks();

  const [opsi, setOpsi] = useState<OpsiKorea>(() => bacaOpsiKorea());
  const [dokumen, setDokumen] = useTersimpan<DokumenLrc>("ko:dokumen", DOKUMEN_KOSONG);
  const [aktif, setAktif] = useTersimpan<number | null>("ko:aktif", null);
  const [mode, setMode] = useTersimpan<ModeKeluaran>("ko:mode", "romaji");
  const [catatan, setCatatan] = useTersimpan<Catatan | null>("ko:catatan", null);
  const [hasilCari, setHasilCari] = useTersimpan<HasilLrclib[]>("ko:hasil", []);
  const [galatCari, setGalatCari] = useTersimpan<GalatPencarian | null>("ko:galatCari", null);
  const [sumber, setSumber] = useTersimpan<Sumber | null>("ko:sumber", null);
  const [suntingan, setSuntingan] = useTersimpan<string | null>("ko:suntingan", null);
  const [sedangCari, setSedangCari] = useState(false);
  const pembatalCari = useRef<AbortController | null>(null);

  const ubahOpsi = useCallback((baru: OpsiKorea) => {
    setOpsi(baru);
    simpanOpsiKorea(baru);
  }, []);

  const muatDokumen = useCallback(
    (teks: string, asal: Sumber | null) => {
      const hasil = parseLrc(teks);
      setDokumen(hasil);
      setAktif(hasil.baris.length > 0 ? 0 : null);
      setCatatan(null);
      setSumber(asal);
      setSuntingan(null);
    },
    [setAktif, setCatatan, setDokumen, setSumber, setSuntingan],
  );

  const namaSumber = useMemo(
    () => ({
      judul: (sumber?.judul || cariMeta(dokumen, "ti")).trim(),
      artis: (sumber?.artis || cariMeta(dokumen, "ar")).trim(),
      berkas: sumber?.berkas?.trim() ?? "",
    }),
    [dokumen, sumber],
  );

  /**
   * Nama berkas otomatis: `Judul - Artis.lrc`, dengan judul dan artis
   * diromankan lebih dulu. Bila romanisasi kosong, aksara aslinya dipakai.
   */
  const namaOtomatis = useMemo(() => {
    const { judul, artis, berkas } = namaSumber;
    const cadangan = berkas || NAMA_CADANGAN;
    if (judul.length === 0 && artis.length === 0) return namaLrc("", "", cadangan);

    const judulRomaji = judul.length > 0 ? mesin.romanisasi(judul, opsi).teks : "";
    const artisRomaji = artis.length > 0 ? mesin.romanisasi(artis, opsi).teks : "";
    return namaLrc(judulRomaji || judul, artisRomaji || artis, cadangan);
  }, [namaSumber, opsi]);

  const nilaiNama = suntingan ?? namaOtomatis;
  const ubahNama = useCallback(
    (nilai: string) => setSuntingan(nilai.length > 0 ? nilai : null),
    [setSuntingan],
  );
  const namaUnduhan =
    suntingan && suntingan.trim().length > 0 ? namaDariSuntingan(suntingan) : namaOtomatis;

  const tanganiBerkas = useCallback(
    async (berkas: File[]) => {
      if (berkas.length === 0) return;

      if (berkas.length === 1) {
        const satu = berkas[0]!;
        muatDokumen(await satu.text(), {
          judul: "",
          artis: "",
          berkas: satu.name.replace(/\.lrc$/i, ""),
        });
        return;
      }

      setCatatan({ jenis: "memproses", n: berkas.length });

      try {
        const daftar = await Promise.all(
          berkas.map(async (f) => ({ nama: f.name, dok: parseLrc(await f.text()) })),
        );

        const dipakai = new Set<string>();
        const entri: EntriZip[] = daftar.map(({ nama, dok }) => {
          const judul = cariMeta(dok, "ti");
          const artis = cariMeta(dok, "ar");
          const cadangan = nama.replace(/\.lrc$/i, "");

          const baris = dok.baris.map((b) => {
            if (b.asli.trim().length === 0) return b;
            const romaji = mesin.romanisasi(b.asli, opsi).teks;
            return { ...b, romaji, status: romaji.trim().length > 0 ? "siap" : "lewat" } as const;
          });

          const namaBerkas = namaLrc(
            judul.length > 0 ? mesin.romanisasi(judul, opsi).teks || judul : "",
            artis.length > 0 ? mesin.romanisasi(artis, opsi).teks || artis : "",
            cadangan,
          );

          return {
            nama: namaUnik(namaBerkas, dipakai),
            isi: new TextEncoder().encode(rakitLrc({ ...dok, baris }, mode)),
          };
        });

        unduhZip(NAMA_ZIP_ROMAJA, entri);
        setCatatan({ jenis: "zipSelesai", n: entri.length });
      } catch (galatBerkas: unknown) {
        if (import.meta.env.DEV) console.warn("[berkas]", galatBerkas);
        setCatatan({ jenis: "tanpaBaris" });
      }
    },
    [mode, muatDokumen, opsi, setCatatan],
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

  const jalankanRomanisasi = useCallback(() => {
    const target = dokumen.baris
      .map((baris, indeks) => ({ baris, indeks }))
      .filter(({ baris }) => baris.asli.trim().length > 0);

    if (target.length === 0) {
      setCatatan({ jenis: "tanpaBaris" });
      return;
    }

    setCatatan(null);

    try {
      setDokumen((lama) => {
        const baris = [...lama.baris];
        for (const { indeks, baris: asal } of target) {
          const romaji = mesin.romanisasi(asal.asli, opsi).teks;
          baris[indeks] = {
            ...asal,
            romaji,
            status: romaji.trim().length > 0 ? "siap" : "lewat",
          };
        }
        return { ...lama, baris };
      });
    } catch (galatJalan: unknown) {
      if (import.meta.env.DEV) console.warn("[romanisasi]", galatJalan);
      setCatatan({ jenis: "tanpaBaris" });
    }
  }, [dokumen, opsi, setCatatan, setDokumen]);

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
      muatDokumen(teksLirik, { judul: hasil.judul, artis: hasil.artis, berkas: "" });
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

  const bisaRomanisasi = dokumen.baris.length > 0;

  const unduhLrc = useCallback(() => {
    unduhTeks(namaUnduhan, rakitLrc(dokumen, mode));
  }, [dokumen, mode, namaUnduhan]);

  const unduhSatuZip = useCallback(() => {
    unduhZip(namaZip(namaUnduhan), [
      { nama: namaUnduhan, isi: new TextEncoder().encode(rakitLrc(dokumen, mode)) },
    ]);
  }, [dokumen, mode, namaUnduhan]);

  const pesanCari = useMemo<PesanCari | null>(() => {
    if (!galatCari) return null;
    if (galatCari.jenis === "kosong") return { teks: t.catatan.cariKosong, galat: true };
    return { teks: isi(t.galat[galatCari.galat.kode], galatCari.galat.nilai), galat: true };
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
    }
  }, [catatan, bahasa, t]);

  return (
    <>
      <div className="kepala-halaman">
        <RemahBeranda />
        <JudulHalaman kecil>{t.bahasa.ko.nama}</JudulHalaman>
      </div>

      <main className="tata-letak">
        <div className="kolom kolom-kiri">
          <PanelSumber
            onCari={(kueri) => {
              void cari(kueri);
            }}
            sedangCari={sedangCari}
            hasilCari={hasilCari}
            pesanCari={pesanCari}
            onPilihHasil={pilihHasil}
            onBerkas={(berkas) => {
              void tanganiBerkas(berkas);
            }}
            onTempel={(teks) => muatDokumen(teks, null)}
            aksi={
              <Tombol varian="utama" lebar onClick={jalankanRomanisasi} disabled={!bisaRomanisasi}>
                {t.unggah.romanisasi}
              </Tombol>
            }
          />

          <Panel nomor="01.1" judul={t.seksi.opsiGaya} id="seksi-opsi">
            <PilihanGayaKorea opsi={opsi} onUbah={ubahOpsi} />
          </Panel>
        </div>

        <PanelPratinjau
          baris={dokumen.baris}
          aktif={aktif}
          onUbahBaris={ubahBaris}
          onPilihBaris={setAktif}
          onPilihSumber={() => {
            document.getElementById("seksi-unggah")?.scrollIntoView({ block: "start" });
            document.getElementById("tempel-lrc")?.focus();
          }}
          kode="ko"
        />

        <PanelUnduh
          bisaUnduh={adaHasil}
          onUnduhLrc={unduhLrc}
          onUnduhZip={unduhSatuZip}
          nilaiNama={nilaiNama}
          onUbahNama={ubahNama}
          bagianMode={<PilihanMode kode="ko" mode={mode} onUbah={setMode} />}
          catatanTambah={t.halaman.koreaBatas}
        />
      </main>

      {catatanTeks ? (
        <p className="catatan-global" role="status">
          {catatanTeks}
        </p>
      ) : null}
    </>
  );
}
