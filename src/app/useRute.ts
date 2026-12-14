/**
 * Rute aktif, dibaca dari `location.hash`.
 *
 * `hashchange` ikut terpicu oleh tombol back/forward peramban, jadi tidak ada
 * penanganan riwayat sendiri. Setiap perpindahan menggulir ke atas.
 */

import { useEffect, useState } from "react";
import { uraiHash } from "../lib/rute";
import type { Rute } from "../lib/rute";

function hashSekarang(): string {
  return typeof window === "undefined" ? "" : window.location.hash;
}

export function useRute(): Rute {
  const [rute, setRute] = useState<Rute>(() => uraiHash(hashSekarang()));

  useEffect(() => {
    const dengar = () => setRute(uraiHash(window.location.hash));
    window.addEventListener("hashchange", dengar);
    return () => window.removeEventListener("hashchange", dengar);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [rute]);

  return rute;
}
