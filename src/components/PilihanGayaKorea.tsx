import type { OpsiKorea } from "../lib/opsiKorea";
import { buatRomanizerKorea } from "../lib/romaji/korea";
import { useTeks } from "../lib/i18n/konteks";

interface PilihanGayaKoreaProps {
  opsi: OpsiKorea;
  onUbah: (opsi: OpsiKorea) => void;
}

/** Contoh dihitung oleh mesin yang sama, bukan teks statis. */
const mesin = buatRomanizerKorea();

function contoh(teks: string, opsi: OpsiKorea): string {
  return mesin.romanisasi(teks, opsi).teks;
}

function Pilihan({ aktif, romaji }: { aktif: boolean; romaji: string }) {
  return aktif ? <strong>{romaji}</strong> : <span className="redup">{romaji}</span>;
}

/** Opsi romanisasi Korea: hanya dua, dan keduanya soal tampilan. */
export function PilihanGayaKorea({ opsi, onUbah }: PilihanGayaKoreaProps) {
  const { t } = useTeks();

  const lintasMati = contoh("한국 어", { ...opsi, lintasKata: false });
  const lintasHidup = contoh("한국 어", { ...opsi, lintasKata: true });
  const kapitalMati = contoh("사랑해", { ...opsi, kapitalAwal: false });
  const kapitalHidup = contoh("사랑해", { ...opsi, kapitalAwal: true });

  return (
    <fieldset className="gaya">
      <legend className="label">{t.seksi.opsiGaya}</legend>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.lintasKata}
          onChange={(e) => onUbah({ ...opsi, lintasKata: e.target.checked })}
        />
        <span>{t.gayaKorea.lintasKata}</span>
      </label>

      <span className="gaya-contoh">
        <span className="gaya-contoh-sumber">한국 어 →</span>
        <span className="gaya-contoh-butir">
          <Pilihan aktif={!opsi.lintasKata} romaji={lintasMati} />
          <span className="gaya-contoh-label">({t.gayaKorea.contohLintasMati})</span>
        </span>
        <span className="gaya-contoh-butir">
          <Pilihan aktif={opsi.lintasKata} romaji={lintasHidup} />
          <span className="gaya-contoh-label">({t.gayaKorea.contohLintasHidup})</span>
        </span>
      </span>
      <span className="gaya-catatan">{t.gayaKorea.lintasKataCatatan}</span>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.kapitalAwal}
          onChange={(e) => onUbah({ ...opsi, kapitalAwal: e.target.checked })}
        />
        <span>{t.gayaKorea.kapitalAwal}</span>
      </label>

      <span className="gaya-contoh">
        <span className="gaya-contoh-sumber">사랑해 →</span>
        <span className="gaya-contoh-butir">
          <Pilihan aktif={!opsi.kapitalAwal} romaji={kapitalMati} />
        </span>
        <span className="gaya-contoh-butir">
          <Pilihan aktif={opsi.kapitalAwal} romaji={kapitalHidup} />
        </span>
      </span>
    </fieldset>
  );
}
