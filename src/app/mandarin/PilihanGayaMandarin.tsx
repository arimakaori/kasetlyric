import type { OpsiMandarin, VarianShei } from "../../lib/opsiMandarin";
import type { GayaNada } from "../../lib/opsiMandarin";
import { CONTOH_KAPITAL, CONTOH_NADA, CONTOH_SANDHI, CONTOH_SHEI } from "../../lib/mandarin/contoh";
import type { KelompokContoh } from "../../lib/mandarin/contoh";
import { useTeks } from "../../lib/i18n/konteks";

interface PilihanGayaMandarinProps {
  opsi: OpsiMandarin;
  onUbah: (opsi: OpsiMandarin) => void;
}

/** Satu butir contoh; yang sedang aktif ditebalkan. */
function Butir({ aktif, teks }: { aktif: boolean; teks: string }) {
  return aktif ? <strong>{teks}</strong> : <span className="redup">{teks}</span>;
}

/**
 * Baris contoh: sumber, lalu tiap varian dengan labelnya.
 *
 * Teks keluarannya berasal dari `lib/mandarin/contoh.ts`, bukan dihitung di
 * sini. Alasannya ada di berkas itu: menghitung contoh butuh data 3,3 MB, dan
 * data itu tidak boleh diunduh hanya karena halaman dibuka. Uji memastikan
 * teks tersebut sama persis dengan keluaran mesin.
 */
function BarisContoh({
  kelompok,
  aktif,
  label,
}: {
  kelompok: KelompokContoh;
  aktif: (nama: string) => boolean;
  label: (nama: string) => string;
}) {
  return (
    <span className="gaya-contoh">
      <span className="gaya-contoh-sumber">{kelompok.sumber} →</span>
      {kelompok.varian.map((varian) => {
        const teksLabel = label(varian.nama);
        return (
          <span key={varian.nama} className="gaya-contoh-butir">
            <Butir aktif={aktif(varian.nama)} teks={varian.hasil} />
            {teksLabel.length > 0 ? <span className="gaya-contoh-label">({teksLabel})</span> : null}
          </span>
        );
      })}
    </span>
  );
}

/** Opsi romanisasi Mandarin: gaya nada, sandhi 一/不, kapital, dan bacaan 谁. */
export function PilihanGayaMandarin({ opsi, onUbah }: PilihanGayaMandarinProps) {
  const { t } = useTeks();

  function ubah<K extends keyof OpsiMandarin>(kunci: K, nilai: OpsiMandarin[K]) {
    onUbah({ ...opsi, [kunci]: nilai });
  }

  return (
    <fieldset className="gaya">
      <legend className="label">{t.seksi.opsiGaya}</legend>

      <label className="gaya-baris">
        <span className="gaya-label">{t.gayaMandarin.nada}</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.gayaNada}
          onChange={(e) => ubah("gayaNada", e.target.value as GayaNada)}
        >
          <option value="tanda">{t.gayaMandarin.nadaTanda}</option>
          <option value="angka">{t.gayaMandarin.nadaAngka}</option>
          <option value="tanpa">{t.gayaMandarin.nadaTanpa}</option>
        </select>
        <BarisContoh
          kelompok={CONTOH_NADA}
          aktif={(nama) => opsi.gayaNada === nama}
          label={(nama) =>
            nama === "angka"
              ? t.gayaMandarin.nadaAngka
              : nama === "tanpa"
                ? t.gayaMandarin.nadaTanpa
                : t.gayaMandarin.nadaTanda
          }
        />
        <span className="gaya-catatan">{t.gayaMandarin.nadaCatatan}</span>
      </label>

      <label className="gaya-baris">
        <span className="gaya-label">{t.gayaMandarin.sandhi}</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.sandhi}
          onChange={(e) => ubah("sandhi", e.target.value === "tulis" ? "tulis" : "standar")}
        >
          <option value="standar">{t.gayaMandarin.sandhiStandar}</option>
          <option value="tulis">{t.gayaMandarin.sandhiTulis}</option>
        </select>
        <BarisContoh
          kelompok={CONTOH_SANDHI}
          aktif={(nama) => opsi.sandhi === nama}
          label={(nama) =>
            nama === "tulis" ? t.gayaMandarin.sandhiTulis : t.gayaMandarin.sandhiStandar
          }
        />
        <span className="gaya-catatan">{t.gayaMandarin.sandhiCatatan}</span>
      </label>

      <label className="gaya-baris">
        <span className="gaya-label">{t.gayaMandarin.varianShei}</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.varianShei}
          onChange={(e) => ubah("varianShei", e.target.value as VarianShei)}
        >
          <option value="shei">{t.gayaMandarin.shei}</option>
          <option value="shui">{t.gayaMandarin.shui}</option>
        </select>
        <BarisContoh
          kelompok={CONTOH_SHEI}
          aktif={(nama) => opsi.varianShei === nama}
          label={(nama) => (nama === "shui" ? t.gayaMandarin.shui : t.gayaMandarin.shei)}
        />
        <span className="gaya-catatan">{t.gayaMandarin.sheiCatatan}</span>
      </label>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.kapitalAwal}
          onChange={(e) => ubah("kapitalAwal", e.target.checked)}
        />
        <span>{t.gayaMandarin.kapitalAwal}</span>
      </label>

      <BarisContoh
        kelompok={CONTOH_KAPITAL}
        aktif={(nama) => (nama === "hidup" ? opsi.kapitalAwal : !opsi.kapitalAwal)}
        label={(nama) =>
          nama === "hidup" ? t.gayaMandarin.kapitalHidup : t.gayaMandarin.kapitalMati
        }
      />
    </fieldset>
  );
}
