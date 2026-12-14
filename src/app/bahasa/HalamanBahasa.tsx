import { useCallback, useMemo, useRef, useState } from "react";
import { PanelSumber } from "../../components/PanelSumber";
import type { PesanCari } from "../../components/PanelSumber";
import { PratinjauTeks } from "../../components/PratinjauTeks";
import { JudulHalaman } from "../../components/JudulHalaman";
import { PanelUnduh } from "../PanelUnduh";
import { useTersimpan } from "../gudang";
import { parseLrc } from "../../lib/lrc/parse";
import { cariLirik, GalatLrclib } from "../../lib/lrclib";
import type { HasilLrclib } from "../../lib/lrclib";
import { hanyaSinkron, punyaWaktu } from "../../lib/lirikSinkron";
import { jamak, isi } from "../../lib/i18n";
import { useTeks } from "../../lib/i18n/konteks";
import {
  NAMA_CADANGAN,
  NAMA_ZIP_LIRIK,
  namaDariSuntingan,
  namaLrc,
  namaUnik,
  namaZip,
} from "../../lib/namaBerkas";
import { buatZip } from "../../lib/zip";
import type { EntriZip } from "../../lib/zip";
import type { KodeLagu } from "../../lib/rute";

/** Bahasa yang memakai template unduh-saja. */
export type KodeBahasa = Exclude<KodeLagu, "ja">;

/** Asal lirik aktif, dipakai untuk menyusun nama berkas otomatis. */
interface Sumber {
  judul: string;
  artis: string;
  /** Nama berkas unggahan tanpa akhiran, bila lirik datang dari unggahan. */
  berkas: string;
}

type GalatPencarian = { jenis: "kode"; galat: GalatLrclib } | { jenis: "kosong" };

function cariMeta(teks: string, kunci: string): string {
  for (const baris of teks.split(/\r?\n/)) {
    const cocok = /^\[([A-Za-z][A-Za-z0-9_-]*):(.*)\]$/.exec(baris.trim());
    if (cocok && cocok[1]!.toLowerCase() === kunci) return cocok[2]!.trim();
  }
  return "";
}

function unduhBlob(nama: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = nama;
  tautan.click();
  URL.revokeObjectURL(url);
}

interface HalamanBahasaProps {
  kode: KodeBahasa;
}

/**
 * Halaman Mandarin, Korea, dan Inggris.
 *
 * Satu template, satu perilaku: cari lirik bersinkron di LRCLIB atau unggah
 * .lrc, lalu unduh isinya apa adanya. Tidak ada Worker, tidak ada romanisasi,
 * dan tidak ada penyaringan bahasa â€” LRCLIB sendiri tidak menyaringnya.
 */
export function HalamanBahasa({ kode }: HalamanBahasaProps) {
  const { t, bahasa } = useTeks();

  const [mentah, setMentah] = useTersimpan<Uint8Array | null>(`${kode}:mentah`, null);
  const [sumber, setSumber] = useTersimpan<Sumber | null>(`${kode}:sumber`, null);
  const [suntingan, setSuntingan] = useTersimpan<string | null>(`${kode}:suntingan`, null);
  const [hasilCari, setHasilCari] = useTersimpan<HasilLrclib[]>(`${kode}:hasil`, []);
  const [galatCari, setGalatCari] = useTersimpan<GalatPencarian | null>(`${kode}:galatCari`, null);
  const [catatan, setCatatan] = useTersimpan<string | null>(`${kode}:catatan`, null);
  const [sedangCari, setSedangCari] = useState(false);
  const pembatalCari = useRef<AbortController | null>(null);

  const teks = useMemo(() => (mentah ? new TextDecoder("utf-8").decode(mentah) : ""), [mentah]);
  const dokumen = useMemo(() => parseLrc(teks), [teks]);
  const punyaWaktuDokumen = useMemo(() => punyaWaktu(dokumen), [dokumen]);

  const muat = useCallback(
    (isi: Uint8Array, asal: Sumber | null) => {
      setMentah(isi);
      setSumber(asal);
      setSuntingan(null);
      setCatatan(null);
    },
    [setCatatan, setMentah, setSumber, setSuntingan],
  );

  const namaSumber = useMemo(
    () => ({
      judul: (sumber?.judul || cariMeta(teks, "ti")).trim(),
      artis: (sumber?.artis || cariMeta(teks, "ar")).trim(),
      berkas: sumber?.berkas?.trim() ?? "",
    }),
    [sumber, teks],
  );

  const namaOtomatis = useMemo(
    () => namaLrc(namaSumber.judul, namaSumber.artis, namaSumber.berkas || NAMA_CADANGAN),
    [namaSumber],
  );

  const nilaiNama = suntingan ?? namaOtomatis;
  const ubahNama = useCallback(
    (nilai: string) => setSuntingan(nilai.length > 0 ? nilai : null),
    [setSuntingan],
  );
  const namaUnduhan =
    suntingan && suntingan.trim().length > 0 ? namaDariSuntingan(suntingan) : namaOtomatis;

  const cari = useCallback(
    async (kueri: string) => {
      pembatalCari.current?.abort();
      const pembatal = new AbortController();
      pembatalCari.current = pembatal;

      setSedangCari(true);
      setGalatCari(null);

      try {
        const semua = await cariLirik(kueri, pembatal.signal);
        if (pembatal.signal.aborted) return;

        // Hanya lirik bersinkron yang ditawarkan: tanpa timestamp, lirik tidak
        // bergulir di pemutar musik.
        const sinkron = hanyaSinkron(semua);
        setHasilCari(sinkron);
        if (sinkron.length === 0) setGalatCari({ jenis: "kosong" });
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
      const lirik = hasil.lirikSinkron ?? "";
      muat(new TextEncoder().encode(lirik), {
        judul: hasil.judul,
        artis: hasil.artis,
        berkas: "",
      });
      setHasilCari([]);
      setCatatan(isi(t.catatan.dimuat, { judul: hasil.judul, artis: hasil.artis }));
    },
    [muat, setCatatan, setHasilCari, t],
  );

  const tanganiBerkas = useCallback(
    async (berkas: File[]) => {
      if (berkas.length === 0) return;

      if (berkas.length === 1) {
        const satu = berkas[0]!;
        const isi = new Uint8Array(await satu.arrayBuffer());
        muat(isi, { judul: "", artis: "", berkas: satu.name.replace(/\.lrc$/i, "") });
        return;
      }

      setCatatan(jamak(berkas.length, bahasa, t.catatan.memproses));

      try {
        const daftar = await Promise.all(
          berkas.map(async (f) => {
            const isi = new Uint8Array(await f.arrayBuffer());
            return {
              nama: f.name,
              isi,
              teks: new TextDecoder("utf-8").decode(isi),
            };
          }),
        );

        const dipakai = new Set<string>();
        const entri: EntriZip[] = daftar.map(({ nama, isi, teks: isiTeks }) => {
          const judul = cariMeta(isiTeks, "ti");
          const artis = cariMeta(isiTeks, "ar");
          const cadangan = nama.replace(/\.lrc$/i, "");
          return { nama: namaUnik(namaLrc(judul, artis, cadangan), dipakai), isi };
        });

        unduhBlob(
          NAMA_ZIP_LIRIK,
          new Blob([buatZip(entri) as BlobPart], { type: "application/zip" }),
        );
        setCatatan(jamak(entri.length, bahasa, t.catatan.zipSelesai));
      } catch (galatBerkas: unknown) {
        if (import.meta.env.DEV) console.warn("[berkas]", galatBerkas);
        setCatatan(t.catatan.tanpaBaris);
      }
    },
    [bahasa, muat, setCatatan, t],
  );

  const bisaUnduh = mentah !== null && dokumen.baris.length > 0 && punyaWaktuDokumen;

  const unduhLrc = useCallback(() => {
    if (!mentah) return;
    unduhBlob(namaUnduhan, new Blob([mentah as BlobPart], { type: "text/plain;charset=utf-8" }));
  }, [mentah, namaUnduhan]);

  const unduhSatuZip = useCallback(() => {
    if (!mentah) return;
    const entri: EntriZip[] = [{ nama: namaUnduhan, isi: mentah }];
    unduhBlob(
      namaZip(namaUnduhan),
      new Blob([buatZip(entri) as BlobPart], { type: "application/zip" }),
    );
  }, [mentah, namaUnduhan]);

  const pesanCari = useMemo<PesanCari | null>(() => {
    if (!galatCari) return null;
    if (galatCari.jenis === "kosong") return { teks: t.halaman.tanpaSinkron, galat: false };
    return { teks: isi(t.galat[galatCari.galat.kode], galatCari.galat.nilai), galat: true };
  }, [galatCari, t]);

  return (
    <>
      <div className="kepala-halaman">
        <a className="remah" href="#/">
          â† {t.halaman.beranda}
        </a>
        <JudulHalaman kecil>{t.bahasa[kode].nama}</JudulHalaman>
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
            onTempel={(nilai) => muat(new TextEncoder().encode(nilai), null)}
            infoTambahan={t.halaman.cariPetunjuk}
          />
        </div>

        <PratinjauTeks
          baris={dokumen.baris}
          punyaWaktu={punyaWaktuDokumen}
          onPilihSumber={() => {
            document.getElementById("seksi-unggah")?.scrollIntoView({ block: "start" });
            document.getElementById("tempel-lrc")?.focus();
          }}
        />

        <PanelUnduh
          bisaUnduh={bisaUnduh}
          onUnduhLrc={unduhLrc}
          onUnduhZip={unduhSatuZip}
          nilaiNama={nilaiNama}
          onUbahNama={ubahNama}
          catatanTambah={t.halaman.hanyaUnduh}
          catatanLatin={false}
        />
      </main>

      {catatan ? (
        <p className="catatan-global" role="status">
          {catatan}
        </p>
      ) : null}
    </>
  );
}
