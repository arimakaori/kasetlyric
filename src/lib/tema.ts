/** Tema tampilan: terang, gelap, atau ikut sistem. */

export type Tema = "terang" | "gelap" | "sistem";
export type TemaEfektif = "terang" | "gelap";

export const KUNCI_TEMA = "kasetlyric:tema";
export const TEMA_BAWAAN: Tema = "sistem";

const DAFTAR_TEMA: readonly Tema[] = ["terang", "gelap", "sistem"];

export function normalisasiTema(nilai: unknown): Tema {
  return typeof nilai === "string" && (DAFTAR_TEMA as readonly string[]).includes(nilai)
    ? (nilai as Tema)
    : TEMA_BAWAAN;
}

function penyimpanan(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function bacaTema(): Tema {
  const simpan = penyimpanan();
  if (!simpan) return TEMA_BAWAAN;

  try {
    return normalisasiTema(simpan.getItem(KUNCI_TEMA));
  } catch {
    return TEMA_BAWAAN;
  }
}

export function simpanTema(tema: Tema): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    simpan.setItem(KUNCI_TEMA, tema);
    return true;
  } catch {
    return false;
  }
}

/** Tema yang benar-benar dipakai, setelah mempertimbangkan preferensi sistem. */
export function temaEfektif(tema: Tema, sistemGelap: boolean): TemaEfektif {
  if (tema === "sistem") return sistemGelap ? "gelap" : "terang";
  return tema;
}

/** Terapkan tema ke elemen `<html>` lewat atribut `data-tema`. */
export function terapkanTema(
  tema: Tema,
  akar: HTMLElement = document.documentElement,
): TemaEfektif {
  const sistemGelap =
    typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)").matches : false;

  const hasil = temaEfektif(tema, sistemGelap);
  akar.setAttribute("data-tema", hasil);
  akar.style.colorScheme = hasil;
  return hasil;
}
