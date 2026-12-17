import { useTeks } from "../lib/i18n/konteks";
import { MODE_KELUARAN } from "../lib/keluaran";
import type { ModeKeluaran } from "../lib/keluaran";

interface PilihanModeProps {
  mode: ModeKeluaran;
  onUbah: (mode: ModeKeluaran) => void;
  /**
   * Halaman yang memakainya. Id mode tetap `romaji` karena itu kunci internal,
   * tetapi labelnya mengikuti bahasa: halaman Mandarin menulis "pinyin",
   * halaman Korea menulis "romaja".
   */
  kode?: "ja" | "ko" | "zh";
}

/** Pemilih mode keluaran; dipakai halaman Jepang, Korea, dan Mandarin. */
export function PilihanMode({ mode, onUbah, kode = "ja" }: PilihanModeProps) {
  const { t } = useTeks();

  const label =
    kode === "zh"
      ? {
          romaji: t.modePinyin.pinyin,
          duaBaris: t.modePinyin.duaBaris,
          romajiBertag: t.modePinyin.pinyinBertag,
        }
      : kode === "ko"
        ? {
            romaji: t.modeKorea.romaji,
            duaBaris: t.modeKorea.duaBaris,
            romajiBertag: t.modeKorea.romajiBertag,
          }
        : t.mode;

  return (
    <fieldset className="mode">
      <legend className="label">{t.unduh.mode}</legend>

      {MODE_KELUARAN.map((id) => {
        const teks =
          id === "romaji" ? label.romaji : id === "dua-baris" ? label.duaBaris : label.romajiBertag;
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
