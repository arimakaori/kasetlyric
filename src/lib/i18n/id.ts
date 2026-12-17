/**
 * Teks UI bahasa Indonesia — sumber kebenaran bentuk kamus.
 *
 * Semua teks yang dilihat pengguna wajib berasal dari sini (atau `en.ts` yang
 * bertipe sama). Jangan menulis string UI langsung di komponen.
 *
 * Penanda `{nama}` diisi lewat `isi()` di `index.ts`. Bentuk jamak memakai
 * `{one, other}` dan dipilih lewat `Intl.PluralRules`.
 */

export const id = {
  meta: {
    judul: "KasetLyric — Romanisasi lirik .lrc",
    deskripsi:
      "Ubah lirik Jepang berformat .lrc menjadi romaji berbasis UniDic. Semua diproses di browser, tanpa unggah ke server.",
    noscript: "KasetLyric membutuhkan JavaScript. Semua pemrosesan lirik berjalan di browser.",
    berandaJudul: "KasetLyric — Lirik .lrc untuk pemutar musikmu",
    berandaDeskripsi:
      "Cari lirik .lrc bersinkron atau unggah milikmu, lalu unduh dengan nama berkas yang rapi. Lagu Jepang bisa diromanisasi lebih dulu. Semua diproses di browser.",
  },

  merek: "KasetLyric",
  versi: "v0.1 // MIT",
  tagline: "Romanisasi lirik .lrc berbasis UniDic. Semua diproses di browser.",

  beranda: {
    judul: "Unduh lirik .lrc, siap dipakai di pemutar musikmu.",
    lead: "KasetLyric mencari lirik bersinkron (.lrc) untuk lagu pilihanmu dan menyimpannya dengan nama berkas yang rapi. Untuk lagu Jepang, liriknya bisa diubah ke romaji dulu. Semua diproses di browser: tanpa akun, tanpa server.",
    pilihBahasa: "Pilih bahasa lagu",
    caraKerja: "Cara kerjanya",
    privasi: "Lirik tidak dikirim ke server mana pun. Tidak ada akun, tidak ada analitik.",
    langkah: {
      pilih: {
        judul: "Pilih bahasa",
        teks: "Tiap bahasa punya halamannya sendiri.",
      },
      cari: {
        judul: "Cari atau unggah",
        teks: "Cari judul atau artis, atau unggah .lrc milikmu.",
      },
      unduh: {
        judul: "Unduh",
        teks: "Berkas tersimpan sebagai “Judul - Artis.lrc”.",
      },
    },
  },

  bahasa: {
    ja: {
      nama: "Jepang",
      aksara: "日本語",
      deskripsi: "Romanisasi ke romaji berbasis UniDic, lalu unduh.",
      lencana: "Romaji + unduh",
    },
    zh: {
      nama: "Mandarin",
      aksara: "中文",
      deskripsi: "Romanisasi ke Hanyu Pinyin, lalu unduh.",
      lencana: "Pinyin + unduh",
    },
    ko: {
      nama: "Korea",
      aksara: "한국어",
      deskripsi: "Romanisasi Revised Romanization, lalu unduh.",
      lencana: "RR + unduh",
    },
    en: {
      nama: "Inggris",
      aksara: "EN",
      deskripsi: "Cari lirik bersinkron dan unduh langsung.",
      lencana: "Unduh saja",
    },
  },

  halaman: {
    beranda: "Beranda",
    memuat: "Memuat halaman…",
    cariPetunjuk: "LRCLIB tidak menyaring bahasa; hasil bisa dari bahasa lain.",
    tanpaSinkron:
      "LRCLIB tidak punya lirik bersinkron untuk pencarian ini. Coba kata kunci lain, atau unggah .lrc milikmu.",
    tanpaWaktu:
      "Teks ini tidak punya timestamp, jadi bukan .lrc bersinkron. Lirik seperti ini tidak bergulir di pemutar musik, jadi unduhan dimatikan.",
    hanyaUnduh: "Halaman ini hanya mengunduh lirik asli. Tidak ada langkah romanisasi.",
    koreaBatas:
      "Bacaan kata majemuk khusus (신문로, 꽃잎) dan nama diri memakai daftar pengecualian. Periksa hasil sebelum diunduh.",
    mandarinBatas:
      "Pemisahan kata mengikuti entri CC-CEDICT, bukan seluruh aturan 正词法: 天亮了 menjadi tiānliàng le. 一/不 memakai nada asli, sandhi nada ketiga tidak pernah ditulis. Periksa hasil sebelum diunduh.",
  },

  kepala: {
    tema: "Tema",
    temaSistem: "Sistem",
    temaGelap: "Gelap",
    temaTerang: "Terang",
    bahasa: "Bahasa",
    grid: "Grid latar",
    gridNyala: "Nyala",
    gridMati: "Mati",
    kamus: "Kamus",
    kamusBelum: "—",
    kamusKonfirmasi: "Belum",
    kamusMengunduh: "Unduh",
    kamusMengekstrak: "Ekstrak",
    kamusMenyimpan: "Simpan",
    kamusMemuat: "Muat",
    kamusSiap: "Siap",
    kamusGagal: "Gagal",
  },

  seksi: {
    unggah: "Unggah",
    pratinjau: "Pratinjau",
    unduh: "Unduh",
    kamus: "Kamus",
    data: "Data pinyin",
    catatan: "Catatan",
    opsiGaya: "Opsi gaya",
  },

  unggah: {
    cariJudul: "Cari lagu",
    cariTempat: "Artis atau judul",
    cariAksi: "Cari",
    cariAria: "Cari lagu di LRCLIB",
    infoCari: "Pencarian memakai LRCLIB, tanpa akun.",
    unggahBerkas: "Unggah .lrc",
    pilihBerkas: "Pilih berkas .lrc",
    infoBerkas: "Pilih lebih dari satu untuk mengunduh hasil sebagai .zip.",
    tempelTeks: "Tempel teks LRC",
    tempelTempat: "Tempel isi .lrc di sini",
    romanisasi: "Romanisasi",
  },

  pratinjau: {
    kosongJudul: "Tidak ada baris",
    kosongTeks: "Unggah berkas .lrc, tempel teks, atau cari lagu untuk mulai.",
    kosongAksi: "Pilih sumber lirik",
    contoh: "Contoh",
    lencanaContoh: "Tata letak",
    edit: "Sunting romaji",
    editBaris: "Sunting romaji, baris {baris}",
    editRomaja: "Sunting romaja",
    editBarisRomaja: "Sunting romaja, baris {baris}",
    editPinyin: "Sunting pinyin",
    editBarisPinyin: "Sunting pinyin, baris {baris}",
    kosongWaktu: "Tanpa waktu",
  },

  unduh: {
    mode: "Mode keluaran",
    namaFile: "Nama file",
    namaFileBantuan: "Bisa diubah sebelum mengunduh. Kosongkan untuk memakai nama otomatis.",
    unduhLrc: "Unduh .lrc",
    unduhZip: "Unduh .zip",
    belumSiap: "Belum ada hasil untuk diunduh.",
  },

  mode: {
    romaji: {
      label: "Romaji saja",
      keterangan: "Timestamp dipertahankan, teks asli diganti romaji.",
    },
    duaBaris: {
      label: "Dua baris",
      keterangan: "Teks asli lalu romaji pada timestamp yang sama.",
    },
    romajiBertag: {
      label: "Romaji + tag",
      keterangan: "Romaji saja, ditambah tag metadata [re:KasetLyric].",
    },
  },

  modePinyin: {
    pinyin: {
      label: "Pinyin saja",
      keterangan: "Timestamp dipertahankan, teks asli diganti pinyin.",
    },
    duaBaris: {
      label: "Dua baris",
      keterangan: "Teks asli lalu pinyin pada timestamp yang sama.",
    },
    pinyinBertag: {
      label: "Pinyin + tag",
      keterangan: "Pinyin saja, ditambah tag metadata [re:KasetLyric].",
    },
  },

  modeKorea: {
    romaji: {
      label: "Romaja saja",
      keterangan: "Timestamp dipertahankan, teks asli diganti romaja.",
    },
    duaBaris: {
      label: "Dua baris",
      keterangan: "Teks asli lalu romaja pada timestamp yang sama.",
    },
    romajiBertag: {
      label: "Romaja + tag",
      keterangan: "Romaja saja, ditambah tag metadata [re:KasetLyric].",
    },
  },

  kamus: {
    judul: "Kamus UniDic",
    ukuran: "44 MB",
    konfirmasi:
      "Situs ini butuh kamus UniDic (44 MB) sekali saja. Setelah tersimpan di perangkat, situs bisa dipakai offline. Sebaiknya lewat Wi-Fi bila memakai data seluler.",
    unduh: "Unduh kamus",
    nanti: "Nanti",
    mengunduh: "Mengunduh",
    mengekstrak: "Mengekstrak",
    menyimpan: "Menyimpan",
    memuat: "Memuat kamus",
    siap: "Siap",
    tersimpan: "tersimpan di perangkat",
    gagal: "Kamus gagal dimuat. Periksa koneksi lalu coba lagi.",
    coba: "Coba lagi",
    perluKamus: "Kamus belum siap. Romanisasi menunggu kamus.",
    faseBelum: "Belum dimuat",
    faseKonfirmasi: "Butuh unduhan",
    faseGagal: "Gagal",
  },

  dataMandarin: {
    judul: "Data pinyin",
    judulDialog: "Unduh data pinyin",
    dialogIsi:
      "Romanisasi pinyin butuh data bacaan {mentah}. Situs ini mengirim versi terkompresi, sekitar {gzip}. Setelah tersimpan di perangkat ini, kunjungan berikutnya tidak mengunduh lagi.",
    dialogRinci: "mentah {mentah} · terkompresi {gzip} · disimpan di cache peramban",
    setuju: "Unduh dan romanisasi",
    batal: "Batal",
    faseBelum: "Belum diunduh",
    faseTersimpan: "Tersimpan",
    faseMengunduh: "Mengunduh",
    faseMenyiapkan: "Menyiapkan",
    faseSiap: "Siap",
    faseGagal: "Gagal",
    belumTeks: "Berkasnya hanya diambil setelah kamu menekan Romanisasi dan menyetujui ukurannya.",
    tersimpanTeks: "Berkas sudah ada di perangkat ini. Romanisasi tidak perlu mengunduh lagi.",
    mengunduh: "Mengunduh data pinyin",
    menyiapkanTeks: "Membangun indeks kata dan aksara di latar belakang. Tab tetap bisa dipakai.",
    siapTeks: "Siap · penyiapan {parse} ms parse + {muat} ms indeks.",
    siapTeksSingkat: "Siap dipakai.",
    gagalTeks: "Data pinyin gagal dimuat. Periksa koneksi, lalu tekan Romanisasi lagi.",
  },

  gaya: {
    sistem: "Sistem",
    sistemCatatan:
      "Hepburn modifikasi menulis ン sebagai n. Hepburn tradisional memakai m sebelum b, m, dan p.",
    hepburnModifikasi: "Hepburn modifikasi",
    hepburnTradisional: "Hepburn tradisional",
    vokalPanjang: "Vokal panjang",
    vokalPanjangCatatan:
      "Hanya berlaku pada ー dari bacaan kamus. Kata yang ditulis penuh dengan kana tetap apa adanya.",
    partikel: "Partikel",
    partikelCatatan: "Bentuk baca dipakai untuk lirik; bentuk tulis mengikuti huruf aslinya.",
    spasiKata: "Spasi per kata",
    kapitalAwal: "Kapital di awal baris",
    modifikasi: "modifikasi",
    tradisional: "tradisional",
  },

  gayaKorea: {
    lintasKata: "Aturan melintasi spasi",
    lintasKataCatatan:
      "Bawaan mati: tiap kata diucapkan sendiri. Saat hidup, 받침 bisa pindah ke kata berikutnya, dan spasi sumber tetap dipertahankan.",
    kapitalAwal: "Kapital di awal baris",
    contohLintasMati: "mati",
    contohLintasHidup: "hidup",
  },

  gayaMandarin: {
    nada: "Gaya nada",
    nadaTanda: "Tanda nada",
    nadaAngka: "Angka nada",
    nadaTanpa: "Tanpa nada",
    nadaCatatan:
      "Tanda nada diletakkan di vokal utama. Gaya angka memakai 1–5 dan gaya tanpa nada membuang angkanya; keduanya hanya mengubah tampilan.",
    sandhi: "Sandhi 一/不",
    sandhiStandar: "Nada asli",
    sandhiTulis: "Tulis sandhi",
    sandhiCatatan:
      "Bawaan mengikuti GB/T 16159-2012: 一 dan 不 ditulis dengan nada aslinya. Sandhi nada ketiga tidak pernah ditulis.",
    varianShei: "Bacaan 谁",
    shei: "shéi",
    shui: "shuí",
    sheiCatatan:
      "Dua-duanya sah: shéi bentuk lisan, shuí bentuk kamus. Ini satu-satunya bacaan per aksara yang dijadikan opsi.",
    kapitalAwal: "Kapital di awal baris",
    kapitalMati: "mati",
    kapitalHidup: "hidup",
  },

  status: {
    siap: "Siap",
    lewat: "Lewat",
    diedit: "Diedit",
    gagal: "Gagal",
    menunggu: "Menunggu",
  },

  hasil: {
    tanpaArtis: "tanpa artis",
    sinkron: "sinkron",
    polos: "polos",
    tanpaDurasi: "--:--",
  },

  galat: {
    umum: "Terjadi kesalahan. Coba lagi.",
    kamusGagal: "Kamus gagal dimuat. Periksa koneksi lalu coba lagi.",
    kamusTidakTersimpan: "Kamus tidak bisa disimpan di perangkat ini.",
    dataGagal: "Data pinyin gagal dimuat. Periksa koneksi lalu coba lagi.",
    dataTidakTersimpan:
      "Data pinyin tidak bisa disimpan di perangkat ini; kunjungan berikutnya akan mengunduh lagi.",
    lrclibWaktu: "LRCLIB tidak menjawab dalam 8 detik. Coba lagi.",
    lrclibJaringan: "Tidak bisa menghubungi LRCLIB. Periksa koneksi.",
    lrclibHttp: "LRCLIB menolak permintaan (HTTP {status}).",
    lrclibBalasan: "Balasan LRCLIB tidak bisa dibaca.",
  },

  catatan: {
    memproses: { one: "Mengolah {n} berkas…", other: "Mengolah {n} berkas…" },
    zipSelesai: {
      one: "{n} berkas diunduh sebagai .zip.",
      other: "{n} berkas diunduh sebagai .zip.",
    },
    tanpaBaris: "Tidak ada baris teks untuk diromanisasi.",
    cariKosong: "Tidak ada hasil. Coba kata kunci lain.",
    dimuat: "Dimuat: {judul} — {artis}",
    dimuatTanpaWaktu: "Dimuat tanpa timestamp: {judul} — {artis}",
    tungguKamus: "Romanisasi menunggu kamus diunduh.",
    gagalData: "Data pinyin gagal dimuat. Romanisasi tidak dijalankan.",
    tungguData: "Romanisasi menunggu data pinyin disetujui.",
  },

  catatanPanel: {
    server: "Lirik tidak dikirim ke server. Semua diproses di tab ini.",
    waktu: "Timestamp dan tag metadata LRC dipertahankan.",
    latin: "Baris Latin seperti “YES YES” dibiarkan apa adanya.",
  },

  kaki: {
    kiri: "KasetLyric · UniDic · tanpa server",
    kanan: "Proyek berafiliasi dengan Kaset. Gaya visual mengikuti aplikasinya.",
    atribusiCedict: "Data pinyin: CC-CEDICT (CC BY-SA 4.0)",
    atribusiUnihan: "Unihan (Unicode License V3)",
  },
} as const;

export type BentukId = typeof id;
