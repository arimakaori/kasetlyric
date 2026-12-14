import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Panel } from "./Panel";
import { Tombol } from "./Tombol";
import { useTeks } from "../lib/i18n/konteks";
import type { HasilLrclib } from "../lib/lrclib";

/** Pesan di bawah kolom cari: galat sungguhan atau catatan biasa. */
export interface PesanCari {
  teks: string;
  galat: boolean;
}

interface PanelSumberProps {
  onCari: (kueri: string) => void;
  sedangCari: boolean;
  hasilCari: HasilLrclib[];
  pesanCari: PesanCari | null;
  onPilihHasil: (hasil: HasilLrclib) => void;
  onBerkas: (berkas: File[]) => void;
  onTempel: (teks: string) => void;
  /** Kalimat bantu tambahan di bawah kolom cari, mis. catatan bahasa. */
  infoTambahan?: string;
  /** Tombol tambahan di dasar panel, mis. "Romanisasi" di halaman Jepang. */
  aksi?: ReactNode;
}

function formatDurasi(detik: number, kosong: string): string {
  if (!Number.isFinite(detik) || detik <= 0) return kosong;
  const menit = Math.floor(detik / 60);
  const sisa = Math.floor(detik % 60);
  return `${menit}:${String(sisa).padStart(2, "0")}`;
}

/**
 * Panel 01 bersama: cari di LRCLIB, unggah .lrc, atau tempel teks.
 *
 * Halaman Jepang menambah tombol romanisasi lewat `aksi`; halaman bahasa lain
 * memakai panel ini apa adanya.
 */
export function PanelSumber({
  onCari,
  sedangCari,
  hasilCari,
  pesanCari,
  onPilihHasil,
  onBerkas,
  onTempel,
  infoTambahan,
  aksi,
}: PanelSumberProps) {
  const { t } = useTeks();
  const inputBerkas = useRef<HTMLInputElement>(null);
  const [kueri, setKueri] = useState("");

  const cari = () => {
    if (kueri.trim().length === 0) return;
    onCari(kueri);
  };

  return (
    <Panel nomor="01" judul={t.seksi.unggah} id="seksi-unggah" bracket>
      <div className="grup">
        <label className="label" htmlFor="cari-lagu">
          {t.unggah.cariJudul}
        </label>
        <div className="baris-kontrol">
          <input
            id="cari-lagu"
            className="k-input"
            type="search"
            placeholder={t.unggah.cariTempat}
            autoComplete="off"
            value={kueri}
            onChange={(e) => setKueri(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") cari();
            }}
          />
          <Tombol aria-label={t.unggah.cariAria} onClick={cari} disabled={sedangCari}>
            {sedangCari ? "..." : t.unggah.cariAksi}
          </Tombol>
        </div>

        {pesanCari ? (
          <p
            className={pesanCari.galat ? "catatan catatan-galat" : "catatan"}
            role={pesanCari.galat ? "alert" : undefined}
          >
            {pesanCari.teks}
          </p>
        ) : null}

        {hasilCari.length > 0 ? (
          <ul className="daftar-hasil">
            {hasilCari.map((h) => (
              <li key={h.id}>
                <button type="button" className="hasil" onClick={() => onPilihHasil(h)}>
                  <span className="hasil-judul">{h.judul}</span>
                  <span className="hasil-meta mono">
                    {h.artis || t.hasil.tanpaArtis} · {formatDurasi(h.durasi, t.hasil.tanpaDurasi)}
                    {h.lirikSinkron ? ` · ${t.hasil.sinkron}` : ` · ${t.hasil.polos}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {!sedangCari && !pesanCari && hasilCari.length === 0 ? (
          <p className="catatan">{t.unggah.infoCari}</p>
        ) : null}

        {infoTambahan ? <p className="catatan">{infoTambahan}</p> : null}
      </div>

      <div className="grup">
        <span className="label">{t.unggah.unggahBerkas}</span>
        <input
          ref={inputBerkas}
          className="sr-only"
          type="file"
          accept=".lrc,text/plain"
          multiple
          onChange={(e) => {
            const berkas = [...(e.target.files ?? [])];
            if (berkas.length > 0) onBerkas(berkas);
            e.target.value = "";
          }}
        />
        <Tombol lebar onClick={() => inputBerkas.current?.click()}>
          {t.unggah.pilihBerkas}
        </Tombol>
        <p className="catatan">{t.unggah.infoBerkas}</p>
      </div>

      <div className="grup">
        <label className="label" htmlFor="tempel-lrc">
          {t.unggah.tempelTeks}
        </label>
        <textarea
          id="tempel-lrc"
          className="k-input"
          rows={6}
          placeholder={t.unggah.tempelTempat}
          spellCheck={false}
          onChange={(e) => onTempel(e.target.value)}
        />
      </div>

      {aksi}
    </Panel>
  );
}
