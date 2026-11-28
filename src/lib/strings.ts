/** Teks UI. Dikumpulkan di satu tempat supaya konsisten dan mudah ditinjau. */

export const TEKS = {
  merek: "KasetLyric",
  versi: "v0.1",
  tagline: "Romanisasi lirik .lrc berbasis UniDic. Semua diproses di browser.",

  seksi: {
    unggah: "Unggah",
    pratinjau: "Pratinjau",
    unduh: "Unduh",
  },

  unggah: {
    cariJudul: "Cari lagu",
    cariTempat: "Artis atau judul",
    unggahBerkas: "Unggah .lrc",
    tempelTeks: "Tempel teks LRC",
    tempelTempat: "Tempel isi .lrc di sini",
    romanisasi: "Romanisasi",
    opsiGaya: "Opsi gaya",
  },

  pratinjau: {
    kosongJudul: "Tidak ada baris",
    kosongTeks: "Unggah berkas .lrc, tempel teks, atau cari lagu untuk mulai.",
    kosongAksi: "Pilih sumber lirik",
    contoh: "Contoh",
    edit: "Sunting romaji",
    simpan: "Simpan",
    batal: "Batal",
    simpanPengecualian: "Simpan sebagai pengecualian",
  },

  unduh: {
    mode: "Mode keluaran",
    unduhLrc: "Unduh .lrc",
    unduhZip: "Unduh .zip",
    belumSiap: "Belum ada hasil untuk diunduh.",
  },

  kamus: {
    judul: "Kamus UniDic",
    ukuran: "44 MB",
    konfirmasi:
      "Situs ini butuh kamus UniDic (44 MB) sekali saja. Setelah tersimpan di perangkat, situs bisa dipakai offline.",
    unduh: "Unduh kamus",
    nanti: "Nanti",
    mengunduh: "Mengunduh",
    mengekstrak: "Mengekstrak",
    menyimpan: "Menyimpan",
    memuat: "Memuat kamus",
    siap: "Siap",
    gagal: "Kamus gagal dimuat. Periksa koneksi lalu coba lagi.",
    coba: "Coba lagi",
    perluKamus: "Kamus belum siap. Romanisasi menunggu kamus.",
  },

  tema: {
    label: "Tema",
    terang: "Terang",
    gelap: "Gelap",
    sistem: "Sistem",
  },

  gaya: {
    sistem: "Sistem",
    sistemCatatan:
      "Hepburn modifikasi menulis ン sebagai n. Hepburn tradisional memakai m sebelum b, m, dan p.",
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

  status: {
    siap: "Siap",
    lewat: "Lewat",
    diedit: "Diedit",
    gagal: "Gagal",
    menunggu: "Menunggu",
  },
} as const;
