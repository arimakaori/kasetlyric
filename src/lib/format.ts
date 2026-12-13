import { LOKAL } from "./i18n";
import type { Bahasa } from "./i18n";

/** Format durasi detik ke `mm:ss` (atau `h:mm:ss` bila lebih dari satu jam). */ export function formatDurasi(
  detik: number,
): string {
  if (!Number.isFinite(detik) || detik < 0) return "00:00";

  const total = Math.floor(detik);
  const jam = Math.floor(total / 3600);
  const menit = Math.floor((total % 3600) / 60);
  const sisa = total % 60;

  const dua = (n: number) => String(n).padStart(2, "0");

  return jam > 0 ? `${jam}:${dua(menit)}:${dua(sisa)}` : `${dua(menit)}:${dua(sisa)}`;
}

/** Format byte ke satuan desimal (MB, bukan MiB) sesuai bahasa aktif. */
export function formatUkuran(byte: number, bahasa: Bahasa = "id"): string {
  if (!Number.isFinite(byte) || byte <= 0) return "0 MB";

  const mb = byte / 1_000_000;
  const lokal = LOKAL[bahasa];

  if (mb >= 1000) {
    return `${(mb / 1000).toLocaleString(lokal, { maximumFractionDigits: 2 })} GB`;
  }
  if (mb >= 1) {
    return `${mb.toLocaleString(lokal, { maximumFractionDigits: 1 })} MB`;
  }
  return `${(byte / 1000).toLocaleString(lokal, { maximumFractionDigits: 0 })} KB`;
}

/** Persen bulat dari dua angka; aman untuk pembagi nol. */
export function formatPersen(bagian: number, total: number): number {
  if (!Number.isFinite(bagian) || !Number.isFinite(total) || total <= 0) return 0;
  const nilai = Math.floor((bagian / total) * 100);
  return Math.min(100, Math.max(0, nilai));
}

/** Nama berkas aman dari judul lagu: buang karakter yang tidak sah di Windows. */
export function namaBerkasAman(judul: string, akhiran = ".lrc"): string {
  const bersih = judul
    .normalize("NFC")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

  return (bersih.length > 0 ? bersih : "lirik") + akhiran;
}
