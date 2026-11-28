import type {
  OpsiGaya,
  PartikelE,
  PartikelO,
  PartikelWa,
  SistemRomaji,
  VokalPanjang,
} from "../lib/opsiGaya";

interface PilihanGayaProps {
  opsi: OpsiGaya;
  onUbah: (opsi: OpsiGaya) => void;
  nonaktif?: boolean;
}

export function PilihanGaya({ opsi, onUbah, nonaktif = false }: PilihanGayaProps) {
  function ubah<K extends keyof OpsiGaya>(kunci: K, nilai: OpsiGaya[K]) {
    onUbah({ ...opsi, [kunci]: nilai });
  }

  return (
    <fieldset className="gaya" disabled={nonaktif}>
      <legend className="label">Opsi gaya</legend>

      <label className="gaya-baris">
        <span className="gaya-label">Sistem</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.sistem}
          onChange={(e) => ubah("sistem", e.target.value as SistemRomaji)}
        >
          <option value="hepburn-modifikasi">Hepburn modifikasi</option>
          <option value="hepburn-tradisional">Hepburn tradisional</option>
        </select>
      </label>

      <label className="gaya-baris">
        <span className="gaya-label">Vokal panjang</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.vokalPanjang}
          onChange={(e) => ubah("vokalPanjang", e.target.value as VokalPanjang)}
        >
          <option value="ou">ou</option>
          <option value="oo">oo</option>
          <option value="macron">ō</option>
        </select>
      </label>

      <div className="gaya-grup">
        <span className="gaya-label">Partikel</span>
        <div className="gaya-partikel">
          <label className="gaya-pasangan">
            <span>は</span>
            <select
              className="k-input gaya-kecil"
              value={opsi.partikelWa}
              onChange={(e) => ubah("partikelWa", e.target.value as PartikelWa)}
            >
              <option value="wa">wa</option>
              <option value="ha">ha</option>
            </select>
          </label>
          <label className="gaya-pasangan">
            <span>を</span>
            <select
              className="k-input gaya-kecil"
              value={opsi.partikelO}
              onChange={(e) => ubah("partikelO", e.target.value as PartikelO)}
            >
              <option value="o">o</option>
              <option value="wo">wo</option>
            </select>
          </label>
          <label className="gaya-pasangan">
            <span>へ</span>
            <select
              className="k-input gaya-kecil"
              value={opsi.partikelE}
              onChange={(e) => ubah("partikelE", e.target.value as PartikelE)}
            >
              <option value="e">e</option>
              <option value="he">he</option>
            </select>
          </label>
        </div>
      </div>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.spasiKata}
          onChange={(e) => ubah("spasiKata", e.target.checked)}
        />
        <span>Spasi per kata</span>
      </label>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.kapitalAwal}
          onChange={(e) => ubah("kapitalAwal", e.target.checked)}
        />
        <span>Kapital di awal baris</span>
      </label>
    </fieldset>
  );
}
