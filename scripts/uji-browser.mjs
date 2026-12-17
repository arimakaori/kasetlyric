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

/** Berkas data pinyin: hanya boleh diminta halaman Mandarin, setelah disetujui. */
const SUMBER_DATA_MANDARIN = "data-mandarin/pinyin\\.json";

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

/**
 * Contoh Mandarin: kata kamus, apostrof 隔音符号, dan baris Latin. Judul dan
 * artis sengaja pendek supaya nama unduhan tanpa nada mudah diperiksa.
 */
const CONTOH_LRC_ZH = [
  "[ti:夜空]",
  "[ar:星星]",
  "[00:01.00]夜空的星星在闪烁",
  "[00:04.00]西安的天空",
  "[00:07.00]YES YES, 我不会停下",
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
  const pendengar = new Map();
  let nomor = 0;

  const siap = new Promise((selesai, gagal) => {
    soket.addEventListener("open", () => selesai());
    soket.addEventListener("error", () => gagal(new Error("WebSocket CDP gagal.")));
  });

  soket.addEventListener("message", (peristiwa) => {
    const pesan = JSON.parse(peristiwa.data);

    if (pesan.id === undefined) {
      const daftar = pendengar.get(pesan.method);
      if (daftar) for (const fn of daftar) fn(pesan.params);
      return;
    }

    const tunggu = menunggu.get(pesan.id);
    if (!tunggu) return;
    menunggu.delete(pesan.id);
    if (pesan.error) tunggu.gagal(new Error(pesan.error.message));
    else tunggu.selesai(pesan.result);
  });

  const kirim = (method, params = {}, sessionId) =>
    new Promise((selesai, gagal) => {
      nomor += 1;
      menunggu.set(nomor, { selesai, gagal });
      const pesan = { id: nomor, method, params };
      if (sessionId) pesan.sessionId = sessionId;
      soket.send(JSON.stringify(pesan));
    });

  const dengar = (method, fn) => {
    const daftar = pendengar.get(method) ?? new Set();
    daftar.add(fn);
    pendengar.set(method, daftar);
  };

  return { siap, kirim, dengar, tutup: () => soket.close() };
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

/**
 * Buka tab baru pada hash tertentu dan pasang pemantau jaringan sebelum
 * navigasi. Permintaan pinyin.json dihitung di lapisan jaringan CDP, bukan
 * `performance.getEntriesByType('resource')`, karena unduhan dilakukan Worker
 * dan entri resource-nya tidak muncul di timeline halaman.
 *
 * `sebelumNavigasi` opsional untuk menyalakan emulasi (mis. batas CPU 4x).
 */
async function bukaTab(hash, sebelumNavigasi) {
  const target = await (
    await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })
  ).json();
  const sesi = hubungkan(target.webSocketDebuggerUrl);
  await sesi.siap;
  await sesi.kirim("Runtime.enable");
  await sesi.kirim("Page.enable");
  await sesi.kirim("Network.enable");

  const hitung = { pinyin: 0 };
  sesi.dengar("Network.requestWillBeSent", (peristiwa) => {
    const alamat = peristiwa.request?.url ?? "";
    if (alamat.includes("data-mandarin/pinyin.json")) hitung.pinyin += 1;
  });
  sesi.jaringan = hitung;

  // Permintaan dari Worker terjadi di target terpisah; pasang Network di setiap
  // sesi Worker yang otomatis ditempelkan supaya tetap terhitung. Sesi Worker
  // juga disimpan supaya heap-nya bisa diukur lewat Runtime.getHeapUsage.
  sesi.worker = [];
  sesi.dengar("Target.attachedToTarget", (peristiwa) => {
    if (peristiwa.targetInfo?.type !== "worker") return;
    sesi.worker.push({
      sessionId: peristiwa.sessionId,
      url: peristiwa.targetInfo.url ?? "",
    });
    void sesi.kirim("Network.enable", {}, peristiwa.sessionId).catch(() => {});
    void sesi.kirim("Runtime.enable", {}, peristiwa.sessionId).catch(() => {});
  });
  await sesi.kirim("Target.setAutoAttach", {
    autoAttach: true,
    waitForDebuggerOnStart: false,
    flatten: true,
  });

  if (sebelumNavigasi) await sebelumNavigasi(sesi);
  await sesi.kirim("Page.navigate", { url: URL_DASAR + hash });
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

/** Hitung permintaan berkas data pinyin. Rute selain `#/zh` harus nol. */
async function hitungPermintaanData(sesi) {
  return sesi.jaringan.pinyin;
}

/** Tempel teks LRC ke textarea seperti pengguna. */
function tempelLrc(teks) {
  return `(() => {
    const area = document.querySelector('#tempel-lrc');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(area, ${JSON.stringify(teks)});
    area.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`;
}

/** Cegat `HTMLAnchorElement.click` supaya nama unduhan bisa dibaca tanpa disk. */
const CEGAT_UNDUH = `(() => {
  window.__unduhan = [];
  if (!window.__cegatUnduh) {
    const asli = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      window.__unduhan.push(this.download);
      return asli.call(this);
    };
    window.__cegatUnduh = true;
  }
  return true;
})()`;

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
      ["#/zh", "#seksi-data"],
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
        const data = await hitungPermintaanData(tab);
        process.stdout.write(
          `isolasi ${hash}: ${berat} sumber kamus/wasm/worker · ${data} permintaan data pinyin\n`,
        );
        if (berat !== 0) {
          throw new Error(`${hash} memuat sumber yang seharusnya hanya ada di halaman Jepang.`);
        }
        // Data pinyin hanya boleh diminta setelah pengguna menyetujui dialog di
        // `#/zh`. Membuka halaman saja tidak boleh memicu unduhan.
        if (data !== 0) {
          throw new Error(`${hash} meminta data pinyin sebelum disetujui.`);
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
            const romaji = /romaji/i.test(teks) || document.body.innerHTML.includes('Sunting romaji');
            return {
              spasi: teks.includes('saranghae neoreul'),
              gabung: teks.includes('sinmunno'),
              latin: teks.includes('YES YES'),
              joa: teks.includes('joa'),
              tanpaRomaji: !romaji,
              labelRomaja: /romaja\\s+(saja|\\+\\s*tag)/i.test(teks),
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

    // Halaman Mandarin: data pinyin tidak boleh diambil sebelum tombol
    // Romanisasi ditekan dan dialog disetujui. Setelah itu satu permintaan,
    // tersimpan di Cache Storage, dan nama berkas memakai pinyin tanpa nada.
    {
      const tab = await bukaTab("#/zh");
      try {
        await tungguSampai(
          tab,
          "!!document.querySelector('#tempel-lrc')",
          20_000,
          "halaman Mandarin",
        );

        await evaluasi(tab, tempelLrc(CONTOH_LRC_ZH));
        await tungguSampai(
          tab,
          "document.body.innerText.includes('夜空的星星在闪烁')",
          10_000,
          "pratinjau Mandarin",
        );
        await tungguSampai(
          tab,
          "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
          10_000,
          "tombol romanisasi Mandarin",
        );

        const sebelumDialog = await hitungPermintaanData(tab);
        if (sebelumDialog !== 0) {
          throw new Error(`Data pinyin diminta sebelum tombol Romanisasi: ${sebelumDialog}`);
        }

        await evaluasi(tab, "document.querySelector('#seksi-unggah .k-btn-utama').click(), true");
        await tungguSampai(
          tab,
          "!!document.querySelector('.lapis-dialog .dialog')",
          10_000,
          "dialog konfirmasi data",
        );

        const dialog = await evaluasi(
          tab,
          `(() => {
            const kotak = document.querySelector('.lapis-dialog .dialog');
            const tombol = kotak.querySelectorAll('.dialog-aksi button');
            return {
              ukuran: /3[.,]3\\s*MB/.test(kotak.innerText),
              duaTombol: tombol.length === 2,
            };
          })()`,
        );
        process.stdout.write(`mandarin dialog: ${JSON.stringify(dialog)}\n`);
        if (!dialog.ukuran || !dialog.duaTombol) {
          throw new Error(`Dialog data tidak sesuai: ${JSON.stringify(dialog)}`);
        }

        await tidur(1_000);
        const sebelumSetuju = await hitungPermintaanData(tab);
        if (sebelumSetuju !== 0) {
          throw new Error(`Data pinyin diminta sebelum dialog disetujui: ${sebelumSetuju}`);
        }

        await evaluasi(tab, "document.querySelector('.dialog-aksi .k-btn-utama').click(), true");
        await tungguSampai(
          tab,
          "document.querySelector('.data-mandarin')?.dataset.fase === 'siap'",
          120_000,
          "data pinyin siap",
        );
        await tungguSampai(
          tab,
          "document.body.innerText.includes('yèkōng de xīngxing zài shǎnshuò')",
          30_000,
          "hasil pinyin",
        );

        const ringkasZh = await evaluasi(
          tab,
          `(() => {
            const teks = document.body.innerText;
            const bawah = teks.toLowerCase();
            return {
              baris1: teks.includes('yèkōng de xīngxing zài shǎnshuò'),
              apostrof: teks.includes("xī'ān de tiānkōng"),
              latin: teks.includes('YES YES, wǒ bùhuì tíngxià'),
              tanpaRomaji: !bawah.includes('romaji'),
              labelPinyin: /pinyin\\s+(saja|\\+\\s*tag)/i.test(teks),
            };
          })()`,
        );
        process.stdout.write(`mandarin: ${JSON.stringify(ringkasZh)}\n`);

        const gagalZh = Object.entries(ringkasZh).filter(([, nilai]) => !nilai);
        if (gagalZh.length > 0) {
          throw new Error(`Mandarin gagal: ${gagalZh.map(([k]) => k).join(", ")}`);
        }

        const permintaanZh = await hitungPermintaanData(tab);
        process.stdout.write(`mandarin: ${permintaanZh} permintaan data pinyin\n`);
        if (permintaanZh !== 1) {
          throw new Error(`Data pinyin diminta ${permintaanZh} kali, seharusnya satu.`);
        }

        await evaluasi(tab, CEGAT_UNDUH);
        await evaluasi(
          tab,
          "document.querySelector('#seksi-unduh .unduh-aksi .k-btn-utama').click(), true",
        );
        await tungguSampai(tab, "window.__unduhan.length > 0", 15_000, "nama berkas Mandarin");
        const namaZh = await evaluasi(tab, "window.__unduhan[0]");
        process.stdout.write(`unduh (Mandarin): ${namaZh}\n`);
        if (namaZh !== "yekong - xingxing.lrc") {
          throw new Error(`Nama berkas Mandarin tidak sesuai: ${namaZh}`);
        }
      } finally {
        tab.tutup();
      }
    }

    // Kunjungan kedua: data sudah di Cache Storage, jadi tombol Romanisasi
    // langsung jalan tanpa dialog dan tanpa permintaan jaringan.
    {
      const tab = await bukaTab("#/zh");
      try {
        await tungguSampai(
          tab,
          "document.querySelector('.data-mandarin')?.dataset.fase === 'tersimpan'",
          20_000,
          "status tersimpan",
        );
        await evaluasi(tab, tempelLrc(CONTOH_LRC_ZH));
        await tungguSampai(
          tab,
          "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
          10_000,
          "tombol romanisasi kunjungan kedua",
        );
        await evaluasi(tab, "document.querySelector('#seksi-unggah .k-btn-utama').click(), true");
        await tidur(800);
        const adaDialog = await evaluasi(tab, "!!document.querySelector('.lapis-dialog')");
        if (adaDialog) {
          throw new Error("Dialog muncul lagi padahal data sudah tersimpan.");
        }
        await tungguSampai(
          tab,
          "document.body.innerText.includes('yèkōng de xīngxing zài shǎnshuò')",
          30_000,
          "hasil pinyin kunjungan kedua",
        );
        const dataKedua = await hitungPermintaanData(tab);
        process.stdout.write(
          `mandarin kunjungan kedua: tanpa dialog · ${dataKedua} permintaan data\n`,
        );
        if (dataKedua !== 0) {
          throw new Error(`Kunjungan kedua meminta data pinyin ${dataKedua} kali.`);
        }
      } finally {
        tab.tutup();
      }
    }

    // Ukur parse dan pembangunan indeks di Worker dengan CPU diperlambat 4x.
    {
      const tab = await bukaTab("#/zh", (sesi) =>
        sesi.kirim("Emulation.setCPUThrottlingRate", { rate: 4 }),
      );
      try {
        await tungguSampai(
          tab,
          "!!document.querySelector('#tempel-lrc')",
          30_000,
          "halaman Mandarin 4x",
        );
        await tungguSampai(
          tab,
          "document.querySelector('.data-mandarin')?.dataset.fase === 'tersimpan'",
          20_000,
          "status tersimpan 4x",
        );
        await evaluasi(tab, tempelLrc(CONTOH_LRC_ZH));
        await tungguSampai(
          tab,
          "(() => { const b = document.querySelector('#seksi-unggah .k-btn-utama'); return !!b && !b.disabled; })()",
          15_000,
          "tombol romanisasi 4x",
        );
        await evaluasi(tab, "document.querySelector('#seksi-unggah .k-btn-utama').click(), true");
        await tungguSampai(
          tab,
          "document.querySelector('.data-mandarin')?.dataset.fase === 'siap'",
          60_000,
          "data siap 4x",
        );
        const ukur = await evaluasi(
          tab,
          `(() => {
            const kotak = document.querySelector('.data-mandarin');
            const memori = performance.memory;
            return {
              parseMs: Number(kotak.dataset.parseMs),
              muatMs: Number(kotak.dataset.muatMs),
              heapMB: memori ? Math.round((memori.usedJSHeapSize / 1e6) * 10) / 10 : null,
              batasMB: memori ? Math.round(memori.jsHeapSizeLimit / 1e6) : null,
              ukurSpesifik: typeof performance.measureUserAgentSpecificMemory === 'function',
            };
          })()`,
        );

        // Heap di dalam target Worker: baca lewat sesi CDP Worker yang tertempel.
        const worker = tab.worker.find((w) => w.url.includes("mandarin")) ?? tab.worker[0];
        let workerHeap = null;
        if (worker) {
          try {
            await tab.kirim("Runtime.enable", {}, worker.sessionId).catch(() => {});
            const heap = await tab.kirim("Runtime.getHeapUsage", {}, worker.sessionId);
            const dom = await tab
              .kirim("Memory.getDOMCounters", {}, worker.sessionId)
              .catch(() => null);
            workerHeap = {
              url: worker.url.split("/").pop(),
              usedMB: Math.round((heap.usedSize / 1e6) * 10) / 10,
              totalMB: Math.round((heap.totalSize / 1e6) * 10) / 10,
              embedderUsedMB: heap.embedderHeapUsedSize
                ? Math.round((heap.embedderHeapUsedSize / 1e6) * 10) / 10
                : null,
              backingStorageMB: heap.backingStorageSize
                ? Math.round((heap.backingStorageSize / 1e6) * 10) / 10
                : null,
              dom,
            };
          } catch (galat) {
            workerHeap = { galat: String(galat?.message ?? galat) };
          }
        }

        // Ukur ulang dengan permintaan romanisasi kedua supaya heap puncak setelah
        // data mobile + indeks siap tercatat, bukan hanya heap saat idle.
        process.stdout.write(
          `mandarin 4x CPU: ${JSON.stringify({ ...ukur, workerHeap, sesiWorker: tab.worker.length })}\n`,
        );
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
