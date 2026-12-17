/**
 * Nama berkas unduhan.
 *
 * Aturan yang dipakai:
 *   - Bentuk nama: `<judul> - <artis>.lrc`, judul lebih dulu.
 *   - Judul dan artis bisa sudah diromankan oleh pemanggil; modul ini hanya
 *     membersihkan dan merangkai. Bila salah satu kosong, yang ada saja.
 *   - Teks dinormalkan NFKC lebih dulu, jadi huruf lebar penuh (`ａ`) dan
 *     gabungan karakter (`o` + makron) menjadi bentuk baku sebelum disaring.
 *   - Karakter yang ditolak Windows diganti spasi lalu dirapikan, supaya kata
 *     tidak menempel: `a/b` menjadi `a b`, bukan `ab`.
 *   - Nama tidak boleh berakhir titik atau spasi, dan tidak boleh sama dengan
 *     nama perangkat cadangan Windows (CON, NUL, COM1, ...).
 */

const TERLARANG = /[<>:"/\\|?*]/g;

/** Nama perangkat MS-DOS yang tidak boleh dipakai sebagai nama berkas. */
const PERANGKAT = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

const BATAS_JUDUL = 80;
const BATAS_ARTIS = 60;
/** Batas panjang nama gabungan, jauh di bawah batas path Windows. */
const BATAS_PENUH = 120;

/** Nama cadangan terakhir; juga dipakai saat semua sumber nama kosong. */
export const NAMA_CADANGAN = "KasetLyric";

/** Nama arsip batch per jenis halaman. */
export const NAMA_ZIP_ROMAJI = "KasetLyric-romaji.zip";
export const NAMA_ZIP_ROMAJA = "KasetLyric-romaja.zip";
export const NAMA_ZIP_PINYIN = "KasetLyric-pinyin.zip";
export const NAMA_ZIP_LIRIK = "KasetLyric-lirik.zip";

/** Buang karakter tak terlihat: kendali C0/C1, zero-width, dan BOM. */
function buangTakTerlihat(teks: string): string {
  let hasil = "";
  for (const huruf of teks) {
    const kode = huruf.codePointAt(0) ?? 0;
    if (kode <= 0x1f) continue;
    if (kode >= 0x7f && kode <= 0x9f) continue;
    if (kode >= 0x200b && kode <= 0x200d) continue;
    if (kode === 0xfeff) continue;
    hasil += huruf;
  }
  return hasil;
}

/** Bersihkan satu potongan nama. Selalu mengembalikan string, mungkin kosong. */
export function sanitasiNama(teks: string, batas = BATAS_JUDUL): string {
  const bersih = buangTakTerlihat(teks.normalize("NFKC"))
    .replace(TERLARANG, " ")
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
 * tanpa metadata dan tanpa nama berkas.
 */
export function namaLrc(judul: string, artis: string, cadangan = NAMA_CADANGAN): string {
  const bagian = [sanitasiNama(judul, BATAS_JUDUL), sanitasiNama(artis, BATAS_ARTIS)].filter(
    (x) => x.length > 0,
  );

  const dasar = (bagian.join(" - ") || sanitasiNama(cadangan, BATAS_PENUH) || NAMA_CADANGAN)
    .slice(0, BATAS_PENUH)
    .trim();

  return `${dasar}.lrc`;
}

/**
 * Nama dari kolom "Nama file" yang disunting pengguna.
 *
 * Akhiran `.lrc` yang ikut diketik tidak digandakan; isi yang kosong setelah
 * dibersihkan jatuh ke nama cadangan.
 */
export function namaDariSuntingan(teks: string): string {
  const dasar = sanitasiNama(teks.replace(/\.lrc$/i, ""), BATAS_PENUH);
  return `${dasar || NAMA_CADANGAN}.lrc`;
}

/** Nama arsip `.zip` dari nama `.lrc` yang sama, tanpa akhiran ganda. */
export function namaZip(dariLrc: string): string {
  return `${dariLrc.replace(/\.lrc$/i, "")}.zip`;
}

/**
 * Nama unik di dalam satu arsip: duplikat diberi ` (2)`, ` (3)`, dan seterusnya.
 * Himpunan `dipakai` diperbarui di tempat.
 */
export function namaUnik(nama: string, dipakai: Set<string>): string {
  const dasar = nama.replace(/\.lrc$/i, "");
  let calon = `${dasar}.lrc`;
  let n = 2;
  while (dipakai.has(calon)) {
    calon = `${dasar} (${n}).lrc`;
    n += 1;
  }
  dipakai.add(calon);
  return calon;
}
