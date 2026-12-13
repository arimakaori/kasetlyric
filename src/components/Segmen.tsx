/**
 * Kontrol tersegmentasi bergaya Kaset (`COVER | DEK KASET`).
 *
 * Dipakai untuk dua hal: pemilih tema dan pemilih bahasa. Semantiknya
 * `radiogroup`; panah kiri/kanan dan atas/bawah memindah pilihan, Tab hanya
 * berhenti di pilihan yang aktif.
 */

import { useRef } from "react";
import type { KeyboardEvent } from "react";

export interface ButirSegmen<T extends string> {
  nilai: T;
  label: string;
}

interface SegmenProps<T extends string> {
  /** Label grup untuk pembaca layar. */
  label: string;
  nilai: T;
  opsi: readonly ButirSegmen<T>[];
  onPilih: (nilai: T) => void;
  className?: string;
}

export function Segmen<T extends string>({
  label,
  nilai,
  opsi,
  onPilih,
  className,
}: SegmenProps<T>) {
  const tombol = useRef<Array<HTMLButtonElement | null>>([]);

  function pilih(indeks: number) {
    const butir = opsi[indeks];
    if (!butir) return;
    onPilih(butir.nilai);
    tombol.current[indeks]?.focus();
  }

  function tanganiTombol(e: KeyboardEvent<HTMLDivElement>) {
    const sekarang = opsi.findIndex((b) => b.nilai === nilai);
    if (sekarang < 0) return;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        pilih((sekarang + 1) % opsi.length);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        pilih((sekarang - 1 + opsi.length) % opsi.length);
        break;
      case "Home":
        e.preventDefault();
        pilih(0);
        break;
      case "End":
        e.preventDefault();
        pilih(opsi.length - 1);
        break;
      default:
        break;
    }
  }

  return (
    <div
      className={["segmen", className ?? ""].filter(Boolean).join(" ")}
      role="radiogroup"
      aria-label={label}
      onKeyDown={tanganiTombol}
    >
      {opsi.map((butir, i) => {
        const aktif = butir.nilai === nilai;
        return (
          <button
            key={butir.nilai}
            ref={(el) => {
              tombol.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={aktif}
            tabIndex={aktif ? 0 : -1}
            className="segmen-butir"
            data-aktif={aktif ? "true" : "false"}
            onClick={() => onPilih(butir.nilai)}
          >
            {butir.label}
          </button>
        );
      })}
    </div>
  );
}
