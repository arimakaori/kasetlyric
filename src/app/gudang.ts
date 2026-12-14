/**
 * Penyimpanan state halaman selama tab hidup.
 *
 * Halaman dilepas dari DOM saat pengguna pindah rute, jadi state React biasa
 * akan hilang. Hook di bawah menyimpan nilai terakhir per kunci di objek modul,
 * lalu memakainya lagi saat halaman dipasang kembali.
 *
 * Tidak ada localStorage, sessionStorage, atau IndexedDB: lirik hanya hidup di
 * memori tab dan hilang saat tab ditutup. Kunci diberi awalan kode bahasa
 * (`ja:dokumen`, `ko:mode`, …) supaya halaman bahasa tidak saling menimpa.
 */

import { useCallback, useEffect, useState } from "react";

const gudang: Record<string, unknown> = {};

/** Kosongkan seluruh gudang. Dipakai test; aplikasi tidak pernah memanggilnya. */
export function kosongkanGudang(): void {
  for (const kunci of Object.keys(gudang)) delete gudang[kunci];
}

/**
 * Seperti `useState`, tetapi nilainya bertahan saat komponen dilepas dan
 * dipasang lagi selama tab masih hidup.
 */
export function useTersimpan<T>(
  kunci: string,
  awal: T,
): readonly [T, (aksi: T | ((lama: T) => T)) => void] {
  const [nilai, setNilai] = useState<T>(() => (kunci in gudang ? (gudang[kunci] as T) : awal));

  useEffect(() => {
    gudang[kunci] = nilai;
  }, [kunci, nilai]);

  const atur = useCallback((aksi: T | ((lama: T) => T)) => {
    setNilai((lama) => (typeof aksi === "function" ? (aksi as (l: T) => T)(lama) : aksi));
  }, []);

  return [nilai, atur] as const;
}
