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
  /** Bahasa contoh tata letak saat belum ada lirik. */
  kode: "ja" | "ko" | "zh";
}

const CONTOH: Record<"ja" | "ko" | "zh", TipeBaris[]> = {
  ja: [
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
  ],
  ko: [
    {
      waktu: "00:12.40",
      asli: "밤하늘에 별이 빛나",
      romaji: "bamhaneure byeori binna",
      status: "siap",
    },
    {
      waktu: "00:18.10",
      asli: "YES YES, 멈추지 않아",
      romaji: "YES YES, meomchuji ana",
      status: "siap",
    },
    {
      waktu: "00:23.75",
      asli: "네 곁에 있고 싶어",
      romaji: "ne gyeote itgo sipeo",
      status: "diedit",
    },
  ],
  zh: [
    {
      waktu: "00:12.40",
      asli: "夜空的星星在闪烁",
      romaji: "yèkōng de xīngxing zài shǎnshuò",
      status: "siap",
    },
    {
      waktu: "00:18.10",
      asli: "YES YES, 我不会停下",
      romaji: "YES YES, wǒ bùhuì tíngxià",
      status: "siap",
    },
    {
      waktu: "00:23.75",
      asli: "想陪在你身边",
      romaji: "xiǎng péi zài nǐ shēnbiān",
      status: "diedit",
    },
  ],
};

export function PanelPratinjau({
  baris,
  aktif,
  onUbahBaris,
  onPilihBaris,
  onPilihSumber,
  kode,
}: PanelPratinjauProps) {
  const { t } = useTeks();
  const kosong = baris.length === 0;
  const istilah = kode === "zh" ? "pinyin" : kode === "ko" ? "romaja" : "romaji";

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
                  <BarisLirik
                    baris={b}
                    indeks={i}
                    aktif={aktif === i}
                    onUbah={onUbahBaris}
                    istilah={istilah}
                  />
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
              {CONTOH[kode].map((b, i) => (
                <BarisLirik
                  key={`contoh-${i}`}
                  baris={b}
                  indeks={i}
                  aktif={i === 0}
                  istilah={istilah}
                />
              ))}
            </ul>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
