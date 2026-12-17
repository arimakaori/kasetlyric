/**
 * Contoh untuk panel opsi gaya Mandarin.
 *
 * Kenapa teks tetap, bukan dihitung di komponen seperti Jepang dan Korea:
 * mesin pinyin butuh `pinyin.json` 3,3 MB, dan berkas itu tidak boleh diunduh
 * hanya karena halaman `#/zh` dibuka. Menghitung contoh berarti memuat data
 * lebih dulu, yang justru dilarang.
 *
 * Supaya teks ini tidak bisa basi, `tests/mandarin.test.ts` menjalankan mesin
 * yang sebenarnya pada tiap entri di bawah dan membandingkannya dengan `hasil`.
 * Jadi nilainya tetap hasil mesin, hanya dihitung di waktu uji, bukan di tab.
 */

import type { OpsiMandarin } from "../opsiMandarin";

/** Satu varian: nama internal, opsi yang membedakannya, dan keluarannya. */
export interface VarianContoh {
  nama: string;
  opsi: Partial<OpsiMandarin>;
  hasil: string;
}

/** Satu kelompok contoh: teks sumber dan varian yang dibandingkan. */
export interface KelompokContoh {
  sumber: string;
  varian: readonly VarianContoh[];
}

export const CONTOH_NADA: KelompokContoh = {
  sumber: "我们",
  varian: [
    { nama: "tanda", opsi: { gayaNada: "tanda" }, hasil: "wǒmen" },
    { nama: "angka", opsi: { gayaNada: "angka" }, hasil: "wo3men5" },
    { nama: "tanpa", opsi: { gayaNada: "tanpa" }, hasil: "women" },
  ],
};

export const CONTOH_SANDHI: KelompokContoh = {
  sumber: "一起",
  varian: [
    { nama: "standar", opsi: { sandhi: "standar" }, hasil: "yīqǐ" },
    { nama: "tulis", opsi: { sandhi: "tulis" }, hasil: "yìqǐ" },
  ],
};

export const CONTOH_KAPITAL: KelompokContoh = {
  sumber: "你好世界",
  varian: [
    { nama: "mati", opsi: { kapitalAwal: false }, hasil: "nǐhǎo shìjiè" },
    { nama: "hidup", opsi: { kapitalAwal: true }, hasil: "Nǐhǎo shìjiè" },
  ],
};

export const CONTOH_SHEI: KelompokContoh = {
  sumber: "谁在唱歌",
  varian: [
    { nama: "shei", opsi: { varianShei: "shei" }, hasil: "shéi zài chànggē" },
    { nama: "shui", opsi: { varianShei: "shui" }, hasil: "shuí zài chànggē" },
  ],
};

/** Semua kelompok, dipakai uji supaya tidak ada yang terlewat. */
export const SEMUA_CONTOH: readonly KelompokContoh[] = [
  CONTOH_NADA,
  CONTOH_SANDHI,
  CONTOH_KAPITAL,
  CONTOH_SHEI,
];
