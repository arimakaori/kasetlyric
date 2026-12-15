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

### 16. Mandarin dan Inggris hanya mengunduh byte mentah

Halaman Mandarin dan Inggris menyaring hasil LRCLIB ke yang punya `lirikSinkron`
dan mematikan tombol unduh bila teks tempelan tidak punya satu pun timestamp.
Berkas yang diunduh adalah byte sumber apa adanya — tidak ada penulisan ulang
timestamp, tidak ada normalisasi urutan baris, tidak ada romanisasi.

Kalau yang dibutuhkan justru lirik polos tanpa waktu, halaman ini bukan alat
yang tepat: berkasnya akan ditolak sebagai "tidak bersinkron" alih-alih diunduh.

Halaman Jepang dan Korea **tidak** menyaring begitu. Keduanya menerima lirik
polos karena romanisasi tetap berguna untuk teks tanpa timestamp, dan keduanya
menulis berkas lewat `rakitLrc` sesuai mode keluaran.

### 18. Romanisasi Korea: yang tidak ditebak mesin

Mesin RR di `src/lib/romaji/korea.ts` bekerja pada bunyi, bukan morfologi.
Beberapa bacaan yang benar butuh pengetahuan tentang batas kata atau morfem,
dan mesin sengaja tidak menebaknya.

| Kasus | Keluaran mesin | Yang diharapkan | Kenapa |
| --- | --- | --- | --- |
| `신문로` | sinmullo | sinmunno | Kata majemuk 신문+로: ㄴ+ㄹ jadi ㄴㄴ. Mesin memilih 유음화. |
| `학여울` | hagyeoul | hangnyeoul | ㄴ 첨가 di batas morfem. |
| `꽃잎` | kkochip | kkonnip | ㄴ 첨가. |
| `집현전` | jipyeonjeon | jiphyeonjeon | ㅎ awal morfem kedua tetap ditulis. |
| `김민준` | gimminjun | (bebas) | Nama diri tidak punya logika khusus. |

Yang pertama sampai keempat ditambal lewat `data/overrides-korea.json`, bersama
sebelas pola lain (`의견란`, `생산량`, `색연필`, `솜이불`, `한여름`, `서울역`,
`알약`, `물약`, `담요`, `갈잎의`, `못잊어`). Pola itu hanya berlaku bila teksnya
muncul apa adanya; kata majemuk baru yang tidak ada di daftar akan jatuh ke
aturan umum dan bisa salah. Daftarnya sengaja dibiarkan terbuka untuk ditambah.

Batas lain yang jujur:

- **경음화 tidak ditulis**, sesuai standar: `압구정` → apgujeong, bukan
  apkkujeong. Karena itu `벚꽃` → beotkkot berasal dari ejaan ㄲ, bukan dari
  tensifikasi.
- **ㅎ setelah 받침 yang berbunyi [ㄷ]** sudah diluluhkan: `못해` → motae,
  `꽃향기` → kkotyanggi, `숱하다` → sutada, `따뜻한` → ttatteutan
  (표준 발음법 제12항 붙임 2). `ㅎ` setelah `ㄱ`/`ㅂ` **tetap ditulis**, karena
  bentuk yang sama muncul pada 체언 dan mesin tidak punya kamus untuk
  membedakannya: `묵호` → mukho, `집현전` → jiphyeonjeon, `국화` → gukhwa. Akibat
  yang tidak bisa dihindari: `가득해` ditulis `gadeukhae` padahal pelafalannya
  [가드캐]. Kelas itu (`기억해`, `생각해`, `축하`, `행복해`) masuk
  `tests/golden/korea-perlu-diperiksa.jsonl` sebagai ragu, bukan ditambal per
  kata.
- **ㅎ setelah ㅁ/ㅇ** juga tetap ditulis: `밤하늘` → bamhaneul, `강하다` →
  ganghada. Pelafalan nyata bisa melemahkan ㅎ, dan RR tidak memberi contoh
  resmi untuk kata seperti ini.
- **Partikel 의** ditulis `ui` sesuai ejaan, walau diucapkan [에].
- **Aturan lintas spasi mati secara bawaan.** `한국 어` → hanguk eo; dengan opsi
  dinyalakan menjadi hangu geo. Spasi sumber tidak pernah digeser.
- **Nama diri** diperlakukan sebagai teks biasa. Tidak ada pemisahan nama
  keluarga/nama depan, karena tidak ada cara mengetahuinya dari aksara.

Angka akurasi dan daftar baris ragu ada di [`AKURASI-KOREA.md`](AKURASI-KOREA.md).

### Yang ditemukan set uji baru (Desember 2026)

Set tahan 2, set tahan 3, dan set gaya modern menambah kegagalan yang tidak
muncul di kalimat sintetis. Sebagian sudah beres lewat aturan ㅎ dan dua
override; sisanya dibiarkan, tidak ditambal, dan tidak dipakai menyetel aturan.

| Baris | Dulu | Sekarang | Sebab |
| --- | --- | --- | --- |
| `인사를 못해` | mothae | motae | ㅎ setelah 받침 ㅅ diluluhkan (제12항 붙임 2) |
| `갈잎의` | garipui | gallipui | ㄴ/ㄹ 첨가; ditambal lewat `data/overrides-korea.json` |
| `못잊어` | mosijeo | monnijeo | ㄴ 첨가 di batas morfem; ditambal lewat override |
| `가득해` | gadeukhae | gadeukhae (tetap) | ㄱ + ㅎ: butuh kamus untuk membedakan 체언 dari 어미 |
| `좇이는` | jochineun | belum pasti | bacaan [조지] atau [조치]; dipindah ke daftar ragu |

Set tahan 3 diukur 41/41 baris dan set gaya modern 43/44 baris (92/93 kata).
Kegagalan tunggal di set modern adalah `가득해` di atas. Karena 6 dari 50 baris
modern masih ragu dan tidak dihitung, angka set modern ditulis sebagai rentang,
bukan satu angka:

| Skenario | Baris | Kata |
| --- | --- | --- |
| dihitung sekarang (6 ragu dilewati) | 43/44 = 97,7% | 92/93 = 98,9% |
| terburuk, semua ragu salah | 43/50 = 86,0% | 92/106 = 86,8% |
| terbaik, semua ragu benar | 49/50 = 98,0% | 105/106 = 99,1% |

Batas atas dan bawah itu asumsi, bukan pengukuran: seluruh isi baris ragu
dianggap salah (termasuk 13 katanya) atau seluruhnya benar. Set sastra memakai
ejaan lama yang sudah diperbarui, jadi angkanya **tidak** mewakili lirik modern;
set gaya modern diukur terpisah justru untuk menunjukkan jarak itu. Rincian
angka, ukuran tiap set, dan baris ragu ada di
[`AKURASI-KOREA.md`](AKURASI-KOREA.md), daftar untuk penutur di
[`PERIKSA-PENUTUR-KOREA.md`](PERIKSA-PENUTUR-KOREA.md).

Sumber tiap baris, status domain publik, dan riwayat pengukuran ada di
[`SUMBER-GOLDEN-KOREA.md`](SUMBER-GOLDEN-KOREA.md).

### 19. Mandarin belum punya romanisasi

Halaman Mandarin masih unduh-saja. Pinyin (Hanyu Pinyin, nada sebagai tanda
diakritik, 一/不 memakai nada asli sesuai GB/T 16159-2012) belum dikerjakan;
rencananya memakai Unihan `kMandarin` + CC-CEDICT yang diunduh saat build,
dengan atribusi CC BY-SA. Sampai itu ada, halaman Mandarin berperilaku sama
dengan halaman Inggris.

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
