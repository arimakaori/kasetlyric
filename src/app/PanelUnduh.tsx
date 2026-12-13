import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { useTeks } from "../lib/i18n/konteks";
import { MODE_KELUARAN } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";

interface PanelUnduhProps {
  mode: ModeKeluaran;
  onUbahMode: (mode: ModeKeluaran) => void;
  bisaUnduh: boolean;
  onUnduhLrc: () => void;
  onUnduhZip: () => void;
}

export function PanelUnduh({
  mode,
  onUbahMode,
  bisaUnduh,
  onUnduhLrc,
  onUnduhZip,
}: PanelUnduhProps) {
  const { t } = useTeks();

  return (
    <div className="kolom kolom-unduh">
      <Panel nomor="03" judul={t.seksi.unduh} id="seksi-unduh">
        <fieldset className="mode">
          <legend className="label">{t.unduh.mode}</legend>

          {MODE_KELUARAN.map((id) => {
            const teks =
              id === "romaji"
                ? t.mode.romaji
                : id === "dua-baris"
                  ? t.mode.duaBaris
                  : t.mode.romajiBertag;
            return (
              <label key={id} className="mode-opsi" data-aktif={mode === id ? "true" : "false"}>
                <input
                  type="radio"
                  name="mode-keluaran"
                  value={id}
                  checked={mode === id}
                  onChange={() => onUbahMode(id)}
                />
                <span className="mode-teks">
                  <span className="mode-label">{teks.label}</span>
                  <span className="mode-ket">{teks.keterangan}</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <div className="unduh-aksi">
          <Tombol varian="utama" lebar onClick={onUnduhLrc} disabled={!bisaUnduh}>
            {t.unduh.unduhLrc}
          </Tombol>
          <Tombol lebar onClick={onUnduhZip} disabled={!bisaUnduh}>
            {t.unduh.unduhZip}
          </Tombol>
          {!bisaUnduh ? <p className="catatan">{t.unduh.belumSiap}</p> : null}
        </div>
      </Panel>

      <Panel judul={t.seksi.catatan} id="seksi-catatan">
        <ul className="catatan-daftar">
          <li>{t.catatanPanel.server}</li>
          <li>{t.catatanPanel.waktu}</li>
          <li>{t.catatanPanel.latin}</li>
        </ul>
      </Panel>
    </div>
  );
}
