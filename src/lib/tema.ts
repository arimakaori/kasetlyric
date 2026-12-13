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

/** Warna `<meta name="theme-color">` per tema efektif. Sama dengan `--bg`. */
export const WARNA_TEMA: Record<TemaEfektif, string> = {
  gelap: "#0c0d10",
  terang: "#f3f2ec",
};

/**
 * Terapkan tema ke elemen `<html>` lewat atribut `data-tema`.
 *
 * `theme-color` ikut diperbarui supaya bilah peramban di ponsel menyatu dengan
 * latar situs, bukan tetap putih.
 */
export function terapkanTema(
  tema: Tema,
  akar: HTMLElement = document.documentElement,
): TemaEfektif {
  const sistemGelap =
    typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)").matches : false;

  const hasil = temaEfektif(tema, sistemGelap);
  akar.setAttribute("data-tema", hasil);
  akar.style.colorScheme = hasil;

  if (typeof document !== "undefined") {
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.content = WARNA_TEMA[hasil];
    }
  }

  return hasil;
}

/* ---------- Grid latar ---------- */

export type Grid = "nyala" | "mati";
export type GridEfektif = "nyala" | "mati";

export const KUNCI_GRID = "kasetlyric:grid";
export const GRID_BAWAAN: Grid = "nyala";

export function normalisasiGrid(nilai: unknown): Grid {
  return nilai === "mati" ? "mati" : GRID_BAWAAN;
}

export function bacaGrid(): Grid {
  const simpan = penyimpanan();
  if (!simpan) return GRID_BAWAAN;

  try {
    return normalisasiGrid(simpan.getItem(KUNCI_GRID));
  } catch {
    return GRID_BAWAAN;
  }
}

export function simpanGrid(grid: Grid): boolean {
  const simpan = penyimpanan();
  if (!simpan) return false;

  try {
    simpan.setItem(KUNCI_GRID, grid);
    return true;
  } catch {
    return false;
  }
}

/** Grid latar dekoratif; bisa dimatikan karena murni hiasan. */
export function terapkanGrid(grid: Grid, akar: HTMLElement = document.documentElement): Grid {
  const hasil = normalisasiGrid(grid);
  akar.setAttribute("data-grid", hasil);
  return hasil;
}
