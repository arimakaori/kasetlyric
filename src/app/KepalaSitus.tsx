import { TEKS } from "../lib/strings";
import type { Tema } from "../lib/tema";
import { Tombol } from "../components/Tombol";
import type { FaseKamus } from "../components/StatusKamus";

interface KepalaSitusProps {
  tema: Tema;
  faseKamus: FaseKamus;
  onPutarTema: () => void;
}

const LABEL_KAMUS: Record<FaseKamus, string> = {
  belum: "KAMUS: —",
  konfirmasi: "KAMUS: BELUM",
  mengunduh: "KAMUS: UNDUH",
  mengekstrak: "KAMUS: EKSTRAK",
  menyimpan: "KAMUS: SIMPAN",
  memuat: "KAMUS: MUAT",
  siap: "KAMUS: SIAP",
  gagal: "KAMUS: GAGAL",
};

const LABEL_TEMA: Record<Tema, string> = {
  terang: "TERANG",
  gelap: "GELAP",
  sistem: "SISTEM",
};

export function KepalaSitus({ tema, faseKamus, onPutarTema }: KepalaSitusProps) {
  return (
    <header className="situs-kepala">
      <div className="situs-merek">
        <span className="situs-nama">{TEKS.merek}</span>
        <span className="situs-versi mono">{TEKS.versi}</span>
      </div>

      <span className="situs-spacer" />

      <span className="label" data-fase={faseKamus}>
        {LABEL_KAMUS[faseKamus]}
      </span>

      <Tombol
        varian="redup"
        onClick={onPutarTema}
        aria-label={`${TEKS.tema.label}: ${LABEL_TEMA[tema]}. Ganti tema.`}
        title={`${TEKS.tema.label}: ${LABEL_TEMA[tema]}`}
      >
        {LABEL_TEMA[tema]}
      </Tombol>
    </header>
  );
}
