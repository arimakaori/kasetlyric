/**
 * English UI strings. Typed against the Indonesian dictionary, so a missing or
 * misspelled key is a compile error rather than a silent blank label.
 */

import type { KamusTeks } from "./index";

export const en: KamusTeks = {
  meta: {
    judul: "KasetLyric — .lrc lyric romanization",
    deskripsi:
      "Convert Japanese .lrc lyrics into UniDic-based romaji. Everything runs in the browser; nothing is uploaded.",
    noscript: "KasetLyric requires JavaScript. All lyric processing runs in the browser.",
    berandaJudul: "KasetLyric — .lrc lyrics for your music player",
    berandaDeskripsi:
      "Find synced .lrc lyrics or upload your own, then download them with a clean file name. Japanese songs can be romanized first. Everything runs in the browser.",
  },

  merek: "KasetLyric",
  versi: "v0.1 // MIT",
  tagline: "UniDic-based .lrc lyric romanization. Everything runs in the browser.",

  beranda: {
    judul: "Download .lrc lyrics, ready for your music player.",
    lead: "KasetLyric finds synced lyrics (.lrc) for the song you pick and saves them with a clean file name. For Japanese songs you can convert the lyrics to romaji first. Everything runs in your browser: no account, no server.",
    pilihBahasa: "Choose the song’s language",
    caraKerja: "How it works",
    privasi: "Lyrics are never sent to a server. No account, no analytics.",
    langkah: {
      pilih: {
        judul: "Pick a language",
        teks: "Each language has its own page.",
      },
      cari: {
        judul: "Search or upload",
        teks: "Search by title or artist, or upload your own .lrc.",
      },
      unduh: {
        judul: "Download",
        teks: "The file is saved as “Title - Artist.lrc”.",
      },
    },
  },

  bahasa: {
    ja: {
      nama: "Japanese",
      aksara: "日本語",
      deskripsi: "Romanize to romaji with UniDic, then download.",
      lencana: "Romaji + download",
    },
    zh: {
      nama: "Mandarin",
      aksara: "中文",
      deskripsi: "Romanize to Hanyu Pinyin, then download.",
      lencana: "Pinyin + download",
    },
    ko: {
      nama: "Korean",
      aksara: "한국어",
      deskripsi: "Romanize with Revised Romanization, then download.",
      lencana: "RR + download",
    },
    en: {
      nama: "English",
      aksara: "EN",
      deskripsi: "Find synced lyrics and download right away.",
      lencana: "Download only",
    },
  },

  halaman: {
    beranda: "Home",
    memuat: "Loading page…",
    cariPetunjuk: "LRCLIB does not filter by language; results may be in other languages.",
    tanpaSinkron:
      "LRCLIB has no synced lyrics for this search. Try another keyword, or upload your own .lrc.",
    tanpaWaktu:
      "This text has no timestamps, so it is not a synced .lrc. Such lyrics do not scroll in a music player, so downloads are disabled.",
    hanyaUnduh: "This page only downloads the original lyrics. There is no romanization step.",
    koreaBatas:
      "Readings for special compounds (신문로, 꽃잎) and personal names come from an exception list. Check the result before downloading.",
    mandarinBatas:
      "Word splitting follows CC-CEDICT entries, not the full 正词法 rules: 天亮了 becomes tiānliàng le. 一/不 keep their original tones, and third-tone sandhi is never written. Check the result before downloading.",
  },

  kepala: {
    tema: "Theme",
    temaSistem: "System",
    temaGelap: "Dark",
    temaTerang: "Light",
    bahasa: "Language",
    grid: "Background grid",
    gridNyala: "On",
    gridMati: "Off",
    kamus: "Dictionary",
    kamusBelum: "—",
    kamusKonfirmasi: "Missing",
    kamusMengunduh: "Fetch",
    kamusMengekstrak: "Extract",
    kamusMenyimpan: "Store",
    kamusMemuat: "Load",
    kamusSiap: "Ready",
    kamusGagal: "Failed",
  },

  seksi: {
    unggah: "Upload",
    pratinjau: "Preview",
    unduh: "Download",
    kamus: "Dictionary",
    data: "Pinyin data",
    catatan: "Notes",
    opsiGaya: "Style options",
  },

  unggah: {
    cariJudul: "Search song",
    cariTempat: "Artist or title",
    cariAksi: "Search",
    cariAria: "Search songs on LRCLIB",
    infoCari: "Search uses LRCLIB. No account needed.",
    unggahBerkas: "Upload .lrc",
    pilihBerkas: "Choose .lrc files",
    infoBerkas: "Pick more than one to download the result as a .zip.",
    tempelTeks: "Paste LRC text",
    tempelTempat: "Paste the contents of a .lrc file here",
    romanisasi: "Romanize",
  },

  pratinjau: {
    kosongJudul: "No lines yet",
    kosongTeks: "Upload a .lrc file, paste text, or search a song to begin.",
    kosongAksi: "Choose a lyrics source",
    contoh: "Example",
    lencanaContoh: "Layout",
    edit: "Edit romaji",
    editBaris: "Edit romaji, line {baris}",
    editRomaja: "Edit romaja",
    editBarisRomaja: "Edit romaja, line {baris}",
    editPinyin: "Edit pinyin",
    editBarisPinyin: "Edit pinyin, line {baris}",
    kosongWaktu: "No time",
  },

  unduh: {
    mode: "Output mode",
    namaFile: "File name",
    namaFileBantuan:
      "You can edit it before downloading. Leave it empty to use the automatic name.",
    unduhLrc: "Download .lrc",
    unduhZip: "Download .zip",
    belumSiap: "Nothing to download yet.",
  },

  mode: {
    romaji: {
      label: "Romaji only",
      keterangan: "Timestamps kept, original text replaced with romaji.",
    },
    duaBaris: {
      label: "Two lines",
      keterangan: "Original text, then romaji, on the same timestamp.",
    },
    romajiBertag: {
      label: "Romaji + tag",
      keterangan: "Romaji only, plus the [re:KasetLyric] metadata tag.",
    },
  },

  modePinyin: {
    pinyin: {
      label: "Pinyin only",
      keterangan: "Timestamps kept, original text replaced with pinyin.",
    },
    duaBaris: {
      label: "Two lines",
      keterangan: "Original text, then pinyin, on the same timestamp.",
    },
    pinyinBertag: {
      label: "Pinyin + tag",
      keterangan: "Pinyin only, plus the [re:KasetLyric] metadata tag.",
    },
  },

  modeKorea: {
    romaji: {
      label: "Romaja only",
      keterangan: "Timestamps kept, original text replaced with romaja.",
    },
    duaBaris: {
      label: "Two lines",
      keterangan: "Original text, then romaja, on the same timestamp.",
    },
    romajiBertag: {
      label: "Romaja + tag",
      keterangan: "Romaja only, plus the [re:KasetLyric] metadata tag.",
    },
  },

  kamus: {
    judul: "UniDic dictionary",
    ukuran: "44 MB",
    konfirmasi:
      "This site needs the UniDic dictionary (44 MB) once. After it is stored on your device the site works offline. Prefer Wi-Fi if you are on mobile data.",
    unduh: "Download dictionary",
    nanti: "Later",
    mengunduh: "Downloading",
    mengekstrak: "Extracting",
    menyimpan: "Saving",
    memuat: "Loading dictionary",
    siap: "Ready",
    tersimpan: "stored on this device",
    gagal: "The dictionary failed to load. Check your connection and try again.",
    coba: "Try again",
    perluKamus: "The dictionary is not ready. Romanization is waiting for it.",
    faseBelum: "Not loaded",
    faseKonfirmasi: "Needs download",
    faseGagal: "Failed",
  },

  dataMandarin: {
    judul: "Pinyin data",
    judulDialog: "Download pinyin data",
    dialogIsi:
      "Pinyin romanization needs the reading data ({mentah}). This site serves the compressed copy, about {gzip}. Once it is stored on this device, further visits do not download it again.",
    dialogRinci: "raw {mentah} · compressed {gzip} · stored in the browser cache",
    setuju: "Download and romanize",
    batal: "Cancel",
    faseBelum: "Not downloaded",
    faseTersimpan: "Stored",
    faseMengunduh: "Downloading",
    faseMenyiapkan: "Preparing",
    faseSiap: "Ready",
    faseGagal: "Failed",
    belumTeks: "It is only fetched after you press Romanize and accept the size.",
    tersimpanTeks: "The file is already on this device. Romanizing needs no new download.",
    mengunduh: "Downloading pinyin data",
    menyiapkanTeks:
      "Building the word and character index in the background. The tab stays usable.",
    siapTeks: "Ready · prepared in {parse} ms parse + {muat} ms index.",
    siapTeksSingkat: "Ready to use.",
    gagalTeks: "The pinyin data failed to load. Check your connection, then press Romanize again.",
  },

  gaya: {
    sistem: "System",
    sistemCatatan:
      "Modified Hepburn writes ン as n. Traditional Hepburn uses m before b, m, and p.",
    hepburnModifikasi: "Modified Hepburn",
    hepburnTradisional: "Traditional Hepburn",
    vokalPanjang: "Long vowels",
    vokalPanjangCatatan:
      "Applies only to ー from dictionary readings. Words written entirely in kana are left as they are.",
    partikel: "Particles",
    partikelCatatan: "Reading forms are used in lyrics; written forms follow the original letters.",
    spasiKata: "Space between words",
    kapitalAwal: "Capitalize line starts",
    modifikasi: "modified",
    tradisional: "traditional",
  },

  gayaKorea: {
    lintasKata: "Rules across spaces",
    lintasKataCatatan:
      "Off by default: each word is pronounced on its own. When on, a final consonant can move to the next word, and the source spacing is kept.",
    kapitalAwal: "Capitalize line starts",
    contohLintasMati: "off",
    contohLintasHidup: "on",
  },

  gayaMandarin: {
    nada: "Tone style",
    nadaTanda: "Tone marks",
    nadaAngka: "Tone numbers",
    nadaTanpa: "No tones",
    nadaCatatan:
      "Tone marks sit on the main vowel. Tone numbers use 1–5 and the toneless style drops them; both only change how the reading is written.",
    sandhi: "一/不 sandhi",
    sandhiStandar: "Original tones",
    sandhiTulis: "Write sandhi",
    sandhiCatatan:
      "The default follows GB/T 16159-2012: 一 and 不 keep their original tones. Third-tone sandhi is never written.",
    varianShei: "Reading of 谁",
    shei: "shéi",
    shui: "shuí",
    sheiCatatan:
      "Both are valid: shéi is the spoken form, shuí the dictionary form. It is the only per-character reading offered as an option.",
    kapitalAwal: "Capitalize line starts",
    kapitalMati: "off",
    kapitalHidup: "on",
  },

  status: {
    siap: "Ready",
    lewat: "Skipped",
    diedit: "Edited",
    gagal: "Failed",
    menunggu: "Pending",
  },

  hasil: {
    tanpaArtis: "no artist",
    sinkron: "synced",
    polos: "plain",
    tanpaDurasi: "--:--",
  },

  galat: {
    umum: "Something went wrong. Try again.",
    kamusGagal: "The dictionary failed to load. Check your connection and try again.",
    kamusTidakTersimpan: "The dictionary could not be stored on this device.",
    dataGagal: "The pinyin data failed to load. Check your connection and try again.",
    dataTidakTersimpan:
      "The pinyin data could not be stored on this device; the next visit will download it again.",
    lrclibWaktu: "LRCLIB did not answer within 8 seconds. Try again.",
    lrclibJaringan: "Could not reach LRCLIB. Check your connection.",
    lrclibHttp: "LRCLIB rejected the request (HTTP {status}).",
    lrclibBalasan: "The LRCLIB response could not be read.",
  },

  catatan: {
    memproses: { one: "Processing {n} file…", other: "Processing {n} files…" },
    zipSelesai: { one: "{n} file downloaded as .zip.", other: "{n} files downloaded as .zip." },
    tanpaBaris: "There is no text to romanize.",
    cariKosong: "No results. Try another keyword.",
    dimuat: "Loaded: {judul} — {artis}",
    dimuatTanpaWaktu: "Loaded without timestamps: {judul} — {artis}",
    tungguKamus: "Romanization is waiting for the dictionary download.",
    gagalData: "The pinyin data failed to load, so romanization did not run.",
    tungguData: "Romanization is waiting for you to accept the pinyin data.",
  },

  catatanPanel: {
    server: "Lyrics are never sent to a server. Everything runs in this tab.",
    waktu: "Timestamps and LRC metadata tags are preserved.",
    latin: "Latin lines such as “YES YES” are left untouched.",
  },

  kaki: {
    kiri: "KasetLyric · UniDic · no server",
    kanan: "Affiliated with Kaset. Visual style follows the app.",
    atribusiCedict: "Pinyin data: CC-CEDICT (CC BY-SA 4.0)",
    atribusiUnihan: "Unihan (Unicode License V3)",
  },
};
