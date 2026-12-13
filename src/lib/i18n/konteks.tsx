/**
 * Konteks bahasa untuk komponen.
 *
 * Tanpa penyedia, komponen tetap bisa dirender (dipakai di test) dengan teks
 * bahasa Indonesia — sumber kebenaran bentuk kamus.
 */

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { kamus } from "./index";
import type { Bahasa, KamusTeks } from "./index";

export interface NilaiTeks {
  bahasa: Bahasa;
  t: KamusTeks;
}

const BAWAAN: NilaiTeks = { bahasa: "id", t: kamus("id") };

const KonteksTeks = createContext<NilaiTeks>(BAWAAN);

export function PenyediaTeks({ bahasa, children }: { bahasa: Bahasa; children: ReactNode }) {
  const nilai = useMemo<NilaiTeks>(() => ({ bahasa, t: kamus(bahasa) }), [bahasa]);
  return <KonteksTeks.Provider value={nilai}>{children}</KonteksTeks.Provider>;
}

// Hook dan penyedia berbagi satu konteks; memisahkannya hanya menambah impor.
// eslint-disable-next-line react-refresh/only-export-components
export function useTeks(): NilaiTeks {
  return useContext(KonteksTeks);
}
