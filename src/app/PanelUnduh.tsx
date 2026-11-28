import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { TEKS } from "../lib/strings";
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
  return (
    <div className="kolom kolom-unduh">
      <Panel nomor="03" judul={TEKS.seksi.unduh} id="seksi-unduh">
        <fieldset className="mode">
          <legend className="label">{TEKS.unduh.mode}</legend>

          {MODE_KELUARAN.map((m) => (
            <label key={m.id} className="mode-opsi" data-aktif={mode === m.id ? "true" : "false"}>
              <input
                type="radio"
                name="mode-keluaran"
                value={m.id}
                checked={mode === m.id}
                onChange={() => onUbahMode(m.id)}
              />
              <span className="mode-teks">
                <span className="mode-label">{m.label}</span>
                <span className="mode-ket">{m.keterangan}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="unduh-aksi">
          <Tombol varian="utama" lebar onClick={onUnduhLrc} disabled={!bisaUnduh}>
            {TEKS.unduh.unduhLrc}
          </Tombol>
          <Tombol lebar onClick={onUnduhZip} disabled={!bisaUnduh}>
            {TEKS.unduh.unduhZip}
          </Tombol>
          {!bisaUnduh ? <p className="catatan">{TEKS.unduh.belumSiap}</p> : null}
        </div>
      </Panel>

      <Panel judul="Catatan" id="seksi-catatan">
        <ul className="catatan-daftar">
          <li>Lirik tidak dikirim ke server. Semua diproses di tab ini.</li>
          <li>Timestamp dan tag metadata LRC dipertahankan.</li>
          <li>Baris Latin seperti “YES YES” dibiarkan apa adanya.</li>
        </ul>
      </Panel>
    </div>
  );
}
