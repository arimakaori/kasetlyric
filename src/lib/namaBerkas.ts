/**
 * Nama berkas unduhan.
 *
 * Aturan yang dipakai:
 *   - Bentuk nama: `<judul> - <artis>.lrc`, judul lebih dulu.
 *   - Judul dan artis diromankan lebih dulu oleh pemanggil; modul ini hanya
 *     membersihkan dan merangkai. Bila salah satu kosong, yang ada saja.
 *   - Karakter yang ditolak Windows/macOS dibuang, bukan diganti garis bawah,
 *     supaya nama tetap enak dibaca.
 *   - Nama tidak boleh berakhir titik atau spasi, dan tidak boleh sama dengan
 *     nama perangkat cadangan Windows (CON, NUL, COM1, ...).
 */

const TERLARANG = /[<>:"/\\|?*\u200b-\u200d\ufeff]/g;

/** Nama perangkat MS-DOS yang tidak boleh dipakai sebagai nama berkas. */
const PERANGKAT = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

const BATAS_JUDUL = 80;
const BATAS_ARTIS = 60;

/** Buang karakter kendali (0x00–0x1F dan DEL) yang tidak terlihat di nama. */
function buangKontrol(teks: string): string {
  let hasil = "";
  for (const huruf of teks) {
    const kode = huruf.codePointAt(0) ?? 0;
    if (kode >= 0x20 && kode !== 0x7f) hasil += huruf;
  }
  return hasil;
}

/** Bersihkan satu potongan nama. Selalu mengembalikan string, mungkin kosong. */
export function sanitasiNama(teks: string, batas = BATAS_JUDUL): string {
  const bersih = buangKontrol(teks.normalize("NFC"))
    .replace(TERLARANG, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[.\s]+/, "")
    .replace(/[.\s]+$/, "")
    .slice(0, batas)
    .trim();

  return PERANGKAT.test(bersih) ? `_${bersih}` : bersih;
}

/**
 * Rangkai nama berkas `.lrc` dari judul dan artis yang sudah diromankan.
 *
 * `cadangan` dipakai bila keduanya kosong, misalnya saat pengguna menempel teks
 * tanpa metadata.
 */
export function namaLrc(judul: string, artis: string, cadangan = "kasetlyric"): string {
  const bagian = [sanitasiNama(judul, BATAS_JUDUL), sanitasiNama(artis, BATAS_ARTIS)].filter(
    (x) => x.length > 0,
  );

  const dasar = bagian.join(" - ") || sanitasiNama(cadangan) || "kasetlyric";
  return `${dasar}.lrc`;
}

/** Nama arsip `.zip` dari nama `.lrc` yang sama, tanpa akhiran ganda. */
export function namaZip(dariLrc: string): string {
  return `${dariLrc.replace(/\.lrc$/i, "")}.zip`;
}
