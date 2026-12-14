import { useTeks } from "../lib/i18n/konteks";
import { MODE_KELUARAN } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";

interface PilihanModeProps {
  mode: ModeKeluaran;
  onUbah: (mode: ModeKeluaran) => void;
}

/** Pemilih mode keluaran; hanya dipakai halaman Jepang. */
export function PilihanMode({ mode, onUbah }: PilihanModeProps) {
  const { t } = useTeks();

  return (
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
              onChange={() => onUbah(id)}
            />
            <span className="mode-teks">
              <span className="mode-label">{teks.label}</span>
              <span className="mode-ket">{teks.keterangan}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
