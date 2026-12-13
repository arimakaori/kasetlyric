import type {
  OpsiGaya,
  PartikelE,
  PartikelO,
  PartikelWa,
  SistemRomaji,
  VokalPanjang,
} from "../lib/opsiGaya";
import { kanaKeRomaji } from "../lib/romaji/kana";
import { useTeks } from "../lib/i18n/konteks";

interface PilihanGayaProps {
  opsi: OpsiGaya;
  onUbah: (opsi: OpsiGaya) => void;
  nonaktif?: boolean;
}

/** Satu pilihan dalam baris contoh; yang sedang aktif ditebalkan. */
function OpsiContoh({ aktif, romaji, label }: { aktif: boolean; romaji: string; label: string }) {
  return (
    <span className="gaya-contoh-pilihan">
      {aktif ? <strong>{romaji}</strong> : <span className="redup">{romaji}</span>}
      <span className="gaya-contoh-label">({label})</span>
    </span>
  );
}

/** Contoh nyata untuk tiap sistem, dihitung dengan mesin yang sama. */
function ContohSistem({ opsi }: { opsi: OpsiGaya }) {
  const { t } = useTeks();
  const modifikasi = kanaKeRomaji("シンブン", { ...opsi, sistem: "hepburn-modifikasi" });
  const tradisional = kanaKeRomaji("シンブン", { ...opsi, sistem: "hepburn-tradisional" });

  return (
    <span className="gaya-contoh">
      <span className="gaya-contoh-sumber">しんぶん →</span>
      <span className="gaya-contoh-butir">
        <OpsiContoh
          aktif={opsi.sistem === "hepburn-modifikasi"}
          romaji={modifikasi}
          label={t.gaya.modifikasi}
        />
      </span>
      <span className="gaya-contoh-butir">
        <OpsiContoh
          aktif={opsi.sistem === "hepburn-tradisional"}
          romaji={tradisional}
          label={t.gaya.tradisional}
        />
      </span>
    </span>
  );
}

function ContohVokal({ opsi }: { opsi: OpsiGaya }) {
  const pilihan: { nilai: VokalPanjang; label: string }[] = [
    { nilai: "ou", label: "ou" },
    { nilai: "oo", label: "oo" },
    { nilai: "macron", label: "ō" },
  ];

  return (
    <span className="gaya-contoh">
      <span className="gaya-contoh-sumber">コーヒー →</span>
      {pilihan.map((p) => (
        <span key={p.nilai} className="gaya-contoh-butir">
          <OpsiContoh
            aktif={opsi.vokalPanjang === p.nilai}
            romaji={kanaKeRomaji("コーヒー", { ...opsi, vokalPanjang: p.nilai })}
            label={p.label}
          />
        </span>
      ))}
    </span>
  );
}

function ContohPartikel({ opsi }: { opsi: OpsiGaya }) {
  const konnichi = opsi.partikelWa === "wa" ? "konnichiwa" : "konnichiha";
  const mizu = opsi.partikelO === "o" ? "mizu o" : "mizu wo";
  const gakkou = opsi.partikelE === "e" ? "gakkou e" : "gakkou he";

  return (
    <span className="gaya-contoh">
      <span>こんにちは → {konnichi}</span>
      <span aria-hidden="true">·</span>
      <span>水を → {mizu}</span>
      <span aria-hidden="true">·</span>
      <span>学校へ → {gakkou}</span>
    </span>
  );
}

export function PilihanGaya({ opsi, onUbah, nonaktif = false }: PilihanGayaProps) {
  const { t } = useTeks();

  function ubah<K extends keyof OpsiGaya>(kunci: K, nilai: OpsiGaya[K]) {
    onUbah({ ...opsi, [kunci]: nilai });
  }

  return (
    <fieldset className="gaya" disabled={nonaktif}>
      <legend className="label">{t.seksi.opsiGaya}</legend>

      <label className="gaya-baris">
        <span className="gaya-label">{t.gaya.sistem}</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.sistem}
          onChange={(e) => ubah("sistem", e.target.value as SistemRomaji)}
        >
          <option value="hepburn-modifikasi">{t.gaya.hepburnModifikasi}</option>
          <option value="hepburn-tradisional">{t.gaya.hepburnTradisional}</option>
        </select>
        <ContohSistem opsi={opsi} />
        <span className="gaya-catatan">{t.gaya.sistemCatatan}</span>
      </label>

      <label className="gaya-baris">
        <span className="gaya-label">{t.gaya.vokalPanjang}</span>
        <select
          className="k-input gaya-kontrol"
          value={opsi.vokalPanjang}
          onChange={(e) => ubah("vokalPanjang", e.target.value as VokalPanjang)}
        >
          <option value="ou">ou</option>
          <option value="oo">oo</option>
          <option value="macron">ō</option>
        </select>
        <ContohVokal opsi={opsi} />
        <span className="gaya-catatan">{t.gaya.vokalPanjangCatatan}</span>
      </label>

      <div className="gaya-grup">
        <span className="gaya-label">{t.gaya.partikel}</span>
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
        <ContohPartikel opsi={opsi} />
        <span className="gaya-catatan">{t.gaya.partikelCatatan}</span>
      </div>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.spasiKata}
          onChange={(e) => ubah("spasiKata", e.target.checked)}
        />
        <span>{t.gaya.spasiKata}</span>
      </label>

      <label className="gaya-centang">
        <input
          type="checkbox"
          checked={opsi.kapitalAwal}
          onChange={(e) => ubah("kapitalAwal", e.target.checked)}
        />
        <span>{t.gaya.kapitalAwal}</span>
      </label>
    </fieldset>
  );
}
