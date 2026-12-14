# Batasan yang diketahui

Daftar ini bukan permintaan maaf. Ini peta medan: apa yang mesin sudah tangani,
apa yang sengaja dibiarkan, dan apa yang butuh keputusan sebelum diperbaiki.

Angka acuan ada di [`AKURASI.md`](AKURASI.md).

## Romanisasi

### 1. Ambiguitas bacaan tidak bisa diselesaikan tanpa konteks

UniDic memilih bacaan paling umum, bukan bacaan yang benar di baris itu.

| Kasus | Keluaran mesin | Yang diharapkan | Kenapa |
| --- | --- | --- | --- |
| `明日` | Asu | Ashita | Diatasi lewat `data/overrides.json` |
| `本気` | Honki | Maji (artistik) | Diatasi lewat `data/overrides.json` |
| `反対側に` | Hantai gawa ni | Hantai gawa ni | Benar; `側` tetap がわ karena didahului nomina |
| `君の側に` | Kimi no soba ni | Kimi no soba ni | Benar; `側` sendiri sebelum `に`/`の` dibaca そば |

`側` kini punya aturan konteks: bila berdiri sendiri sebagai token lalu diikuti
`に` atau `の`, bacaannya そば; bila didahului nomina (反対側, 駅側) tetap がわ.
Bentuk yang menyatu sebagai satu token (両側, 内側, 外側, 右側) tidak tersentuh.

Kamus pengecualian hanya bisa menambal pola yang **tidak ambigu secara
posisional**. Untuk sisa ambiguitas seperti `明日` dan `本気`, penambalan tetap
lewat `data/overrides.json` karena tidak ada aturan posisional yang lebih baik.

### 2. Rendaku pada kata majemuk tidak diterapkan

UniDic memecah sebagian kata majemuk menjadi dua token, dan aturan penempelan
tidak mengubah konsonan awalnya. `雪景色` → `Yuki keshiki`, padahal dibaca
*Yukigeshiki*. Hal yang sama berlaku untuk majemuk lain yang mengalami rendaku
(例: `人々` aman karena satu token, tetapi `花火大会` tetap `Hanabi taikai`).

**Arah perbaikan:** kamus majemuk atau daftar pengecualian untuk pola yang
sering muncul di lirik. Belum dikerjakan karena menambah ukuran data.

### 3. Ejaan Hepburn vs ejaan populer

Mesin mengikuti Hepburn: `っち` → `tchi` (`ひとりぼっち` → `Hitoribotchi`).
Ejaan populer `bocchi` tidak dihasilkan. Ini konsisten dengan tabel kana, bukan
kesalahan baca.

### 4. Vokal panjang hanya dikenali dari `ー`

Bacaan UniDic berupa katakana, jadi vokal panjang muncul sebagai `ー` dan bisa
ditangani. Permukaan yang seluruhnya kana dipakai apa adanya (supaya `いて`
tidak menjadi `iru`), dan di situ vokal panjang tidak ditandai:

- `おはよう` → `Ohayou` pada semua gaya, termasuk macron (`Ohayō` diharapkan)
- `ありがとう` → `Arigatou` pada semua gaya

Membedakan `おもう` (omou, dua vokal) dari `おはよう` (ohayou, vokal panjang)
butuh info morfologis yang tidak tersedia saat kita memakai permukaan mentah.

**Dampak:** gaya `macron` dan `oo` tidak konsisten untuk kata yang ditulis
seluruhnya dengan kana. Gaya `ou` (bawaan) tidak terpengaruh.

### 5. Sokuon lintas token bergantung pada urutan token

`頑張っ` + `て` ditangani dengan meneruskan penanda sokuon ke token berikutnya.
Bila analyzer memecah di tempat lain (mis. `頑` + `張って`), hasilnya bisa
berbeda. Aturan ini bergantung pada perilaku UniDic 2.1.2, bukan jaminan.

### 6. Angka dibaca satu per satu

`123` → `Ichi ni san`, bukan `Hyaku nijuu san`. Untuk lirik ini biasanya benar
(angka dinyanyikan digit per digit), tapi bukan pembacaan numerik umum.

### 7. Kata serapan Inggris ditulis menurut pelafalan Jepang

`サレンダー` → `Sarenda`, `エンドロール` → `Endorooru`. Kalau penulis lirik
memaksudkan kata Inggris aslinya, itu harus masuk kamus pengecualian. Sudah
dicontohkan untuk `サレンダー` dan `エンドロール`.

### 8. Kanji tanpa bacaan diteruskan apa adanya

Token `isUnknown` atau tanpa `details[6]`/`details[9]` dikembalikan sebagai
kanji. Tidak ada tebakan. Ini disengaja: lebih baik terlihat belum selesai
daripada salah dengan yakin.

## Evaluasi

### 9. Set pengembangan bukan bukti akurasi

`tests/golden/jepang.jsonl` dipakai untuk menyetel aturan. Angkanya 100% karena
memang sudah disetel ke sana. Yang dilaporkan sebagai capaian adalah dua set
lain: `terpisah.jsonl` (ambang CI) dan `tahan.jsonl` (pengukuran bersih).

Dua catatan kejujuran:

- `terpisah.jsonl` sempat memicu perbaikan: baris `側にいて` salah, lalu aturan
  konteks `側` ditambahkan. Setelah itu baris tersebut tidak lagi independen.
- `tahan.jsonl` ditulis setelah semua aturan ada dan tidak pernah dipakai
  menyetel. Angkanya 96,0% baris · 99,1% kata (24/25) saat pertama diukur, dan
  baris yang tersisa adalah rendaku majemuk (`雪景色`).

Dengan 25–40 baris, satu baris salah = 2,5–4 poin. Resolusi statistiknya rendah.
Angka ini indikator, bukan sertifikat.

### 10. Akurasi kata memakai pencarian substring

Kata acuan dihitung benar bila muncul utuh di hasil yang spasinya dibuang.
Ukuran ini murah dan tidak menghukum perbedaan penempatan spasi, tapi bisa
memberi kredit pada hasil yang kebetulan mengandung potongan yang sama.

## Halaman bahasa

### 15. LRCLIB tidak menyaring bahasa

Halaman Mandarin, Korea, dan Inggris mengirim kata kunci ke LRCLIB apa adanya.
LRCLIB tidak punya parameter bahasa dan tidak memfilter hasilnya, jadi pencarian
lagu Mandarin bisa mengembalikan hasil berbahasa Jepang atau Inggris. Halaman
menampilkan catatan ini di bawah kolom cari; tidak ada penyaringan otomatis,
karena menebak bahasa dari aksara akan membuang hasil yang sah (lagu Mandarin
dengan judul Latin, lirik campur, dan seterusnya).

### 16. Halaman non-Jepang hanya menawarkan lirik bertimestamp

Tanpa timestamp, lirik tidak bergulir di pemutar musik, jadi halaman
Mandarin/Korea/Inggris menyaring hasil LRCLIB ke yang punya `lirikSinkron` dan
mematikan tombol unduh bila teks tempelan tidak punya satu pun timestamp.
Berkas yang diunduh adalah byte sumber apa adanya — tidak ada penulisan ulang
timestamp, tidak ada normalisasi urutan baris, tidak ada romanisasi.

Kalau yang dibutuhkan justru lirik polos tanpa waktu, halaman ini bukan alat
yang tepat: berkasnya akan ditolak sebagai "tidak bersinkron" alih-alih diunduh.

### 17. Hanya romanisasi Jepang

Mandarin (pinyin), Korea (romanisasi), dan Inggris tidak punya langkah
transformasi. Mesin UniDic hanya untuk Jepang, dan menambah romanisasi pinyin
atau RR Korea berarti kamus baru plus aturan baru — pekerjaan yang belum
direncanakan.

## Platform

### 11. Yang sudah diuji dan yang belum

Sudah diuji lewat `npm run uji:browser` (Chrome headless, CDP): tempel LRC →
unduh kamus 44 MB → ekstrak → simpan di OPFS → muat WASM → romanisasi, dan
kunjungan kedua membaca kamus dari OPFS tanpa unduh ulang. Uji yang sama juga
memastikan `#/` dan `#/en` tidak memuat satu pun permintaan ke kamus, WASM, atau
skrip Worker, sementara `#/ja` memuatnya.

Belum diuji: Firefox, Safari, perangkat mobile sungguhan, mode privat (OPFS bisa
tidak tersedia), dan RAM kecil. Uji asap tidak menangkap masalah kinerja atau
memori. Pemeriksaan tata letak (360–1920px) dilakukan lewat tangkapan layar
Chrome headless, bukan perangkat fisik; `safe-area-inset-bottom` pada panel unduh
yang menempel belum terlihat di emulasi tanpa notch.

### 12. Perkiraan memori 300–500 MB per tab

Kamus terurai berukuran 190 MB; setelah dimuat ke WASM, kebutuhan memori
diperkirakan 300–500 MB. **Belum diukur.** Uji asap hanya membuktikan prosesnya
selesai, bukan bahwa angkanya kecil. Perangkat dengan RAM terbatas bisa gagal
memuat.

### 13. Kamus 44 MB harus diunduh sekali

Tidak ada kamus mini. Unduhan pertama berat dan butuh konfirmasi eksplisit.
Setelah tersimpan di OPFS, pemuatan berikutnya lokal.

### 14. Nama unduhan tidak selalu terbaca benar

Nama berkas dibentuk dari hasil pencarian LRCLIB, lalu `[ti:]` dan `[ar:]`, lalu
nama berkas unggahan, lalu `KasetLyric`. Di halaman Jepang judul dan artis
diromankan dengan mesin yang sama. Konsekuensinya:

- Nama artis Latin tetap apa adanya, tapi nama Jepang bisa salah baca dengan cara
  yang sama seperti lirik (lihat butir 1). `東京` → `Toukyou` bergantung pada
  apakah kamus mengenalinya sebagai satu token.
- Bila romanisasi metadata gagal atau menghasilkan string kosong, teks asli yang
  sudah dibersihkan dipakai. Berkas tetap terunduh, hanya namanya bukan romaji.
- Karakter `\ / : * ? " < > |` diganti spasi (bukan dihapus, supaya kata tidak
  menempel), titik dan spasi di ujung dibuang, nama dinormalkan NFKC lebih dulu,
  dan nama perangkat Windows (`CON`, `NUL`, `COM1`…) diberi awalan garis bawah.
  Nama dipotong 80 huruf untuk judul, 60 untuk artis, 120 untuk nama gabungan.
- Tanpa metadata dan tanpa nama berkas, nama jatuh ke `KasetLyric.lrc` (atau nama
  berkas asli untuk unduhan batch).
- Nama tidak dipakai untuk menebak lagu; isi LRC tetap sumber kebenaran.
