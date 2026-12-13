import { formatPersen, formatUkuran } from "../lib/format";
import type { FaseKamus } from "../lib/kamus/fase";
import { useTeks } from "../lib/i18n/konteks";
import { Tombol } from "./Tombol";

export type { FaseKamus };

interface StatusKamusProps {
  fase: FaseKamus;
  terunduh?: number;
  total?: number;
  onUnduh?: () => void;
  onNanti?: () => void;
  onCobaLagi?: () => void;
}

const SEGMEN = 20;

export function StatusKamus({
  fase,
  terunduh = 0,
  total = 46_359_996,
  onUnduh,
  onNanti,
  onCobaLagi,
}: StatusKamusProps) {
  const { t, bahasa } = useTeks();

  const labelFase: Record<FaseKamus, string> = {
    belum: t.kamus.faseBelum,
    konfirmasi: t.kamus.faseKonfirmasi,
    mengunduh: t.kamus.mengunduh,
    mengekstrak: t.kamus.mengekstrak,
    menyimpan: t.kamus.menyimpan,
    memuat: t.kamus.memuat,
    siap: t.kamus.siap,
    gagal: t.kamus.faseGagal,
  };

  const persen = fase === "mengunduh" ? formatPersen(terunduh, total) : fase === "siap" ? 100 : 0;
  const terisi = Math.round((persen / 100) * SEGMEN);
  const terunduhTeks = formatUkuran(terunduh, bahasa);
  const totalTeks = formatUkuran(total, bahasa);

  return (
    <div className="kamus" data-fase={fase}>
      <div className="kamus-kepala">
        <span className="label">{t.kamus.judul}</span>
        <span className="lencana lencana-kamus">{labelFase[fase]}</span>
      </div>

      {fase === "belum" || fase === "konfirmasi" ? (
        <>
          <p className="kamus-teks">{t.kamus.konfirmasi}</p>
          <div className="kamus-aksi">
            <Tombol varian="utama" onClick={onUnduh}>
              {t.kamus.unduh}
            </Tombol>
            <Tombol varian="redup" onClick={onNanti}>
              {t.kamus.nanti}
            </Tombol>
          </div>
        </>
      ) : null}

      {fase === "mengunduh" ? (
        <>
          <div className="bar-segmen" aria-hidden="true">
            {Array.from({ length: SEGMEN }, (_, i) => (
              <span key={i} data-isi={i < terisi ? "true" : "false"} />
            ))}
          </div>
          <p className="kamus-teks mono">
            {t.kamus.mengunduh} · {persen}% · {terunduhTeks} / {totalTeks}
          </p>
          <div
            role="progressbar"
            aria-label={t.kamus.mengunduh}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={persen}
            className="sr-only"
          />
        </>
      ) : null}

      {fase === "mengekstrak" || fase === "menyimpan" || fase === "memuat" ? (
        <p className="kamus-teks mono">{labelFase[fase]}…</p>
      ) : null}

      {fase === "siap" ? (
        <p className="kamus-teks mono">
          {t.kamus.ukuran} · {t.kamus.tersimpan}
        </p>
      ) : null}

      {fase === "gagal" ? (
        <>
          <div className="hazard" aria-hidden="true" />
          <p className="kamus-teks kamus-galat">{t.kamus.gagal}</p>
          <Tombol onClick={onCobaLagi}>{t.kamus.coba}</Tombol>
        </>
      ) : null}
    </div>
  );
}
