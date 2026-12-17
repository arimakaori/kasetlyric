/**
 * Lokasi dan identitas data pinyin di sisi browser.
 *
 * Berkasnya disajikan same-origin dari `public/data-mandarin/`, sama seperti
 * kamus Jepang. Bedanya, data ini TIDAK diunduh saat halaman dibuka: baru
 * setelah pengguna menekan Romanisasi di `#/zh` dan menyetujui dialog ukuran.
 */

/** Nama cache Cache Storage. Naikkan bila bentuk data berubah. */
export const NAMA_CACHE_MANDARIN = "kasetlyric-data-mandarin-v1";

/** URL same-origin; base path tidak di-hardcode supaya GitHub Pages aman. */
export const URL_DATA_MANDARIN = `${import.meta.env.BASE_URL}data-mandarin/pinyin.json`;

/** Ukuran JSON mentah, dipakai dialog dan bilah progres. */
export const UKURAN_DATA_MANDARIN = 3_287_892;

/** Ukuran setelah gzip: angka yang benar-benar melewati jaringan di Pages. */
export const UKURAN_DATA_MANDARIN_GZIP = 1_272_833;
