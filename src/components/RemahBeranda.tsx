import { useTeks } from "../lib/i18n/konteks";

/**
 * Remah "Beranda" di atas judul halaman lagu.
 *
 * Panahnya SVG inline, bukan karakter panah. Alasannya bukan selera: karakter
 * panah bergantung pada encoding berkas. Sekali berkas ini dibaca alat yang
 * menganggapnya ANSI, ketiga byte UTF-8-nya berubah jadi dua huruf Latin dan
 * satu karakter kendali C1, dan teksnya tidak bisa dipulihkan tanpa menebak.
 * Gejalanya persis yang pernah muncul di halaman Mandarin/Korea/Inggris: panah
 * tampil sebagai dua huruf beraksen yang tidak ada hubungannya. SVG hanya
 * memakai ASCII dan angka, jadi ia selamat dari alat apa pun.
 */
export function RemahBeranda() {
  const { t } = useTeks();

  return (
    <a className="remah" href="#/">
      <svg
        className="remah-panah"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M10.25 2.75 5 8l5.25 5.25" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      {t.halaman.beranda}
    </a>
  );
}
