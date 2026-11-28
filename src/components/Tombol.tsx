import type { ButtonHTMLAttributes, ReactNode } from "react";

type Varian = "utama" | "sekunder" | "redup";

interface TombolProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  varian?: Varian;
  lebar?: boolean;
}

export function Tombol({
  children,
  varian = "sekunder",
  lebar = false,
  className,
  ...sisa
}: TombolProps) {
  const kelas = [
    "k-btn",
    varian === "utama" ? "k-btn-utama" : "",
    varian === "redup" ? "k-btn-redup" : "",
    lebar ? "k-btn-lebar" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={kelas} {...sisa}>
      {children}
    </button>
  );
}
