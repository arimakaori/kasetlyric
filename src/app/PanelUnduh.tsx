import type { ReactNode } from "react";
import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { useTeks } from "../lib/i18n/konteks";

interface PanelUnduhProps {
  bisaUnduh: boolean;
  onUnduhLrc: () => void;
  onUnduhZip: () => void;
  /** Isi kolom "Nama file": nama otomatis atau suntingan pengguna. */
  nilaiNama: string;
  onUbahNama: (nilai: string) => void;
  /** Kontrol mode keluaran; hanya dipakai halaman Jepang. */
  bagianMode?: ReactNode;
  /** Catatan tambahan di panel catatan, mis. "halaman ini hanya mengunduh". */
  catatanTambah?: string;
}

/**
 * Panel 03 bersama: nama berkas yang bisa disunting, lalu tombol unduh.
 *
 * Mode keluaran dioper lewat `bagianMode` supaya halaman non-Jepang tidak
 * menampilkan kontrol romanisasi sama sekali.
 */
export function PanelUnduh({
  bisaUnduh,
  onUnduhLrc,
  onUnduhZip,
  nilaiNama,
  onUbahNama,
  bagianMode,
  catatanTambah,
}: PanelUnduhProps) {
  const { t } = useTeks();

  return (
    <div className="kolom kolom-unduh">
      <Panel nomor="03" judul={t.seksi.unduh} id="seksi-unduh">
        {bagianMode}

        <div className="grup nama-file">
          <label className="label" htmlFor="nama-file">
            {t.unduh.namaFile}
          </label>
          <input
            id="nama-file"
            className="k-input mono"
            type="text"
            value={nilaiNama}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => onUbahNama(e.target.value)}
          />
          <p className="catatan">{t.unduh.namaFileBantuan}</p>
        </div>

        <div className="unduh-aksi">
          <Tombol varian="utama" lebar onClick={onUnduhLrc} disabled={!bisaUnduh}>
            {t.unduh.unduhLrc}
          </Tombol>
          <Tombol lebar onClick={onUnduhZip} disabled={!bisaUnduh}>
            {t.unduh.unduhZip}
          </Tombol>
          {!bisaUnduh ? <p className="catatan">{t.unduh.belumSiap}</p> : null}
        </div>
      </Panel>

      <Panel judul={t.seksi.catatan} id="seksi-catatan">
        <ul className="catatan-daftar">
          <li>{t.catatanPanel.server}</li>
          <li>{t.catatanPanel.waktu}</li>
          <li>{t.catatanPanel.latin}</li>
          {catatanTambah ? <li>{catatanTambah}</li> : null}
        </ul>
      </Panel>
    </div>
  );
}
