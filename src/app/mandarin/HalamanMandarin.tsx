import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Panel } from "../../components/Panel";
import { Tombol } from "../../components/Tombol";
import { PanelSumber } from "../../components/PanelSumber";
import type { PesanCari } from "../../components/PanelSumber";
import { PilihanMode } from "../../components/PilihanMode";
import { JudulHalaman } from "../../components/JudulHalaman";
import { RemahBeranda } from "../../components/RemahBeranda";
import { PanelPratinjau } from "../PanelPratinjau";
import { PanelUnduh } from "../PanelUnduh";
import { useMandarin } from "../useMandarin";
import { useTersimpan } from "../gudang";
import { KonfirmasiData } from "./KonfirmasiData";
import { PilihanGayaMandarin } from "./PilihanGayaMandarin";
import { StatusData } from "./StatusData";
import { parseLrc } from "../../lib/lrc/parse";
import { rakitLrc } from "../../lib/keluaran";
import type { ModeKeluaran } from "../../lib/keluaran";
import { cariLirik, GalatLrclib } from "../../lib/lrclib";
import type { HasilLrclib } from "../../lib/lrclib";
import { KUNCI_GALAT_MANDARIN } from "../../lib/mandarin/pesan";
import { bacaOpsiMandarin, simpanOpsiMandarin } from "../../lib/opsiMandarin";
import type { OpsiMandarin } from "../../lib/opsiMandarin";
import { jamak, isi } from "../../lib/i18n";
import { useTeks } from "../../lib/i18n/konteks";
import {
  NAMA_CADANGAN,
  NAMA_ZIP_PINYIN,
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
  | { jenis: "gagalData" }
  | { jenis: "tungguData" }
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
 * Halaman Mandarin: romanisasi Hanyu Pinyin penuh.
 *
 * Alurnya seperti halaman Jepang (mesin di Worker, karena data 3,3 MB), tetapi
 * unduhannya tidak pernah otomatis: berkas data baru diambil setelah pengguna
 * menekan Romanisasi dan menyetujui dialog ukuran. Setelah tersimpan di Cache
 * Storage, kunjungan berikutnya langsung memakai salinan lokal tanpa dialog.
 *
 * Seluruh state disimpan di gudang tab dengan awalan `zh:`, jadi hasil tidak
 * hilang saat pindah rute.
 */
export function HalamanMandarin() {
  const { t, bahasa } = useTeks();
  const { fase, terunduh, total, ukur, galat, diperiksa, muat, romanisasi } = useMandarin();

  const [opsi, setOpsi] = useState<OpsiMandarin>(() => bacaOpsiMandarin());
  const [dokumen, setDokumen] = useTersimpan<DokumenLrc>("zh:dokumen", DOKUMEN_KOSONG);
  const [aktif, setAktif] = useTersimpan<number | null>("zh:aktif", null);
  const [mode, setMode] = useTersimpan<ModeKeluaran>("zh:mode", "romaji");
  const [catatan, setCatatan] = useTersimpan<Catatan | null>("zh:catatan", null);
  const [hasilCari, setHasilCari] = useTersimpan<HasilLrclib[]>("zh:hasil", []);
  const [galatCari, setGalatCari] = useTersimpan<GalatPencarian | null>("zh:galatCari", null);
  const [sumber, setSumber] = useTersimpan<Sumber | null>("zh:sumber", null);
  const [suntingan, setSuntingan] = useTersimpan<string | null>("zh:suntingan", null);
  const [namaPinyin, setNamaPinyin] = useTersimpan<{ judul: string; artis: string } | null>(
    "zh:namaPinyin",
    null,
  );
  const [dialog, setDialog] = useState(false);
  const [sedangCari, setSedangCari] = useState(false);

  const pembatalCari = useRef<AbortController | null>(null);
  const sedangJalan = useRef(false);
  const tertunda = useRef<(() => void) | null>(null);

  const ubahOpsi = useCallback((baru: OpsiMandarin) => {
    setOpsi(baru);
    simpanOpsiMandarin(baru);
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
   * Nama berkas selalu tanpa tanda nada: huruf berdiakritik aman di Windows,
   * tetapi menyulitkan pencarian dan pemutar yang lebih tua. Gaya nada di panel
   * opsi tetap berlaku untuk isi lirik.
   */
  const opsiNama = useMemo<OpsiMandarin>(() => ({ ...opsi, gayaNada: "tanpa" }), [opsi]);

  // Judul dan artis diromankan lebih dulu, lewat Worker yang sama. Efek ini
  // menunggu data siap, jadi tidak ada unduhan yang dipicu oleh perubahan nama.
  useEffect(() => {
    if (fase !== "siap") return;

    const { judul, artis } = namaSumber;
    if (judul.length === 0 && artis.length === 0) {
      setNamaPinyin({ judul: "", artis: "" });
      return;
    }

    let batal = false;
    void romanisasi([judul, artis], opsiNama)
      .then(([j, a]) => {
        if (!batal) setNamaPinyin({ judul: j ?? "", artis: a ?? "" });
      })
      .catch(() => {
        // Nama jatuh ke teks asli; romanisasi isi lirik tetap jalan.
      });

    return () => {
      batal = true;
    };
  }, [fase, namaSumber, opsiNama, romanisasi, setNamaPinyin]);

  const namaOtomatis = useMemo(() => {
    const { judul, artis, berkas } = namaSumber;
    const cadangan = berkas || NAMA_CADANGAN;
    const judulAkhir = namaPinyin?.judul || judul;
    const artisAkhir = namaPinyin?.artis || artis;
    return namaLrc(judulAkhir, artisAkhir, cadangan);
  }, [namaPinyin, namaSumber]);

  const nilaiNama = suntingan ?? namaOtomatis;
  const ubahNama = useCallback(
    (nilai: string) => setSuntingan(nilai.length > 0 ? nilai : null),
    [setSuntingan],
  );
  const namaUnduhan =
    suntingan && suntingan.trim().length > 0 ? namaDariSuntingan(suntingan) : namaOtomatis;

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

  /** Romanisasi dokumen aktif; menunggu data siap lebih dulu bila perlu. */
  const jalankan = useCallback(async () => {
    if (sedangJalan.current) return;

    const target = dokumen.baris
      .map((baris, indeks) => ({ baris, indeks }))
      .filter(({ baris }) => baris.asli.trim().length > 0);

    if (target.length === 0) {
      setCatatan({ jenis: "tanpaBaris" });
      return;
    }

    sedangJalan.current = true;
    setCatatan(null);

    try {
      await muat();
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
    } catch (galatJalan: unknown) {
      if (import.meta.env.DEV) console.warn("[mandarin]", galatJalan);
      setCatatan({ jenis: "gagalData" });
    } finally {
      sedangJalan.current = false;
    }
  }, [dokumen, muat, opsi, romanisasi, setCatatan, setDokumen]);

  /**
   * Satu pintu untuk "jalankan sesuatu yang butuh data".
   *
   * Bila data belum pernah diunduh, dialog ukuran muncul dulu; aksinya disimpan
   * di ref dan dijalankan setelah pengguna menyetujui. Bila data sudah ada di
   * perangkat, tidak ada dialog sama sekali.
   */
  const denganData = useCallback(
    (aksi: () => void) => {
      if (fase === "belum") {
        tertunda.current = aksi;
        setDialog(true);
        return;
      }
      aksi();
    },
    [fase],
  );

  const mintaRomanisasi = useCallback(() => {
    denganData(() => {
      void jalankan();
    });
  }, [denganData, jalankan]);

  const setujuiData = useCallback(() => {
    setDialog(false);
    const aksi = tertunda.current;
    tertunda.current = null;
    aksi?.();
  }, []);

  const batalData = useCallback(() => {
    setDialog(false);
    tertunda.current = null;
    setCatatan({ jenis: "tungguData" });
  }, [setCatatan]);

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
        const entri: EntriZip[] = [];

        for (const { nama, dok } of daftar) {
          const judul = cariMeta(dok, "ti");
          const artis = cariMeta(dok, "ar");
          const cadangan = nama.replace(/\.lrc$/i, "");
          const isi = dok.baris.map((b) => (b.asli.trim().length > 0 ? b.asli : ""));
          const hasil = await romanisasi(isi, opsi);

          const baris = dok.baris.map((b, i) => {
            const romaji = hasil[i] ?? "";
            if (b.asli.trim().length === 0) return b;
            return {
              ...b,
              romaji,
              status: romaji.trim().length > 0 ? ("siap" as const) : ("lewat" as const),
            };
          });

          const [judulPinyin, artisPinyin] = await romanisasi([judul, artis], opsiNama);
          const namaBerkas = namaLrc(judulPinyin || judul, artisPinyin || artis, cadangan);

          entri.push({
            nama: namaUnik(namaBerkas, dipakai),
            isi: new TextEncoder().encode(rakitLrc({ ...dok, baris }, mode)),
          });
        }

        unduhZip(NAMA_ZIP_PINYIN, entri);
        setCatatan({ jenis: "zipSelesai", n: entri.length });
      } catch (galatBerkas: unknown) {
        if (import.meta.env.DEV) console.warn("[berkas]", galatBerkas);
        setCatatan({ jenis: "gagalData" });
      }
    },
    [mode, muatDokumen, opsi, opsiNama, romanisasi, setCatatan],
  );

  const terimaBerkas = useCallback(
    (berkas: File[]) => {
      if (berkas.length <= 1) {
        void tanganiBerkas(berkas);
        return;
      }
      denganData(() => {
        void (async () => {
          try {
            await muat();
          } catch {
            return;
          }
          void tanganiBerkas(berkas);
        })();
      });
    },
    [denganData, muat, tanganiBerkas],
  );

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

  // `diperiksa` menahan tombol sampai Worker melaporkan status cache pertama.
  // Tanpa itu, klik di kunjungan kedua bisa mendahului status dan memunculkan
  // dialog padahal datanya sudah tersimpan.
  const bisaRomanisasi = dokumen.baris.length > 0 && diperiksa;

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
      case "gagalData":
        return t.catatan.gagalData;
      case "tungguData":
        return t.catatan.tungguData;
    }
  }, [catatan, bahasa, t]);

  return (
    <>
      <div className="kepala-halaman">
        <RemahBeranda />
        <JudulHalaman kecil>{t.bahasa.zh.nama}</JudulHalaman>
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
            onBerkas={terimaBerkas}
            onTempel={(teks) => muatDokumen(teks, null)}
            aksi={
              <Tombol varian="utama" lebar onClick={mintaRomanisasi} disabled={!bisaRomanisasi}>
                {t.unggah.romanisasi}
              </Tombol>
            }
          />

          <Panel nomor="01.1" judul={t.seksi.opsiGaya} id="seksi-opsi">
            <PilihanGayaMandarin opsi={opsi} onUbah={ubahOpsi} />
          </Panel>

          <Panel nomor="01.2" judul={t.seksi.data} id="seksi-data">
            <StatusData fase={fase} terunduh={terunduh} total={total} ukur={ukur} />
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
          kode="zh"
        />

        <PanelUnduh
          bisaUnduh={adaHasil}
          onUnduhLrc={unduhLrc}
          onUnduhZip={unduhSatuZip}
          nilaiNama={nilaiNama}
          onUbahNama={ubahNama}
          bagianMode={<PilihanMode kode="zh" mode={mode} onUbah={setMode} />}
          catatanTambah={t.halaman.mandarinBatas}
        />
      </main>

      {dialog ? <KonfirmasiData onSetuju={setujuiData} onBatal={batalData} /> : null}

      {galat ? (
        <p className="catatan-global" role="alert">
          {t.galat[KUNCI_GALAT_MANDARIN[galat]]}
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
