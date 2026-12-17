import { formatPersen, formatUkuran } from "../../lib/format";
import { useTeks } from "../../lib/i18n/konteks";
import { isi } from "../../lib/i18n";
import type { FaseDataMandarin, UkurDataMandarin } from "../../lib/mandarin/pesan";

export type { FaseDataMandarin };

interface StatusDataProps {
  fase: FaseDataMandarin;
  terunduh?: number;
  total?: number;
  /** Hasil pengukuran dari Worker; ditampilkan sebagai angka, bukan telemetri. */
  ukur?: UkurDataMandarin | null;
}

const SEGMEN = 20;

/**
 * Status data pinyin di kolom kiri.
 *
 * Bentuknya sama dengan status kamus Jepang (label, lencana fase, bilah segmen),
 * jadi kelas `.kamus` dipakai ulang. Bedanya, panel ini tidak punya tombol
 * unduh: satu-satunya jalan mengunduh adalah tombol Romanisasi, yang lebih dulu
 * memunculkan dialog ukuran.
 *
 * `data-parse-ms` dan `data-muat-ms` dipasang di elemen ini supaya
 * `npm run uji:browser` bisa membaca waktu penyiapan sungguhan saat CPU
 * diperlambat 4x, tanpa menambah telemetri apa pun.
 */
export function StatusData({ fase, terunduh = 0, total = 0, ukur = null }: StatusDataProps) {
  const { t, bahasa } = useTeks();

  const labelFase: Record<FaseDataMandarin, string> = {
    belum: t.dataMandarin.faseBelum,
    tersimpan: t.dataMandarin.faseTersimpan,
    mengunduh: t.dataMandarin.faseMengunduh,
    menyiapkan: t.dataMandarin.faseMenyiapkan,
    siap: t.dataMandarin.faseSiap,
    gagal: t.dataMandarin.faseGagal,
  };

  const persen = fase === "mengunduh" ? formatPersen(terunduh, total) : fase === "siap" ? 100 : 0;
  const terisi = Math.round((persen / 100) * SEGMEN);

  return (
    <div
      className="kamus data-mandarin"
      data-fase={fase}
      data-parse-ms={ukur ? ukur.parse : undefined}
      data-muat-ms={ukur ? ukur.muat : undefined}
    >
      <div className="kamus-kepala">
        <span className="label">{t.dataMandarin.judul}</span>
        <span className="lencana lencana-kamus">{labelFase[fase]}</span>
      </div>

      {fase === "belum" ? <p className="kamus-teks">{t.dataMandarin.belumTeks}</p> : null}

      {fase === "tersimpan" ? <p className="kamus-teks">{t.dataMandarin.tersimpanTeks}</p> : null}

      {fase === "mengunduh" ? (
        <>
          <div className="bar-segmen" aria-hidden="true">
            {Array.from({ length: SEGMEN }, (_, i) => (
              <span key={i} data-isi={i < terisi ? "true" : "false"} />
            ))}
          </div>
          <p className="kamus-teks mono">
            {t.dataMandarin.mengunduh} · {persen}% · {formatUkuran(terunduh, bahasa)} /{" "}
            {formatUkuran(total, bahasa)}
          </p>
          <div
            role="progressbar"
            aria-label={t.dataMandarin.mengunduh}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={persen}
            className="sr-only"
          />
        </>
      ) : null}

      {fase === "menyiapkan" ? <p className="kamus-teks">{t.dataMandarin.menyiapkanTeks}</p> : null}

      {fase === "siap" ? (
        <p className="kamus-teks mono">
          {ukur
            ? isi(t.dataMandarin.siapTeks, { parse: ukur.parse, muat: ukur.muat })
            : t.dataMandarin.siapTeksSingkat}
        </p>
      ) : null}

      {fase === "gagal" ? (
        <>
          <div className="hazard" aria-hidden="true" />
          <p className="kamus-teks kamus-galat">{t.dataMandarin.gagalTeks}</p>
        </>
      ) : null}
    </div>
  );
}
