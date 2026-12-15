/**
 * Uji asap browser sungguhan lewat Chrome DevTools Protocol.
 *
 * Bukan unit test. Skrip ini menyalakan Chrome/Edge headless, membuka situs
 * dev, menempel LRC, menekan tombol unduh kamus, lalu memeriksa apakah baris
 * benar-benar berubah menjadi romaji. Dipakai manual saat menutup tahap.
 *
 * Pemakaian:
 *   node scripts/uji-browser.mjs
 *   node scripts/uji-browser.mjs --chrome "C:\...\chrome.exe" --url http://localhost:5173/
 */

import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const argumen = process.argv.slice(2);
const ambil = (nama, cadangan) => {
  const i = argumen.indexOf(nama);
  return i >= 0 && argumen[i + 1] ? argumen[i + 1] : cadangan;
};

const PERAMBAN = ambil("--chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const URL_SITUS = ambil("--url", "http://localhost:5173/");
const PROFIL_TETAP = ambil("--profil", "");
const PORT = 9222;

/** Uji ini menguji alur romanisasi, jadi selalu berangkat dari halaman Jepang. */
const URL_DASAR = (() => {
  const alamat = new URL(URL_SITUS);
  alamat.hash = "";
  return alamat.toString();
})();

const URL_UJI = `${URL_DASAR}#/ja`;

/**
 * Sumber yang hanya boleh dimuat di halaman Jepang: skrip Worker, WASM Lindera,
 * dan arsip kamus. Beranda serta halaman unduh-saja tidak boleh menyentuhnya.
 */
const SUMBER_BERAT = "kamus|lindera|wasm|romanisasi\\.worker";

const CONTOH_LRC = [
  "[ti:Uji Asap]",
  "[ar:KasetLyric]",
  "[00:01.00]夜が明けるまで、ここにいて",
  "[00:05.50]東京へ行こう",
  "[00:07.00]暗い道でも日々照らす月",
  "[00:09.00]YES YES, まだ終わらない",
].join("\n");

/** Contoh Korea: 연음, kata majemuk lewat override, dan baris Latin. */
const CONTOH_LRC_KO = [
  "[ti:Uji Korea]",
  "[ar:KasetLyric]",
  "[00:01.00]사랑해 너를",
  "[00:04.00]신문로에서 만나",
  "[00:07.00]YES YES, 좋아",
].join("\n");

const tidur = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

async function tungguPort() {
  for (let i = 0; i < 100; i += 1) {
    try {
      const respons = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (respons.ok) return respons.json();
    } catch {
      // belum siap
    }
    await tidur(200);
  }
  throw new Error("DevTools tidak pernah siap.");
}

function hubungkan(wsUrl) {
  const soket = new WebSocket(wsUrl);
  const menunggu = new Map();
  let nomor = 0;

  const siap = new Promise((selesai, gagal) => {
    soket.addEventListener("open", () => selesai());
    soket.addEventListener("error", () => gagal(new Error("WebSocket CDP gagal.")));
  });

  soket.addEventListener("message", (peristiwa) => {
    const pesan = JSON.parse(peristiwa.data);
    const tunggu = menunggu.get(pesan.id);
    if (!tunggu) return;
    menunggu.delete(pesan.id);
    if (pesan.error) tunggu.gagal(new Error(pesan.error.message));
    else tunggu.selesai(pesan.result);
  });

  const kirim = (method, params = {}) =>
    new Promise((selesai, gagal) => {
      nomor += 1;
      menunggu.set(nomor, { selesai, gagal });
      soket.send(JSON.stringify({ id: nomor, method, params }));
    });

  return { siap, kirim, tutup: () => soket.close() };
}

async function evaluasi(sesi, ekspresi) {
  const hasil = await sesi.kirim("Runtime.evaluate", {
    expression: ekspresi,
    awaitPromise: true,
    returnByValue: true,
  });
  if (hasil.exceptionDetails) {
    throw new Error(hasil.exceptionDetails.exception?.description ?? "Evaluasi gagal.");
  }
  return hasil.result.value;
}

async function tungguSampai(sesi, ekspresi, batasMs, label) {
  const mulai = Date.now();
  while (Date.now() - mulai < batasMs) {
    if (await evaluasi(sesi, ekspresi)) return;
    await tidur(500);
  }
  throw new Error(`Waktu habis menunggu: ${label}`);
}

/** Buka tab baru pada hash tertentu; tiap tab punya sesi CDP sendiri. */
async function bukaTab(hash) {
  const target = await (
    await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(URL_DASAR + hash)}`, {
      method: "PUT",
    })
  ).json();
  const sesi = hubungkan(target.webSocketDebuggerUrl);
  await sesi.siap;
  await sesi.kirim("Runtime.enable");
  return sesi;
}

/** Hitung permintaan kamus, WASM, dan skrip Worker yang sudah terjadi di tab. */
function hitungSumberBerat(sesi) {
  return evaluasi(
    sesi,
    `performance.getEntriesByType('resource').filter((r) => new RegExp(${JSON.stringify(
      SUMBER_BERAT,
    )}).test(r.name)).length`,
  );
}

async function main() {
  const profil = PROFIL_TETAP || (await mkdtemp(join(tmpdir(), "kasetlyric-asap-")));

  const proses = spawn(
    PERAMBAN,
    [
      "--headless=new",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profil}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let sesi;
  try {
    await tungguPort();

    // Isolasi rute: beranda dan halaman unduh-saja tidak boleh memuat Worker,
    // WASM, atau kamus. Bila nanti halaman Jepang benar-benar memuatnya, uji ini
    // tetap bermakna karena angkanya dibandingkan.
    for (const [hash, penanda] of [
      ["#/", ".kartu-bahasa a"],
      ["#/en", "#nama-file"],
      ["#/ko", "#tempel-lrc"],
    ]) {
      const tab = await bukaTab(hash);
      try {
        await tungguSampai(
          tab,
          `!!document.querySelector('${penanda}')`,
          20_000,
          `halaman ${hash}`,
        );
        await tidur(2_000);
        const berat = await hitungSumberBerat(tab);
        process.stdout.write(`isolasi ${hash}: ${berat} sumber kamus/wasm/worker\n`);
        if (berat !== 0) {
          throw new Error(`${hash} memuat sumber yang seharusnya hanya ada di halaman Jepang.`);
        }
      } finally {
        tab.tutup();
      }
    }

    // Halaman Korea: romanisasi berjalan tanpa kamus, tanpa Worker, tanpa
    // unduhan apa pun. Ini juga bukti bahwa mesin Korea benar-benar terpisah.
    {
      const tab = await bukaTab("#/ko");
      try {
        await tungguSampai(tab, "!!document.querySelector('#tempel-lrc')", 20_000, "halaman Korea");

        await evaluasi(
          tab,
          `(() => {
            const area = document.querySelector('#tempel-lrc');
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
            setter.call(area, ${JSON.stringify(CONTOH_LRC_KO)});
            area.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
          })()`,
        );

        await tungguSampai(
          tab,
          "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
          10_000,
          "tombol romanisasi Korea",
        );
        await evaluasi(tab, "document.querySelector('#seksi-unggah .k-btn-utama').click(), true");

        await tungguSampai(
          tab,
          "document.body.innerText.includes('saranghae neoreul')",
          10_000,
          "hasil romanisasi Korea",
        );

        const ringkasKorea = await evaluasi(
          tab,
          `(() => {
            const teks = document.body.innerText;
            return {
              spasi: teks.includes('saranghae neoreul'),
              gabung: teks.includes('sinmunno'),
              latin: teks.includes('YES YES'),
              joa: teks.includes('joa'),
            };
          })()`,
        );
        process.stdout.write(`korea: ${JSON.stringify(ringkasKorea)}\n`);

        const gagalKorea = Object.entries(ringkasKorea).filter(([, nilai]) => !nilai);
        if (gagalKorea.length > 0) {
          throw new Error(`Korea gagal: ${gagalKorea.map(([k]) => k).join(", ")}`);
        }

        await evaluasi(
          tab,
          `(() => {
            window.__unduhan = [];
            if (!window.__cegatUnduh) {
              const asli = HTMLAnchorElement.prototype.click;
              HTMLAnchorElement.prototype.click = function () {
                window.__unduhan.push(this.download);
                return asli.call(this);
              };
              window.__cegatUnduh = true;
            }
            document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama').click();
            return true;
          })()`,
        );

        await tungguSampai(tab, "window.__unduhan.length > 0", 15_000, "nama berkas Korea");
        const namaKorea = await evaluasi(tab, "window.__unduhan[0]");
        process.stdout.write(`unduh (Korea): ${namaKorea}\n`);

        if (namaKorea !== "Uji Korea - KasetLyric.lrc") {
          throw new Error(`Nama berkas Korea tidak sesuai: ${namaKorea}`);
        }

        const beratKorea = await hitungSumberBerat(tab);
        process.stdout.write(`isolasi #/ko: ${beratKorea} sumber kamus/wasm/worker\n`);
        if (beratKorea !== 0) {
          throw new Error("#/ko memuat sumber berat; mesin Korea seharusnya mandiri.");
        }
      } finally {
        tab.tutup();
      }
    }

    const target = await (
      await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(URL_UJI)}`, {
        method: "PUT",
      })
    ).json();

    sesi = hubungkan(target.webSocketDebuggerUrl);
    await sesi.siap;
    await sesi.kirim("Runtime.enable");

    await tungguSampai(sesi, "!!document.querySelector('#tempel-lrc')", 20_000, "textarea");

    // Pencarian LRCLIB: ketik, tekan tombol cari, tunggu hasil, pilih yang pertama.
    // Selektor memakai id dan kelas, bukan teks tombol, supaya uji tetap jalan
    // dalam bahasa apa pun.
    await evaluasi(
      sesi,
      `(() => {
        const input = document.querySelector('#cari-lagu');
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'yoru ni kakeru');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('.baris-kontrol button').click();
        return true;
      })()`,
    );

    await tungguSampai(
      sesi,
      "document.querySelectorAll('.daftar-hasil .hasil').length > 0",
      20_000,
      "hasil LRCLIB",
    );
    const jumlahHasil = await evaluasi(
      sesi,
      "document.querySelectorAll('.daftar-hasil .hasil').length",
    );
    process.stdout.write(`cari: ${jumlahHasil} hasil dari LRCLIB\n`);

    await evaluasi(sesi, "document.querySelector('.daftar-hasil .hasil').click(), true");
    await tungguSampai(
      sesi,
      "document.querySelectorAll('.daftar-lirik').length > 0 && document.body.innerText.length > 400",
      15_000,
      "lirik hasil pencarian",
    );
    process.stdout.write("cari: lirik dimuat ke pratinjau\n");

    // Tempel LRC seperti pengguna: set nilai lalu picu event input.
    await evaluasi(
      sesi,
      `(() => {
        const area = document.querySelector('#tempel-lrc');
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(area, ${JSON.stringify(CONTOH_LRC)});
        area.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      })()`,
    );

    await tungguSampai(
      sesi,
      "document.body.innerText.includes('夜が明けるまで')",
      10_000,
      "baris pratinjau",
    );
    process.stdout.write("pratinjau: baris LRC terbaca\n");

    // Unduh kamus (44 MB dari dev server lokal), kecuali sudah tersimpan di OPFS.
    const perluUnduh = await evaluasi(
      sesi,
      `(() => {
        const tombol = document.querySelector('#seksi-kamus .kamus-aksi .k-btn-utama');
        if (!tombol) return false;
        tombol.click();
        return true;
      })()`,
    );
    process.stdout.write(
      perluUnduh ? "kamus: unduhan dimulai\n" : "kamus: sudah tersimpan, tanpa unduh\n",
    );

    await tungguSampai(
      sesi,
      "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
      300_000,
      "kamus siap",
    );
    process.stdout.write("kamus: siap\n");

    // Bukti bahwa pemeriksaan isolasi di atas punya gigi: halaman ini memang
    // memuat sumber berat yang di sana harus nol.
    const beratJepang = await hitungSumberBerat(sesi);
    process.stdout.write(`isolasi #/ja: ${beratJepang} sumber kamus/wasm/worker\n`);
    if (beratJepang === 0) {
      throw new Error("Halaman Jepang tidak memuat kamus/WASM seperti yang diharapkan.");
    }

    await evaluasi(
      sesi,
      `(() => {
        document.querySelector('#seksi-unggah .k-btn-utama').click();
        return true;
      })()`,
    );

    await tungguSampai(
      sesi,
      "document.body.innerText.includes('Yoru ga akeru made')",
      120_000,
      "hasil romaji",
    );

    const ringkas = await evaluasi(
      sesi,
      `(() => {
        const teks = document.body.innerText;
        return {
          yoru: teks.includes('Yoru ga akeru made'),
          toukyou: teks.includes('Toukyou e ikou'),
          hibi: teks.includes('hibi terasu tsuki'),
          latin: teks.includes('YES YES'),
          tombolUnduh: !!document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama:not(:disabled)'),
        };
      })()`,
    );

    process.stdout.write(`\nhasil: ${JSON.stringify(ringkas)}\n`);

    const gagal = Object.entries(ringkas).filter(([, nilai]) => !nilai);
    if (gagal.length > 0) {
      throw new Error(`Pemeriksaan gagal: ${gagal.map(([k]) => k).join(", ")}`);
    }

    // Nama berkas unduhan: cegat `HTMLAnchorElement.click` dan baca atribut
    // `download`, tanpa menulis apa pun ke disk.
    await evaluasi(
      sesi,
      `(() => {
        window.__unduhan = [];
        if (!window.__cegatUnduh) {
          const asli = HTMLAnchorElement.prototype.click;
          HTMLAnchorElement.prototype.click = function () {
            window.__unduhan.push(this.download);
            return asli.call(this);
          };
          window.__cegatUnduh = true;
        }
        document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama').click();
        return true;
      })()`,
    );

    await tungguSampai(sesi, "window.__unduhan.length > 0", 15_000, "nama berkas unduhan");
    const namaUnduh = await evaluasi(sesi, "window.__unduhan[0]");
    process.stdout.write(`unduh: ${namaUnduh}\n`);

    if (namaUnduh !== "Uji Asap - KasetLyric.lrc") {
      throw new Error(`Nama berkas tidak sesuai: ${namaUnduh}`);
    }

    // Metadata Jepang harus jadi romaji di nama berkas, bukan huruf aslinya.
    const CONTOH_JEPANG = ["[ti:東京]", "[ar:YOASOBI]", "[00:01.00]夜が明ける"].join("\n");

    await evaluasi(
      sesi,
      `(() => {
        const area = document.querySelector('#tempel-lrc');
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(area, ${JSON.stringify(CONTOH_JEPANG)});
        area.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      })()`,
    );

    await tungguSampai(
      sesi,
      "document.body.innerText.includes('夜が明ける')",
      10_000,
      "metadata Jepang",
    );

    // Dokumen baru belum punya romaji, jadi tombol unduh masih mati.
    await tungguSampai(
      sesi,
      "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
      30_000,
      "tombol romanisasi aktif lagi",
    );
    await evaluasi(sesi, "document.querySelector('#seksi-unggah .k-btn-utama').click(), true");
    await tungguSampai(
      sesi,
      "document.body.innerText.includes('Yoru ga akeru')",
      60_000,
      "romaji metadata Jepang",
    );

    await evaluasi(
      sesi,
      `(() => {
        window.__unduhan = [];
        document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama').click();
        return true;
      })()`,
    );

    await tungguSampai(sesi, "window.__unduhan.length > 0", 15_000, "nama berkas romaji");
    const namaRomaji = await evaluasi(sesi, "window.__unduhan[0]");
    process.stdout.write(`unduh (metadata Jepang): ${namaRomaji}\n`);

    if (namaRomaji !== "Toukyou - YOASOBI.lrc") {
      throw new Error(`Nama berkas romaji tidak sesuai: ${namaRomaji}`);
    }

    // Ganti bahasa ke Indonesia lewat segmen di header: label dan catatan harus
    // ikut berganti tanpa memuat ulang halaman atau kehilangan hasil.
    await evaluasi(
      sesi,
      `(() => {
        const butir = [...document.querySelectorAll('.segmen-bahasa .segmen-butir')];
        const indonesia = butir.find((b) => b.textContent.trim() === 'Indonesia');
        indonesia.click();
        return true;
      })()`,
    );

    await tungguSampai(
      sesi,
      "document.documentElement.lang === 'id' && document.querySelector('#seksi-unggah .k-btn-utama').textContent.trim() === 'Romanisasi'",
      10_000,
      "bahasa Indonesia",
    );
    const setelahGanti = await evaluasi(
      sesi,
      `(() => {
        const teks = document.body.innerText;
        return {
          lang: document.documentElement.lang,
          romajiTetap: teks.includes('Yoru ga akeru'),
          unduh: document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama').textContent.trim() === 'Unduh .lrc',
        };
      })()`,
    );
    process.stdout.write(`bahasa: ${JSON.stringify(setelahGanti)}\n`);

    if (!setelahGanti.romajiTetap || !setelahGanti.unduh) {
      throw new Error("Pergantian bahasa menghilangkan hasil atau label.");
    }

    process.stdout.write("\nLULUS: browser sungguhan menghasilkan romaji.\n");
  } finally {
    sesi?.tutup();
    proses.kill();
    await tidur(500);
    if (!PROFIL_TETAP) await rm(profil, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((galat) => {
  process.stderr.write(`\nGAGAL: ${galat.message}\n`);
  process.exitCode = 1;
});
