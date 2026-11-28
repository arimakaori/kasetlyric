import { describe, expect, it } from "vitest";
import { formatDurasi, formatPersen, formatUkuran, namaBerkasAman } from "./format";

describe("formatDurasi", () => {
  it("memformat menit dan detik dua digit", () => {
    expect(formatDurasi(0)).toBe("00:00");
    expect(formatDurasi(72)).toBe("01:12");
    expect(formatDurasi(59.9)).toBe("00:59");
  });

  it("memakai jam bila perlu", () => {
    expect(formatDurasi(3661)).toBe("1:01:01");
  });

  it("aman untuk nilai tidak masuk akal", () => {
    expect(formatDurasi(-5)).toBe("00:00");
    expect(formatDurasi(Number.NaN)).toBe("00:00");
    expect(formatDurasi(Number.POSITIVE_INFINITY)).toBe("00:00");
  });
});

describe("formatUkuran", () => {
  it("memakai MB desimal, bukan MiB", () => {
    expect(formatUkuran(46_359_996)).toBe("46,4 MB");
  });

  it("turun ke KB dan naik ke GB", () => {
    expect(formatUkuran(500)).toBe("1 KB");
    expect(formatUkuran(2_500_000_000)).toBe("2,5 GB");
  });

  it("aman untuk nol dan negatif", () => {
    expect(formatUkuran(0)).toBe("0 MB");
    expect(formatUkuran(-1)).toBe("0 MB");
  });
});

describe("formatPersen", () => {
  it("membulatkan ke bawah dan menjepit 0..100", () => {
    expect(formatPersen(1, 3)).toBe(33);
    expect(formatPersen(5, 3)).toBe(100);
    expect(formatPersen(-1, 3)).toBe(0);
    expect(formatPersen(1, 0)).toBe(0);
  });
});

describe("namaBerkasAman", () => {
  it("membuang karakter terlarang Windows", () => {
    expect(namaBerkasAman('Yoru: "Kaze"?')).toBe("Yoru Kaze.lrc");
  });

  it("memberi cadangan bila kosong", () => {
    expect(namaBerkasAman("   ")).toBe("lirik.lrc");
    expect(namaBerkasAman("///")).toBe("lirik.lrc");
  });

  it("memotong judul panjang", () => {
    const hasil = namaBerkasAman("あ".repeat(200));
    expect(hasil.length).toBe(84);
    expect(hasil.endsWith(".lrc")).toBe(true);
  });
});
