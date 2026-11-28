import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  /** Nomor seksi, mis. "01". Ditampilkan redup sebelum judul. */
  nomor?: string;
  judul?: string;
  /** Tanda sudut dekoratif di panel. */
  bracket?: boolean;
  /** Hilangkan padding bawaan untuk daftar yang menempel ke tepi. */
  tanpaPad?: boolean;
  className?: string;
  id?: string;
}

export function Panel({
  children,
  nomor,
  judul,
  bracket = false,
  tanpaPad = false,
  className,
  id,
}: PanelProps) {
  const kelas = [
    "panel",
    tanpaPad ? "panel-tanpa-pad" : "",
    bracket ? "bracketed" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={kelas} id={id} aria-labelledby={judul && id ? `${id}-judul` : undefined}>
      {judul ? (
        <h2 className="seksi-judul" id={id ? `${id}-judul` : undefined}>
          {nomor ? <span className="seksi-nomor">{nomor} /</span> : null}
          <span>{judul}</span>
        </h2>
      ) : null}
      {children}
    </section>
  );
}
