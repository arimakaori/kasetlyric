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
      deskripsi: "Cari lirik bersinkron dan unduh langsung.",
      lencana: "Unduh saja",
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
