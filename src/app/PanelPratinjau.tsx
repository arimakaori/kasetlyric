import { Panel } from "../components/Panel";
import { BarisLirik } from "../components/BarisLirik";
import { Lencana } from "../components/Lencana";
import { useTeks } from "../lib/i18n/konteks";
import type { BarisLirik as TipeBaris } from "../lib/tipe";

interface PanelPratinjauProps {
  baris: TipeBaris[];
  aktif: number | null;
  onUbahBaris: (indeks: number, romaji: string) => void;
  onPilihBaris: (indeks: number) => void;
  onPilihSumber: () => void;
}

const CONTOH: TipeBaris[] = [
  {
    waktu: "00:12.40",
    asli: "夜が明けるまで、ここにいて",
    romaji: "yoru ga akeru made, koko ni ite",
    status: "siap",
  },
  {
    waktu: "00:18.10",
    asli: "YES YES, まだ終わらない",
    romaji: "YES YES, mada owaranai",
    status: "siap",
  },
  {
    waktu: "00:23.75",
    asli: "この声が届くなら",
    romaji: "kono koe ga todoku nara",
    status: "diedit",
  },
];

export function PanelPratinjau({
  baris,
  aktif,
  onUbahBaris,
  onPilihBaris,
  onPilihSumber,
}: PanelPratinjauProps) {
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
            <ul className="daftar-lirik">
              {baris.map((b, i) => (
                <div
                  key={`${b.waktu ?? "x"}-${i}`}
                  onClick={() => onPilihBaris(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onPilihBaris(i);
                  }}
                  role="presentation"
                >
                  <BarisLirik baris={b} indeks={i} aktif={aktif === i} onUbah={onUbahBaris} />
                </div>
              ))}
            </ul>
          )}
        </div>

        {kosong ? (
          <div className="contoh">
            <div className="contoh-kepala">
              <span className="label">{t.pratinjau.contoh}</span>
              <Lencana status="siap" teks={t.pratinjau.lencanaContoh.toUpperCase()} />
            </div>
            <ul className="daftar-lirik">
              {CONTOH.map((b, i) => (
                <BarisLirik key={`contoh-${i}`} baris={b} indeks={i} aktif={i === 0} />
              ))}
            </ul>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
