import { Panel } from "./Panel";
import { Lencana } from "./Lencana";
import { useTeks } from "../lib/i18n/konteks";
import type { BarisLirik } from "../lib/tipe";

interface PratinjauTeksProps {
  baris: BarisLirik[];
  /** `false` bila tidak satu pun baris punya timestamp valid. */
  punyaWaktu: boolean;
  onPilihSumber: () => void;
}

/**
 * Pratinjau lirik apa adanya untuk halaman non-Jepang: tanpa kolom romaji,
 * tanpa penyuntingan. Peringatan muncul bila teks tidak bersinkron.
 */
export function PratinjauTeks({ baris, punyaWaktu, onPilihSumber }: PratinjauTeksProps) {
  const { t } = useTeks();
  const kosong = baris.length === 0;

  return (
    <div className="kolom kolom-tengah">
      <Panel nomor="02" judul={t.seksi.pratinjau} id="seksi-pratinjau" bracket tanpaPad>
        <div className="pratinjau-isi">
          {kosong ? (
            <div className="kosong">
              <span className="kosong-judul">{t.pratinjau.kosongJudul}</span>
              <p className="kosong-teks">{t.pratinjau.kosongTeks}</p>
              <button type="button" className="k-btn k-btn-utama" onClick={onPilihSumber}>
                {t.pratinjau.kosongAksi}
              </button>
            </div>
          ) : (
            <>
              {!punyaWaktu ? (
                <p className="catatan-dalam catatan-galat" role="status">
                  {t.halaman.tanpaWaktu}
                </p>
              ) : null}

              <ul className="daftar-lirik">
                {baris.map((b, i) => (
                  <li key={`${b.waktu ?? "x"}-${i}`} className="baris-lirik">
                    <span className="baris-waktu mono">{b.waktu ?? t.pratinjau.kosongWaktu}</span>
                    <div className="baris-isi">
                      {b.asli.trim().length > 0 ? <p className="baris-asli">{b.asli}</p> : null}
                    </div>
                    <div className="baris-status">
                      {b.waktu ? (
                        <Lencana status="siap" teks={t.hasil.sinkron} />
                      ) : (
                        <Lencana status="lewat" teks={t.pratinjau.kosongWaktu} />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
