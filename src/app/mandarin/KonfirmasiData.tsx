import { useEffect, useRef } from "react";
import { formatUkuran } from "../../lib/format";
import { isi } from "../../lib/i18n";
import { useTeks } from "../../lib/i18n/konteks";
import { UKURAN_DATA_MANDARIN, UKURAN_DATA_MANDARIN_GZIP } from "../../lib/mandarin/konstanta";

interface KonfirmasiDataProps {
  onSetuju: () => void;
  onBatal: () => void;
}

/**
 * Dialog persetujuan unduhan data pinyin.
 *
 * Ada karena berkasnya 3,3 MB: itu keputusan pengguna, bukan sesuatu yang
 * boleh terjadi diam-diam saat halaman dibuka. Ukuran mentah dan terkompresi
 * disebut dua-duanya supaya angka yang dilihat di jaringan bisa dicocokkan.
 *
 * Fokus dipindah ke dialog saat muncul, Escape dan klik latar menutup, dan
 * `aria-modal` menahan pembaca layar di dalamnya. Perangkap fokus penuh tidak
 * dipasang; halaman ini hanya punya satu dialog, jadi Tab tetap berputar di
 * antara dua tombol dan latar.
 */
export function KonfirmasiData({ onSetuju, onBatal }: KonfirmasiDataProps) {
  const { t, bahasa } = useTeks();
  const kotak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    kotak.current?.focus();
  }, []);

  useEffect(() => {
    const dengar = (peristiwa: KeyboardEvent) => {
      if (peristiwa.key === "Escape") {
        peristiwa.preventDefault();
        onBatal();
      }
    };

    window.addEventListener("keydown", dengar);
    return () => window.removeEventListener("keydown", dengar);
  }, [onBatal]);

  const mentah = formatUkuran(UKURAN_DATA_MANDARIN, bahasa);
  const gzip = formatUkuran(UKURAN_DATA_MANDARIN_GZIP, bahasa);

  return (
    <div
      className="lapis-dialog"
      role="presentation"
      onClick={(peristiwa) => {
        if (peristiwa.target === peristiwa.currentTarget) onBatal();
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-data-judul"
        aria-describedby="dialog-data-isi"
        tabIndex={-1}
        ref={kotak}
      >
        <span className="label" id="dialog-data-judul">
          {t.dataMandarin.judulDialog}
        </span>

        <p className="dialog-isi" id="dialog-data-isi">
          {isi(t.dataMandarin.dialogIsi, { mentah, gzip })}
        </p>

        <p className="dialog-rinci mono">{isi(t.dataMandarin.dialogRinci, { mentah, gzip })}</p>

        <div className="dialog-aksi">
          <button type="button" className="k-btn k-btn-utama" onClick={onSetuju}>
            {t.dataMandarin.setuju}
          </button>
          <button type="button" className="k-btn" onClick={onBatal}>
            {t.dataMandarin.batal}
          </button>
        </div>
      </div>
    </div>
  );
}
