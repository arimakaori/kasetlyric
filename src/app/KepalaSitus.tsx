import { Segmen } from "../components/Segmen";
import type { ButirSegmen } from "../components/Segmen";
import { useTeks } from "../lib/i18n/konteks";
import type { Bahasa } from "../lib/i18n";
import type { FaseKamus } from "../components/StatusKamus";
import type { Grid, Tema } from "../lib/tema";

interface KepalaSitusProps {
  tema: Tema;
  bahasa: Bahasa;
  grid: Grid;
  /** `null` di beranda dan halaman non-Jepang: kamus tidak dipakai di sana. */
  faseKamus: FaseKamus | null;
  onPilihTema: (tema: Tema) => void;
  onPilihBahasa: (bahasa: Bahasa) => void;
  onPutarGrid: () => void;
}

const IKON = `${import.meta.env.BASE_URL}ikon/kaset-32.png`;

export function KepalaSitus({
  tema,
  bahasa,
  grid,
  faseKamus,
  onPilihTema,
  onPilihBahasa,
  onPutarGrid,
}: KepalaSitusProps) {
  const { t } = useTeks();

  const labelKamus: Record<FaseKamus, string> = {
    belum: t.kepala.kamusBelum,
    konfirmasi: t.kepala.kamusKonfirmasi,
    mengunduh: t.kepala.kamusMengunduh,
    mengekstrak: t.kepala.kamusMengekstrak,
    menyimpan: t.kepala.kamusMenyimpan,
    memuat: t.kepala.kamusMemuat,
    siap: t.kepala.kamusSiap,
    gagal: t.kepala.kamusGagal,
  };

  const opsiTema: ButirSegmen<Tema>[] = [
    { nilai: "sistem", label: t.kepala.temaSistem },
    { nilai: "gelap", label: t.kepala.temaGelap },
    { nilai: "terang", label: t.kepala.temaTerang },
  ];

  const opsiBahasa: ButirSegmen<Bahasa>[] = [
    { nilai: "en", label: "English" },
    { nilai: "id", label: "Indonesia" },
  ];

  return (
    <header className="situs-kepala">
      <a className="situs-logo" href="#/" aria-label={t.halaman.beranda}>
        <img src={IKON} alt="" width={28} height={28} decoding="async" />
      </a>

      <div className="situs-merek">
        <span className="situs-nama">{t.merek}</span>
        <span className="situs-versi mono">{t.versi}</span>
      </div>

      <span className="situs-spacer" />

      {faseKamus ? (
        <span className="label situs-kamus" data-fase={faseKamus}>
          {t.kepala.kamus}: {labelKamus[faseKamus]}
        </span>
      ) : null}

      <Segmen
        label={t.kepala.tema}
        nilai={tema}
        opsi={opsiTema}
        onPilih={onPilihTema}
        className="segmen-tema"
      />

      <Segmen
        label={t.kepala.bahasa}
        nilai={bahasa}
        opsi={opsiBahasa}
        onPilih={onPilihBahasa}
        className="segmen-bahasa"
      />

      <button
        type="button"
        className="k-btn k-btn-redup saring-grid"
        aria-pressed={grid === "nyala"}
        aria-label={`${t.kepala.grid}: ${grid === "nyala" ? t.kepala.gridNyala : t.kepala.gridMati}`}
        title={`${t.kepala.grid}: ${grid === "nyala" ? t.kepala.gridNyala : t.kepala.gridMati}`}
        onClick={onPutarGrid}
      >
        Grid
      </button>
    </header>
  );
}
