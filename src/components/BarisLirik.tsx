import { useEffect, useRef, useState } from "react";
import type { BarisLirik as TipeBaris } from "../lib/tipe";
import { useTeks } from "../lib/i18n/konteks";
import { isi } from "../lib/i18n";
import { Lencana } from "./Lencana";

interface BarisLirikProps {
  baris: TipeBaris;
  indeks: number;
  aktif?: boolean;
  /** Bila diisi, romaji bisa disunting inline. */
  onUbah?: (indeks: number, romaji: string) => void;
  /** Istilah yang dipakai di label sunting: romaji, romaja, atau pinyin. */
  istilah?: "romaji" | "romaja" | "pinyin";
}

export function BarisLirik({
  baris,
  indeks,
  aktif = false,
  onUbah,
  istilah = "romaji",
}: BarisLirikProps) {
  const { t } = useTeks();
  const [menyunting, setMenyunting] = useState(false);
  const [draf, setDraf] = useState(baris.romaji);
  const inputRef = useRef<HTMLInputElement>(null);

  const labelSunting =
    istilah === "pinyin"
      ? t.pratinjau.editPinyin
      : istilah === "romaja"
        ? t.pratinjau.editRomaja
        : t.pratinjau.edit;
  const labelBaris =
    istilah === "pinyin"
      ? t.pratinjau.editBarisPinyin
      : istilah === "romaja"
        ? t.pratinjau.editBarisRomaja
        : t.pratinjau.editBaris;

  useEffect(() => {
    if (menyunting) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [menyunting]);

  useEffect(() => {
    if (!menyunting) setDraf(baris.romaji);
  }, [baris.romaji, menyunting]);

  function simpan() {
    const bersih = draf.trim();
    onUbah?.(indeks, bersih.length > 0 ? bersih : baris.romaji);
    setMenyunting(false);
  }

  function batal() {
    setDraf(baris.romaji);
    setMenyunting(false);
  }

  const bisaEdit = Boolean(onUbah);

  return (
    <li className="baris-lirik" data-aktif={aktif ? "true" : "false"}>
      <span className="baris-waktu mono">{baris.waktu ?? t.pratinjau.kosongWaktu}</span>

      <div className="baris-isi">
        {baris.asli.trim().length > 0 ? <p className="baris-asli">{baris.asli}</p> : null}

        {menyunting ? (
          <input
            ref={inputRef}
            className="baris-edit"
            value={draf}
            aria-label={isi(labelBaris, { baris: indeks + 1 })}
            onChange={(e) => setDraf(e.target.value)}
            onBlur={simpan}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                simpan();
              } else if (e.key === "Escape") {
                e.preventDefault();
                batal();
              }
            }}
          />
        ) : bisaEdit ? (
          <button
            type="button"
            className="baris-romaji baris-romaji-bisa-edit"
            onClick={() => setMenyunting(true)}
            title={labelSunting}
          >
            {baris.romaji}
          </button>
        ) : (
          <p className="baris-romaji">{baris.romaji}</p>
        )}
      </div>

      <div className="baris-status">
        <Lencana status={baris.status} />
      </div>
    </li>
  );
}
