import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Panel } from "../../components/Panel";
import { Tombol } from "../../components/Tombol";
import { PanelSumber } from "../../components/PanelSumber";
import type { PesanCari } from "../../components/PanelSumber";
import { PilihanGaya } from "../../components/PilihanGaya";
import { PilihanMode } from "../../components/PilihanMode";
import { StatusKamus } from "../../components/StatusKamus";
import { JudulHalaman } from "../../components/JudulHalaman";
import { RemahBeranda } from "../../components/RemahBeranda";
import { PanelPratinjau } from "../PanelPratinjau";
import { PanelUnduh } from "../PanelUnduh";
import { useRomanisasi } from "../useRomanisasi";
import { useTersimpan } from "../gudang";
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
import {
  NAMA_CADANGAN,
  NAMA_ZIP_ROMAJI,
  namaDariSuntingan,
  namaLrc,
  namaUnik,
  namaZip,
} from "../../lib/namaBerkas";
import { buatZip } from "../../lib/zip";
import type { EntriZip } from "../../lib/zip";
import type { DokumenLrc } from "../../lib/tipe";

const DOKUMEN_KOSONG: DokumenLrc = { metadata: [], baris: [] };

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
  const [sumber, setSumber] = useTersimpan<Sumber | null>("ja:sumber", null);
  const [suntingan, setSuntingan] = useTersimpan<string | null>("ja:suntingan", null);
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

  /** Romanisasi daftar teks, mengembalikan hasil sejajar indeks. */
  const romanisasiTeks = useCallback(
    async (daftar: string[]): Promise<string[]> => {
      if (daftar.length === 0) return [];
      return romanisasi(daftar, opsi);
    },
    [opsi, romanisasi],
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
   * Nama berkas otomatis: `Judul - Artis.lrc`.
   *
   * Judul dan artis diromankan lebih dulu bila kamus siap; bila romanisasi gagal
   * atau belum siap, aksara aslinya yang dipakai. Unduhan tidak boleh gagal
   * hanya karena nama.
   */
  const [namaOtomatis, setNamaOtomatis] = useState(() => namaLrc("", "", NAMA_CADANGAN));

  useEffect(() => {
    let batal = false;
    const { judul, artis, berkas } = namaSumber;
    const cadangan = berkas || NAMA_CADANGAN;
    const pasang = (nama: string) => {
      if (!batal) setNamaOtomatis(nama);
    };

    if (judul.length === 0 && artis.length === 0) {
      pasang(namaLrc("", "", cadangan));
      return;
    }

    const apaAdanya = namaLrc(judul, artis, cadangan);
    if (fase !== "siap") {
      pasang(apaAdanya);
      return;
    }

    void (async () => {
      try {
        const daftar = [judul, artis].filter((x) => x.length > 0);
        const hasil = await romanisasiTeks(daftar);
        let urutan = 0;
        const judulRomaji = judul.length > 0 ? (hasil[urutan++] ?? "") : "";
        const artisRomaji = artis.length > 0 ? (hasil[urutan++] ?? "") : "";
        pasang(namaLrc(judulRomaji || judul, artisRomaji || artis, cadangan));
      } catch (galatNama: unknown) {
        if (import.meta.env.DEV) console.warn("[nama]", galatNama);
        pasang(apaAdanya);
      }
    })();

    return () => {
      batal = true;
    };
  }, [fase, namaSumber, romanisasiTeks]);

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

        unduhZip(NAMA_ZIP_ROMAJI, entri);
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

  const bisaRomanisasi = fase === "siap" && dokumen.baris.length > 0 && !sibuk;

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
      case "tungguKamus":
        return t.catatan.tungguKamus;
    }
  }, [catatan, bahasa, t]);

  return (
    <>
      <div className="kepala-halaman">
        <RemahBeranda />
        <JudulHalaman kecil>{t.bahasa.ja.nama}</JudulHalaman>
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
              <Tombol
                varian="utama"
                lebar
                onClick={() => {
                  void jalankanRomanisasi();
                }}
                disabled={!bisaRomanisasi}
                title={bisaRomanisasi ? undefined : t.kamus.perluKamus}
              >
                {t.unggah.romanisasi}
              </Tombol>
            }
          />

          <Panel nomor="01.1" judul={t.seksi.opsiGaya} id="seksi-opsi">
            <PilihanGaya opsi={opsi} onUbah={ubahOpsi} />
          </Panel>

          <Panel nomor="01.2" judul={t.seksi.kamus} id="seksi-kamus">
            <StatusKamus
              fase={fase}
              terunduh={terunduh}
              total={total}
              onUnduh={unduh}
              onNanti={() => setCatatan({ jenis: "tungguKamus" })}
              onCobaLagi={cobaLagi}
            />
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
          kode="ja"
        />

        <PanelUnduh
          bisaUnduh={adaHasil}
          onUnduhLrc={unduhLrc}
          onUnduhZip={unduhSatuZip}
          nilaiNama={nilaiNama}
          onUbahNama={ubahNama}
          bagianMode={<PilihanMode mode={mode} onUbah={setMode} />}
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
