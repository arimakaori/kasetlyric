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
  /**
   * Catatan tentang baris Latin yang dibiarkan apa adanya. Hanya relevan di
   * halaman Jepang; di halaman unduh-saja tidak ada yang diubah sama sekali.
   */
  catatanLatin?: boolean;
}

/**
 * Panel 03 bersama: nama berkas yang bisa disunting, lalu tombol unduh.
 *
 * Mode keluaran dioper lewat `bagianMode` supaya halaman non-Jepang tidak
 * menampilkan kontrol romanisasi sama sekali.
 *
 * Tombol unduh digambar dua kali: di dalam panel untuk layar lebar, dan sebagai
 * bar di dasar layar untuk layar sempit. Bar itu tidak boleh berada di dalam
 * panel karena `.panel` memakai `clip-path`, yang membuat keturunan
 * `position: fixed` terkurung dan terpotong di kotak panel. CSS yang memilih
 * mana yang tampil; yang tersembunyi tidak ikut ke pohon aksesibilitas.
 */
export function PanelUnduh({
  bisaUnduh,
  onUnduhLrc,
  onUnduhZip,
  nilaiNama,
  onUbahNama,
  bagianMode,
  catatanTambah,
  catatanLatin = true,
}: PanelUnduhProps) {
  const { t } = useTeks();

  const aksi = (kelas: string) => (
    <div className={kelas} data-siap={bisaUnduh ? "true" : "false"}>
      <Tombol varian="utama" lebar onClick={onUnduhLrc} disabled={!bisaUnduh}>
        {t.unduh.unduhLrc}
      </Tombol>
      <Tombol lebar onClick={onUnduhZip} disabled={!bisaUnduh}>
        {t.unduh.unduhZip}
      </Tombol>
      {!bisaUnduh ? <p className="catatan">{t.unduh.belumSiap}</p> : null}
    </div>
  );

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

        {aksi("unduh-aksi unduh-aksi-panel")}
      </Panel>

      {aksi("unduh-aksi unduh-aksi-bawah")}

      <Panel judul={t.seksi.catatan} id="seksi-catatan">
        <ul className="catatan-daftar">
          <li>{t.catatanPanel.server}</li>
          <li>{t.catatanPanel.waktu}</li>
          {catatanLatin ? <li>{t.catatanPanel.latin}</li> : null}
          {catatanTambah ? <li>{catatanTambah}</li> : null}
        </ul>
      </Panel>
    </div>
  );
}
