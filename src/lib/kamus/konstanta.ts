/** Lokasi dan identitas kamus di sisi browser. */

/** Nama folder di OPFS. Lindera menyimpan kamus di `lindera-dictionaries/<nama>`. */
export const NAMA_KAMUS = "unidic";

/** Zip disajikan same-origin dari `public/kamus/`, diisi `scripts/siapkan-kamus.mjs`. */
export const URL_KAMUS = `${import.meta.env.BASE_URL}kamus/lindera-unidic-7.0.0.zip`;

/** Ukuran zip dalam byte, untuk bilah progres sebelum `content-length` tersedia. */
export const UKURAN_KAMUS = 46_359_996;
