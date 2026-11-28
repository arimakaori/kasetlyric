/**
 * Penulis zip minimal: metode "stored" saja, tanpa kompresi.
 *
 * Lirik berukuran beberapa kilobyte; menambahkan dependensi zip hanya untuk
 * mengemas beberapa berkas kecil tidak sepadan. Formatnya tetap zip standar
 * sehingga bisa dibuka Windows Explorer, macOS, 7-Zip, dan unzip.
 */

export interface EntriZip {
  nama: string;
  isi: Uint8Array;
}

const TABEL_CRC = (() => {
  const tabel = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tabel[i] = c >>> 0;
  }
  return tabel;
})();

/** CRC-32 sesuai spesifikasi zip (polinom terbalik 0xEDB88320). */
export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = TABEL_CRC[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Tanggal dan waktu format MS-DOS (2 detik per satuan, tahun dasar 1980). */
function waktuDos(tanggal: Date): { waktu: number; tanggal: number } {
  const tahun = Math.max(1980, tanggal.getFullYear());
  return {
    waktu:
      (tanggal.getHours() << 11) |
      (tanggal.getMinutes() << 5) |
      Math.floor(tanggal.getSeconds() / 2),
    tanggal: ((tahun - 1980) << 9) | ((tanggal.getMonth() + 1) << 5) | tanggal.getDate(),
  };
}

/** Bendera umum: bit 11 menandai nama berkas ber-UTF-8. */
const BENDERA_UTF8 = 0x0800;

export function buatZip(entri: EntriZip[], sekarang = new Date()): Uint8Array {
  const { waktu, tanggal } = waktuDos(sekarang);
  const enkoder = new TextEncoder();

  const lokal: Uint8Array[] = [];
  const pusat: Uint8Array[] = [];
  let offset = 0;

  for (const { nama, isi } of entri) {
    const namaByte = enkoder.encode(nama);
    const crc = crc32(isi);

    const kepalaLokal = new Uint8Array(30 + namaByte.length);
    const lv = new DataView(kepalaLokal.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, BENDERA_UTF8, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, waktu, true);
    lv.setUint16(12, tanggal, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, isi.length, true);
    lv.setUint32(22, isi.length, true);
    lv.setUint16(26, namaByte.length, true);
    lv.setUint16(28, 0, true);
    kepalaLokal.set(namaByte, 30);

    lokal.push(kepalaLokal, isi);

    const kepalaPusat = new Uint8Array(46 + namaByte.length);
    const pv = new DataView(kepalaPusat.buffer);
    pv.setUint32(0, 0x02014b50, true);
    pv.setUint16(4, 20, true);
    pv.setUint16(6, 20, true);
    pv.setUint16(8, BENDERA_UTF8, true);
    pv.setUint16(10, 0, true);
    pv.setUint16(12, waktu, true);
    pv.setUint16(14, tanggal, true);
    pv.setUint32(16, crc, true);
    pv.setUint32(20, isi.length, true);
    pv.setUint32(24, isi.length, true);
    pv.setUint16(28, namaByte.length, true);
    pv.setUint16(30, 0, true);
    pv.setUint16(32, 0, true);
    pv.setUint16(34, 0, true);
    pv.setUint16(36, 0, true);
    pv.setUint32(38, 0, true);
    pv.setUint32(42, offset, true);
    kepalaPusat.set(namaByte, 46);

    pusat.push(kepalaPusat);

    offset += kepalaLokal.length + isi.length;
  }

  const ukuranPusat = pusat.reduce((total, b) => total + b.length, 0);
  const akhir = new Uint8Array(22);
  const ev = new DataView(akhir.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entri.length, true);
  ev.setUint16(10, entri.length, true);
  ev.setUint32(12, ukuranPusat, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const bagian = [...lokal, ...pusat, akhir];
  const total = bagian.reduce((jumlah, b) => jumlah + b.length, 0);
  const keluaran = new Uint8Array(total);

  let posisi = 0;
  for (const b of bagian) {
    keluaran.set(b, posisi);
    posisi += b.length;
  }

  return keluaran;
}
