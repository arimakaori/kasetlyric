import { TEKS } from "../lib/strings";
import { formatPersen, formatUkuran } from "../lib/format";
import type { FaseKamus } from "../lib/kamus/fase";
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

const LABEL_FASE: Record<FaseKamus, string> = {
  belum: "Belum dimuat",
  konfirmasi: "Butuh unduhan",
  mengunduh: TEKS.kamus.mengunduh,
  mengekstrak: TEKS.kamus.mengekstrak,
  menyimpan: TEKS.kamus.menyimpan,
  memuat: TEKS.kamus.memuat,
  siap: TEKS.kamus.siap,
  gagal: "Gagal",
};

const SEGMEN = 20;

export function StatusKamus({
  fase,
  terunduh = 0,
  total = 46_359_996,
  onUnduh,
  onNanti,
  onCobaLagi,
}: StatusKamusProps) {
  const persen = fase === "mengunduh" ? formatPersen(terunduh, total) : fase === "siap" ? 100 : 0;
  const terisi = Math.round((persen / 100) * SEGMEN);

  return (
    <div className="kamus" data-fase={fase}>
      <div className="kamus-kepala">
        <span className="label">{TEKS.kamus.judul}</span>
        <span className="lencana lencana-kamus">{LABEL_FASE[fase]}</span>
      </div>

      {fase === "belum" || fase === "konfirmasi" ? (
        <>
          <p className="kamus-teks">{TEKS.kamus.konfirmasi}</p>
          <div className="kamus-aksi">
            <Tombol varian="utama" onClick={onUnduh}>
              {TEKS.kamus.unduh}
            </Tombol>
            <Tombol varian="redup" onClick={onNanti}>
              {TEKS.kamus.nanti}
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
            {TEKS.kamus.mengunduh} · {persen}% · {formatUkuran(terunduh)} / {formatUkuran(total)}
          </p>
          <div
            role="progressbar"
            aria-label={TEKS.kamus.mengunduh}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={persen}
            className="sr-only"
          />
        </>
      ) : null}

      {fase === "mengekstrak" || fase === "menyimpan" || fase === "memuat" ? (
        <p className="kamus-teks mono">{LABEL_FASE[fase]}…</p>
      ) : null}

      {fase === "siap" ? (
        <p className="kamus-teks mono">{TEKS.kamus.ukuran} · tersimpan di perangkat</p>
      ) : null}

      {fase === "gagal" ? (
        <>
          <div className="hazard" aria-hidden="true" />
          <p className="kamus-teks kamus-galat">{TEKS.kamus.gagal}</p>
          <Tombol onClick={onCobaLagi}>{TEKS.kamus.coba}</Tombol>
        </>
      ) : null}
    </div>
  );
}
