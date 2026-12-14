import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface JudulHalamanProps {
  children: ReactNode;
  /** Ukuran lebih kecil untuk halaman yang bukan beranda. */
  kecil?: boolean;
}

/**
 * Judul utama halaman.
 *
 * Fokus dipindahkan ke sini setiap halaman dipasang, supaya pengguna pembaca
 * layar tidak tertinggal di header setelah berpindah rute. `preventScroll`
 * mencegah lompatan kedua setelah shell menggulir ke atas.
 */
export function JudulHalaman({ children, kecil = false }: JudulHalamanProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1
      ref={ref}
      id="judul-halaman"
      className={kecil ? "judul-halaman judul-halaman-kecil" : "judul-halaman"}
      tabIndex={-1}
    >
      {children}
    </h1>
  );
}
