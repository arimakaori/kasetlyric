/**
 * Romanizer bahasa Korea: Revised Romanization (RR) berdasarkan bunyi.
 *
 * Diturunkan dari paket `hangul-romanizer` 0.1.0, lalu ditulis ulang sebagian
 * besar: urutan aturan, penanganan ㅎ, dan pemisahan kata diperbaiki. Tabel
 * jamo dan pendekatan dekomposisi tetap berasal dari paket tersebut.
 *
 * ---------------------------------------------------------------------------
 * MIT License
 *
 * Copyright (c) 2026 Hangul Romanizer contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 * ---------------------------------------------------------------------------
 *
 * Aturan yang dipakai (국어의 로마자 표기법, 2000):
 *   - Gugus konsonan akhir disesuaikan dengan bunyi: 연음, 비음화, 유음화,
 *     구개음화, 그리고 ㅎ의 축약.
 *   - 경음화 tidak ditulis: 압구정 Apgujeong, bukan Apkkujeong.
 *   - Huruf awal kata selalu g/d/b/j; k/t/p hanya muncul sebagai 받침.
 *   - Aspirasi untuk bentuk 용언 -해/-했/-하 setelah 받침 ㄱ/ㄷ/ㅂ-family:
 *     가득해 gadeukae, 시작해 sijakae, 축하해 chukahae (제3장 제1항 4).
 *     체언 yang aksaranya sama tetap menulis h lewat `NOMINA_TETAP_H`
 *     (다만: 축하 chukha, 묵호 Mukho, 집현전 Jiphyeonjeon).
 *
 * Yang sengaja tidak ditebak:
 *   - ㄴ 첨가 (학여울 Hangnyeoul, 꽃잎 kkonnip) dan ㄴ+ㄹ pada kata majemuk
 *     (신문로 Sinmunno) butuh pengetahuan morfologi. Keduanya lewat
 *     `data/overrides-korea.json`.
 *   - Nama diri tidak punya logika khusus; perlakukan sebagai teks biasa.
 */

import type { OpsiKorea } from "../opsiKorea";
import type { Pengecualian } from "../overrides";
import { potongPengecualian } from "../overrides";
import type { HasilRomanisasi, RomanizerKorea } from "./index";

/** Satu suku kata Hangul yang sudah dipecah jadi jamo kompatibilitas. */
interface Suku {
  asli: string;
  awal: string;
  tengah: string;
  akhir: string;
  /** Onset ㅎ milik 체언 yang harus tetap ditulis h (klausa 다만). */
  tetapH?: boolean;
}

type Unit = { jenis: "suku"; suku: Suku } | { jenis: "teks"; isi: string };

const AWAL = [
  "ㄱ",
  "ㄲ",
  "ㄴ",
  "ㄷ",
  "ㄸ",
  "ㄹ",
  "ㅁ",
  "ㅂ",
  "ㅃ",
  "ㅅ",
  "ㅆ",
  "ㅇ",
  "ㅈ",
  "ㅉ",
  "ㅊ",
  "ㅋ",
  "ㅌ",
  "ㅍ",
  "ㅎ",
];

const TENGAH = [
  "ㅏ",
  "ㅐ",
  "ㅑ",
  "ㅒ",
  "ㅓ",
  "ㅔ",
  "ㅕ",
  "ㅖ",
  "ㅗ",
  "ㅘ",
  "ㅙ",
  "ㅚ",
  "ㅛ",
  "ㅜ",
  "ㅝ",
  "ㅞ",
  "ㅟ",
  "ㅠ",
  "ㅡ",
  "ㅢ",
  "ㅣ",
];

const AKHIR = [
  "",
  "ㄱ",
  "ㄲ",
  "ㄳ",
  "ㄴ",
  "ㄵ",
  "ㄶ",
  "ㄷ",
  "ㄹ",
  "ㄺ",
  "ㄻ",
  "ㄼ",
  "ㄽ",
  "ㄾ",
  "ㄿ",
  "ㅀ",
  "ㅁ",
  "ㅂ",
  "ㅄ",
  "ㅅ",
  "ㅆ",
  "ㅇ",
  "ㅈ",
  "ㅊ",
  "ㅋ",
  "ㅌ",
  "ㅍ",
  "ㅎ",
];

const DASAR_HANGUL = 0xac00;
const AKHIR_HANGUL = 0xd7a3;
const AWAL_JAMO = 0x3131;
const AKHIR_JAMO = 0x3163;
const JUMLAH_TENGAH = 21;
const JUMLAH_AKHIR = 28;
const BLOK_AWAL = JUMLAH_TENGAH * JUMLAH_AKHIR;

const AWAL_RR: Record<string, string> = {
  ㄱ: "g",
  ㄲ: "kk",
  ㄴ: "n",
  ㄷ: "d",
  ㄸ: "tt",
  ㄹ: "r",
  ㅁ: "m",
  ㅂ: "b",
  ㅃ: "pp",
  ㅅ: "s",
  ㅆ: "ss",
  ㅇ: "",
  ㅈ: "j",
  ㅉ: "jj",
  ㅊ: "ch",
  ㅋ: "k",
  ㅌ: "t",
  ㅍ: "p",
  ㅎ: "h",
};

const TENGAH_RR: Record<string, string> = {
  ㅏ: "a",
  ㅐ: "ae",
  ㅑ: "ya",
  ㅒ: "yae",
  ㅓ: "eo",
  ㅔ: "e",
  ㅕ: "yeo",
  ㅖ: "ye",
  ㅗ: "o",
  ㅘ: "wa",
  ㅙ: "wae",
  ㅚ: "oe",
  ㅛ: "yo",
  ㅜ: "u",
  ㅝ: "wo",
  ㅞ: "we",
  ㅟ: "wi",
  ㅠ: "yu",
  ㅡ: "eu",
  ㅢ: "ui",
  ㅣ: "i",
};

const AKHIR_RR: Record<string, string> = {
  "": "",
  ㄱ: "k",
  ㄲ: "k",
  ㄳ: "k",
  ㄴ: "n",
  ㄵ: "n",
  ㄶ: "n",
  ㄷ: "t",
  ㄹ: "l",
  ㄺ: "k",
  ㄻ: "m",
  ㄼ: "l",
  ㄽ: "l",
  ㄾ: "l",
  ㄿ: "p",
  ㅀ: "l",
  ㅁ: "m",
  ㅂ: "p",
  ㅄ: "p",
  ㅅ: "t",
  ㅆ: "t",
  ㅇ: "ng",
  ㅈ: "t",
  ㅊ: "t",
  ㅋ: "k",
  ㅌ: "t",
  ㅍ: "p",
  ㅎ: "t",
};

/** Jamo kompatibilitas yang berdiri sendiri (ㅋㅋㅋ, ㅠㅠ). */
const JAMO_RR: Record<string, string> = {
  ㄱ: "g",
  ㄲ: "kk",
  ㄳ: "gs",
  ㄴ: "n",
  ㄵ: "nj",
  ㄶ: "nh",
  ㄷ: "d",
  ㄸ: "tt",
  ㄹ: "r",
  ㄺ: "lg",
  ㄻ: "lm",
  ㄼ: "lb",
  ㄽ: "ls",
  ㄾ: "lt",
  ㄿ: "lp",
  ㅀ: "lh",
  ㅁ: "m",
  ㅂ: "b",
  ㅃ: "pp",
  ㅄ: "bs",
  ㅅ: "s",
  ㅆ: "ss",
  ㅇ: "ng",
  ㅈ: "j",
  ㅉ: "jj",
  ㅊ: "ch",
  ㅋ: "k",
  ㅌ: "t",
  ㅍ: "p",
  ㅎ: "h",
  ...TENGAH_RR,
};

/** 받침 majemuk yang pecah saat bertemu vokal: [sisa, pindah]. */
const PECAH_AKHIR: Record<string, [string, string]> = {
  ㄳ: ["ㄱ", "ㅅ"],
  ㄵ: ["ㄴ", "ㅈ"],
  ㄶ: ["ㄴ", "ㅎ"],
  ㄺ: ["ㄹ", "ㄱ"],
  ㄻ: ["ㄹ", "ㅁ"],
  ㄼ: ["ㄹ", "ㅂ"],
  ㄽ: ["ㄹ", "ㅅ"],
  ㄾ: ["ㄹ", "ㅌ"],
  ㄿ: ["ㄹ", "ㅍ"],
  ㅀ: ["ㄹ", "ㅎ"],
  ㅄ: ["ㅂ", "ㅅ"],
};

/** 받침 tunggal yang pindah utuh ke onset di depan vokal. */
const PINDAH_SEDERHANA = new Set([
  "ㄱ",
  "ㄲ",
  "ㄴ",
  "ㄷ",
  "ㄹ",
  "ㅁ",
  "ㅂ",
  "ㅅ",
  "ㅆ",
  "ㅈ",
  "ㅊ",
  "ㅋ",
  "ㅌ",
  "ㅍ",
]);

/** 비음화: 받침 → [ŋ, n, m] sesuai tempat artikulasi onset berikutnya. */
const NASAL: Record<string, string> = {
  ㄱ: "ㅇ",
  ㄲ: "ㅇ",
  ㄳ: "ㅇ",
  ㄺ: "ㅇ",
  ㅋ: "ㅇ",
  ㄷ: "ㄴ",
  ㅅ: "ㄴ",
  ㅆ: "ㄴ",
  ㅈ: "ㄴ",
  ㅊ: "ㄴ",
  ㅌ: "ㄴ",
  ㅎ: "ㄴ",
  ㅂ: "ㅁ",
  ㅄ: "ㅁ",
  ㄿ: "ㅁ",
  ㅍ: "ㅁ",
  ㄵ: "ㄴ",
  ㄶ: "ㄴ",
  ㄻ: "ㅁ",
  ㅀ: "ㄹ",
};

/** ㅎ yang lenyap di depan vokal: dasar 받침 yang tersisa (ㄶ → ㄴ, ㅀ → ㄹ). */
const DASAR_H: Record<string, string> = {
  ㅎ: "",
  ㄶ: "ㄴ",
  ㅀ: "ㄹ",
};

/**
 * ㅎ + 예사소리 → 거센소리. ㅅ menjadi ㅆ (닿소 [다쏘], 좋소 [조쏘]).
 * 표준 발음법 제12항 1 dan 2.
 */
const ASPIRASI_DARI_H: Record<string, string> = {
  ㄱ: "ㅋ",
  ㄷ: "ㅌ",
  ㅅ: "ㅆ",
  ㅈ: "ㅊ",
};

/**
 * 받침 yang dinetralkan jadi [ㄷ] lalu bertemu ㅎ awal → ㅌ.
 * 표준 발음법 제12항 붙임 2: 옷 한 벌 [오탄벌], 낮 한때 [나탄때],
 * 꽃 한 송이 [꼬탄송이], 숱하다 [수타다]. Jadi 못해 [모태] → motae.
 * Bentuk 히/혀 ditangani lebih dulu lewat PINDAH_KE_H (꽂히다 → kkochida).
 * ㄱ/ㅂ sengaja tidak ikut: h tetap ditulis pada 체언 (묵호 Mukho).
 */
const ASPIRASI_KE_H: Record<string, string> = {
  ㄷ: "ㅌ",
  ㅅ: "ㅌ",
  ㅆ: "ㅌ",
  ㅈ: "ㅌ",
  ㅊ: "ㅌ",
  ㅌ: "ㅌ",
};

/**
 * Aspirasi ㄱ/ㅂ-family + onset ㅎ dengan vokal ㅏ/ㅐ untuk bentuk 용언
 * -해/-했/-하 (하, 한, 할, 함, 합, 학, 해, 했). 표준 발음법 제12항 붙임 1
 * dan 국어의 로마자 표기법 제3장 제1항 4: 가득해 [가드캐] gadeukae,
 * 시작할래 [시자칼래] sijakallae, 대답해 [대다패] daedapae,
 * 축하해 [추카해] chukahae. 받침 ㄷ-family sudah lewat ASPIRASI_KE_H.
 */
const ASPIRASI_KE_HA: Record<string, string | [string, string]> = {
  ㄱ: "ㅋ",
  ㄲ: "ㅋ",
  ㄳ: "ㅋ",
  ㄺ: ["ㄹ", "ㅋ"],
  ㄵ: ["ㄴ", "ㅊ"],
  ㅂ: "ㅍ",
  ㅍ: "ㅍ",
  ㄼ: ["ㄹ", "ㅍ"],
  ㄿ: ["ㄹ", "ㅍ"],
  ㅄ: "ㅍ",
};

/**
 * 체언에서 ‘ㄱ, ㄷ, ㅂ’ 뒤에 ‘ㅎ’이 따를 때에는 ‘ㅎ’을 밝혀 적는다
 * (국어의 로마자 표기법 제3장 제1항 4 다만: 묵호 Mukho, 집현전 Jiphyeonjeon).
 * Daftar kecil ini menahan aspirasi pada nomina yang aksaranya bertabrakan
 * dengan pola -해/-했/-하. Bentuk turunan 용언 (축하해, 입학한, 역할하다)
 * tidak ditahan: sisa setelah stem yang diawali 하/해/했/… dianggap konjugasi.
 * 묵호 (vokal ㅗ) dan 집현전 (vokal ㅕ, sudah lewat `data/overrides-korea.json`)
 * tidak memerlukan entri di sini.
 */
const NOMINA_TETAP_H = [
  "각하",
  "국한",
  "북한",
  "역할",
  "축하",
  "박해",
  "독해",
  "북해",
  "흑해",
  "백해",
  "육해",
  "박하",
  "입학",
  "복학",
  "편입학",
  "역학",
  "약학",
  "법학",
  "국학",
  "집합",
  "복합",
  "적합",
  "부적합",
  "백합",
  "접합",
  "사립학교",
  "공립학교",
  "국립학교",
];

/** Awal sisa setelah stem 체언 yang menandakan bentuk 용언 (축하해, 복학하다). */
const AWALAN_VERBA_SETELAH_NOMINA = [
  "하",
  "한",
  "할",
  "함",
  "합",
  "해",
  "했",
  "드리",
  "드려",
  "드릴",
  "받",
];

/** Partikel yang diawali `한` dan bukan konjugasi: 축하한테. */
const PARTIKEL_HAN = ["한테", "한테서"];

const NOMINA_TETAP_H_URUT = [...NOMINA_TETAP_H].sort((a, b) => b.length - a.length);

/**
 * Onset yang menempel ke 받침 di depan ㅎ+ㅣ/ㅕ (굳히다 guchida, 잡혀 japyeo).
 * ㄵ + 히 → ㄴㅊ (앉히다 [안치다], 표준 발음법 제12항 붙임 1).
 * Bentuk 비음/유음 tidak ikut: ㅎ tetap ditulis h pada kata majemuk.
 */
const PINDAH_KE_H: Record<string, string | [string, string]> = {
  ㄱ: "ㅋ",
  ㄷ: "ㅊ",
  ㅂ: "ㅍ",
  ㅈ: "ㅊ",
  ㄵ: ["ㄴ", "ㅊ"],
  ㄺ: ["ㄹ", "ㅋ"],
  ㄼ: ["ㄹ", "ㅍ"],
};

function satuHuruf(nilai: string): string | null {
  const daftar = Array.from(nilai);
  return daftar.length === 1 ? (daftar[0] ?? null) : null;
}

/** Pecah satu suku kata Hangul precomposed; `null` untuk selain itu. */
function pecahSuku(huruf: string): Suku | null {
  const satu = satuHuruf(huruf);
  if (satu === null) return null;

  const kode = satu.codePointAt(0);
  if (kode === undefined || kode < DASAR_HANGUL || kode > AKHIR_HANGUL) return null;

  const indeks = kode - DASAR_HANGUL;
  const awal = AWAL[Math.floor(indeks / BLOK_AWAL)];
  const tengah = TENGAH[Math.floor((indeks % BLOK_AWAL) / JUMLAH_AKHIR)];
  const akhir = AKHIR[indeks % JUMLAH_AKHIR];
  if (awal === undefined || tengah === undefined || akhir === undefined) return null;

  return { asli: satu, awal, tengah, akhir };
}

function adalahJamo(huruf: string): boolean {
  const kode = huruf.codePointAt(0);
  return kode !== undefined && kode >= AWAL_JAMO && kode <= AKHIR_JAMO;
}

function tambahTeks(unit: Unit[], isi: string): void {
  const terakhir = unit.at(-1);
  if (terakhir && terakhir.jenis === "teks") terakhir.isi += isi;
  else unit.push({ jenis: "teks", isi });
}

/**
 * Tandai suku kata ber-onset ㅎ pada 체언 di `NOMINA_TETAP_H` supaya tetap
 * ditulis h. Kata dipisah di setiap non-suku, bukan di spasi saja, agar
 * `lintasKata` tidak menyatukan 체언 dengan kata sebelumnya.
 * Bentuk turunan 용언 (축하해, 복학하다, 역할할) tidak ditandai; 체언 + partikel
 * (축하를, 역할은) dan kata turunan bukan verba (축하금, 복학생) ditandai.
 */
function tandaiNominaTetapH(unit: Unit[]): void {
  let i = 0;
  while (i < unit.length) {
    const awalUnit = unit[i];
    if (!awalUnit || awalUnit.jenis !== "suku") {
      i += 1;
      continue;
    }

    let j = i;
    const sukuKata: Suku[] = [];
    while (j < unit.length) {
      const u = unit[j];
      if (!u || u.jenis !== "suku") break;
      sukuKata.push(u.suku);
      j += 1;
    }

    const kata = sukuKata.map((s) => s.asli).join("");
    for (const stem of NOMINA_TETAP_H_URUT) {
      if (!kata.startsWith(stem)) continue;

      const sisa = kata.slice(stem.length);
      const partikelHan = PARTIKEL_HAN.some((p) => sisa.startsWith(p));
      const verba = !partikelHan && AWALAN_VERBA_SETELAH_NOMINA.some((a) => sisa.startsWith(a));

      if (!verba) {
        for (const suku of sukuKata.slice(0, stem.length)) {
          if (suku.awal === "ㅎ") suku.tetapH = true;
        }
      }
      break;
    }

    i = j;
  }
}

function tokenisasi(baris: string): Unit[] {
  const unit: Unit[] = [];

  for (const huruf of Array.from(baris)) {
    const suku = pecahSuku(huruf);
    if (suku) {
      unit.push({ jenis: "suku", suku });
      continue;
    }

    if (adalahJamo(huruf)) {
      const romaji = JAMO_RR[huruf];
      tambahTeks(unit, romaji ?? huruf);
      continue;
    }

    tambahTeks(unit, huruf);
  }

  return unit;
}

/**
 * Terapkan aturan bunyi pada sepasang suku kata bersebelahan.
 * Mengembalikan `true` bila ada yang berubah.
 */
function atur(kiri: Suku, kanan: Suku): boolean {
  let berubah = false;

  // 1. ㅎ sebagai onset.
  if (kanan.awal === "ㅎ") {
    if (kanan.tengah === "ㅣ" || kanan.tengah === "ㅕ") {
      const pindah = PINDAH_KE_H[kiri.akhir];
      if (pindah !== undefined) {
        if (Array.isArray(pindah)) {
          kiri.akhir = pindah[0];
          kanan.awal = pindah[1];
        } else {
          kiri.akhir = "";
          kanan.awal = pindah;
        }
        return true;
      }
    }

    // 받침 ㅅ/ㅆ/ㅈ/ㅊ/ㅌ/ㄷ + ㅎ → 거센소리 (못해 [모태] motae).
    // ㅎ lenyap bersama 받침, jadi 비음화 berikutnya tidak lagi melihatnya.
    const ganti = ASPIRASI_KE_H[kiri.akhir];
    if (ganti !== undefined) {
      kiri.akhir = "";
      kanan.awal = ganti;
      return true;
    }

    // 받침 ㄱ/ㅂ-family + ㅎ+ㅏ/ㅐ untuk 용언 -해/-했/-하/… (Opsi A).
    // 체언 yang ditandai `tetapH` (축하 chukha) tidak ikut.
    if (kanan.tetapH !== true && (kanan.tengah === "ㅏ" || kanan.tengah === "ㅐ")) {
      const aspirasi = ASPIRASI_KE_HA[kiri.akhir];
      if (aspirasi !== undefined) {
        if (Array.isArray(aspirasi)) {
          kiri.akhir = aspirasi[0];
          kanan.awal = aspirasi[1];
        } else {
          kiri.akhir = "";
          kanan.awal = aspirasi;
        }
        return true;
      }
    }

    // Selain bentuk di atas, ㅎ awal tetap ditulis h: 묵호 Mukho, 국화 gukhwa.
    return berubah;
  }

  // 2. 구개음화: ㄷ/ㅌ + 이.
  if (kanan.awal === "ㅇ" && kanan.tengah === "ㅣ") {
    if (kiri.akhir === "ㄷ") {
      kiri.akhir = "";
      kanan.awal = "ㅈ";
      return true;
    }
    if (kiri.akhir === "ㅌ") {
      kiri.akhir = "";
      kanan.awal = "ㅊ";
      return true;
    }
  }

  // 3. 받침 ㅎ (termasuk ㄶ dan ㅀ).
  const dasarH = DASAR_H[kiri.akhir];
  if (dasarH !== undefined) {
    if (kanan.awal === "ㄴ" || kanan.awal === "ㅁ") {
      kiri.akhir = kanan.awal === "ㅁ" ? "ㅁ" : "ㄴ";
    } else if (kanan.awal === "ㅇ") {
      // 제12항 4: ㅎ lenyap di depan 모음으로 시작된 어미·접미사, lalu dasar
      // 받침 pindah lewat 연음: 싫어 [시러] sireo, 뚫어 [뚜러] ttureo.
      kiri.akhir = dasarH;
    } else {
      const ganti = ASPIRASI_DARI_H[kanan.awal];
      kiri.akhir = dasarH;
      if (ganti !== undefined) kanan.awal = ganti;
    }
    berubah = true;
  }

  // 4. 연음: 받침 + vokal.
  if (kanan.awal === "ㅇ" && kiri.akhir !== "" && kiri.akhir !== "ㅇ" && kiri.akhir !== "ㅎ") {
    const pecah = PECAH_AKHIR[kiri.akhir];
    if (pecah !== undefined) {
      kiri.akhir = pecah[0];
      kanan.awal = pecah[1];
      berubah = true;
    } else if (PINDAH_SEDERHANA.has(kiri.akhir)) {
      kanan.awal = kiri.akhir;
      kiri.akhir = "";
      berubah = true;
    }
  }

  // 5. 비음화 dan ㄹ의 비음화.
  if (kanan.awal === "ㄴ" || kanan.awal === "ㅁ") {
    const nasal = NASAL[kiri.akhir];
    if (nasal !== undefined && nasal !== kiri.akhir) {
      kiri.akhir = nasal;
      berubah = true;
    }
  } else if (
    kanan.awal === "ㄹ" &&
    kiri.akhir !== "" &&
    kiri.akhir !== "ㄴ" &&
    kiri.akhir !== "ㄹ"
  ) {
    const nasal = NASAL[kiri.akhir];
    if (nasal !== undefined) kiri.akhir = nasal;
    kanan.awal = "ㄴ";
    berubah = true;
  }

  // 6. 유음화: ㄴ+ㄹ dan ㄹ+ㄴ menjadi ㄹㄹ.
  if (
    (kiri.akhir === "ㄴ" && kanan.awal === "ㄹ") ||
    (kiri.akhir === "ㄹ" && kanan.awal === "ㄴ")
  ) {
    kiri.akhir = "ㄹ";
    kanan.awal = "ㄹ";
    berubah = true;
  }

  return berubah;
}

function jalankanAturan(run: Suku[]): void {
  for (let putaran = 0; putaran < 4; putaran += 1) {
    let berubah = false;
    for (let i = 0; i < run.length - 1; i += 1) {
      const kiri = run[i];
      const kanan = run[i + 1];
      if (kiri && kanan && atur(kiri, kanan)) berubah = true;
    }
    if (!berubah) break;
  }
}

function render(band = "", suku: Suku, sebelumnya: Suku | null): string {
  let awal = AWAL_RR[suku.awal] ?? "";
  if (suku.awal === "ㄹ" && sebelumnya !== null && sebelumnya.akhir === "ㄹ") {
    // 실라 → silla: ㄹ di antara ㄹ ditulis l, bukan r.
    awal = "l";
  }

  return band + awal + (TENGAH_RR[suku.tengah] ?? "") + (AKHIR_RR[suku.akhir] ?? "");
}

function kapitalkan(teks: string): string {
  const huruf = Array.from(teks);
  const indeks = huruf.findIndex((h) => h.toLowerCase() !== h.toUpperCase());
  if (indeks < 0) return teks;
  huruf[indeks] = huruf[indeks]!.toUpperCase();
  return huruf.join("");
}

/** Romanisasi satu potongan teks tanpa pengecualian. */
function romanisasiTeks(baris: string, opsi: OpsiKorea): { teks: string; adaHangul: boolean } {
  if (baris.length === 0) return { teks: "", adaHangul: false };

  const unit = tokenisasi(baris);
  tandaiNominaTetapH(unit);
  const adaHangul = unit.some((u) => u.jenis === "suku");

  // Kumpulkan deret suku kata. Bila lintasKata hidup, spasi tidak memutus
  // deret; spasinya sendiri tetap ditulis di posisi aslinya saat render.
  const deret: Suku[][] = [];
  let sekarang: Suku[] = [];

  for (const u of unit) {
    if (u.jenis === "suku") {
      sekarang.push(u.suku);
      continue;
    }

    const hanyaSpasi = u.isi.length > 0 && /^\s+$/.test(u.isi);
    if (opsi.lintasKata && hanyaSpasi) continue;

    if (sekarang.length > 0) {
      deret.push(sekarang);
      sekarang = [];
    }
  }

  if (sekarang.length > 0) deret.push(sekarang);

  for (const run of deret) jalankanAturan(run);

  let hasil = "";
  let sebelumnya: Suku | null = null;

  for (const u of unit) {
    if (u.jenis === "teks") {
      hasil += u.isi;
      continue;
    }
    hasil = render(hasil, u.suku, sebelumnya);
    sebelumnya = u.suku;
  }

  return { teks: opsi.kapitalAwal ? kapitalkan(hasil) : hasil, adaHangul };
}

function romanisasiBaris(baris: string, opsi: OpsiKorea, daftar: Pengecualian[]): HasilRomanisasi {
  if (daftar.length === 0) {
    const { teks, adaHangul } = romanisasiTeks(baris, opsi);
    return { teks, status: adaHangul ? "siap" : "lewat" };
  }

  let teks = "";
  let adaHangul = false;

  for (const potongan of potongPengecualian(baris, daftar)) {
    if (potongan.jenis === "romaji") {
      teks += potongan.isi;
      continue;
    }

    const bagian = romanisasiTeks(potongan.isi, opsi);
    teks += bagian.teks;
    adaHangul = adaHangul || bagian.adaHangul;
  }

  return { teks, status: adaHangul ? "siap" : "lewat" };
}

/** Buat romanizer Korea dengan daftar pengecualian (mis. 신문로 → sinmunno). */
export function buatRomanizerKorea(daftar: Pengecualian[] = []): RomanizerKorea {
  return {
    bahasa: "ko",
    romanisasi: (baris, opsi) => romanisasiBaris(baris, opsi, daftar),
  };
}
