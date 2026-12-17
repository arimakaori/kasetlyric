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
- **ㅎ setelah 받침 yang berbunyi [ㄷ]** sudah diaspiarsikan menjadi `ㅌ`:
  `못해` → motae, `꽃향기` → kkotyanggi, `숱하다` → sutada, `따뜻한` →
  ttatteutan (표준 발음법 제12항 붙임 2). **ㅎ setelah 받침 ㄱ/ㅂ-family** pada
  bentuk **용언** `-해/-했/-하` juga diaspiarsikan dan ditulis tanpa `h`
  (kebijakan Opsi A, `docs/KEBIJAKAN-KOREA-HA.md`): `가득해` → gadeukae,
  `시작해` → sijakae, `축하해` → chukahae, `대답해` → daedapae. **체언** tetap
  menulis `h` lewat daftar kecil `NOMINA_TETAP_H` di `src/lib/romaji/korea.ts`
  (`축하` → chukha, `북한` → bukhan, `역할` → yeokhal, `입학` → iphak); `묵호`
  → mukho dan `국화` → gukhwa tidak terpengaruh (vokal ㅗ/ㅘ), dan `집현전` →
  jiphyeonjeon lewat override. Batasnya jujur: nomina di luar daftar yang
  aksaranya mirip (`ㄱ/ㅂ` + `하/해/한/…`) akan ikut diaspiarsikan, dan
  pemisahan nomina vs konjugasi memakai awalan sisa (`하, 한, 할, 함, 합, 해,
  했, 드리, 드려, 드릴, 받`; `한테/한테서` dianggap partikel) — heuristik, bukan
  kamus.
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
| `인사를 못해` | mothae | motae | ㅎ setelah 받침 ㅅ diaspiarsikan menjadi ㅌ (제12항 붙임 2) |
| `갈잎의` | garipui | gallipui | ㄴ/ㄹ 첨가; ditambal lewat `data/overrides-korea.json` |
| `못잊어` | mosijeo | monnijeo | ㄴ 첨가 di batas morfem; ditambal lewat override |
| `가득해` | gadeukhae | gadeukae | ㄱ + ㅎ → ㅋ tanpa h; Opsi A plus daftar nomina `NOMINA_TETAP_H` |
| `좇이는` | jochineun | belum pasti | bacaan [조지] atau [조치]; dipindah ke daftar ragu |

Setelah Opsi A (`-해`) diterapkan: set tahan 3 = 41/41 baris (acuan `야속한`
diperbarui dari yasokhan ke yasokan; set itu sudah dilihat sebelum kebijakan),
set gaya modern = 50/50 baris (50 dihitung, 2 ragu), dan set tahan 4 baru (38
baris sintetis, ditulis setelah kebijakan diputuskan) = 38/38 baris. Angka
sebelum Opsi A: modern 43/44 = 97,7% baris · 98,9% kata (44 dihitung, 6 ragu);
tahan 3 40/41 = 97,6% baris · 99,5% kata. Karena 2 dari 52 baris modern masih
ragu dan tidak dihitung, angka set modern ditulis sebagai rentang:

| Skenario | Baris | Kata |
| --- | --- | --- |
| dihitung sekarang (2 ragu dilewati) | 50/50 = 100,0% | 102/102 = 100,0% |
| terburuk, semua ragu salah | 50/52 = 96,2% | 102/108 = 94,4% |
| terbaik, semua ragu benar | 52/52 = 100,0% | 108/108 = 100,0% |

Batas atas dan bawah itu asumsi, bukan pengukuran: seluruh isi baris ragu
dianggap salah (termasuk 13 katanya) atau seluruhnya benar. Set sastra memakai
ejaan lama yang sudah diperbarui, jadi angkanya **tidak** mewakili lirik modern;
set gaya modern diukur terpisah justru untuk menunjukkan jarak itu. Rincian
angka, ukuran tiap set, dan baris ragu ada di
[`AKURASI-KOREA.md`](AKURASI-KOREA.md), daftar untuk penutur di
[`PERIKSA-PENUTUR-KOREA.md`](PERIKSA-PENUTUR-KOREA.md).

Sumber tiap baris, status domain publik, dan riwayat pengukuran ada di
[`SUMBER-GOLDEN-KOREA.md`](SUMBER-GOLDEN-KOREA.md).

### 19. Mandarin: bacaan yang tidak bisa dipastikan tanpa arti

Pinyin dihasilkan mesin di `src/lib/romaji/mandarin.ts` dari data
`public/data-mandarin/pinyin.json` (Unihan `kMandarin` + CC-CEDICT). Mesin
memilih bacaan dari kamus, bukan menebak arti. Karena itu ada tiga jenis batas:

- **Polifon klasik.** 朝 `zhāo` "pagi", 重 `chóng` "lapis", dan 行 `háng`
  "barisan" hanya dikenali di konteks klasik. Mesin menulis `cháo`, `zhòng`,
  `xíng`; keempat suku kata itu sengaja dibiarkan salah dan tidak disetel,
  karena aturan umumnya akan merusak pemakaian modern yang jauh lebih sering.
  Daftar lengkap: `docs/SUMBER-GOLDEN-MANDARIN.md` §8.
- **Perbedaan daratan/Taiwan.** 迹 ditulis `jì` (standar daratan), sedangkan
  `kMandarin` Unihan memberi `jī` (Taiwan). 谁 punya dua bacaan sah; bawaan
  `shéi`, dan opsi `varianShei: "shui"` menulis `shuí`. Selain 谁, tidak ada opsi
  per aksara: jumlahnya besar dan itu bukan keputusan gaya.
- **Nada dan sandhi.** 一/不 ditulis dengan nada asli (`yīqǐ`, `bù duì`) sesuai
  GB/T 16159-2012 §6.5.2; bentuk sandhi hanya opsi tampilan. Sandhi nada ketiga
  tidak pernah ditulis. Nada netral mengikuti kamus (`míngbai`, `yuèliang`,
  `kūguo`).

**Batas kata bukan 正词法 penuh.** Pemisahan kata mengikuti batas entri
CC-CEDICT, bukan seluruh aturan 《汉语拼音正词法基本规则》. Akibatnya 天亮了
ditulis `tiānliàng le`, dan frasa 4 suku kata tidak selalu dipecah menurut
aturan. Ini **bukan** kesalahan bacaan, jadi dilaporkan terpisah: angka
**longgar** (spasi dibuang) dan **suku** (posisi suku kata) mengukur bacaan,
angka **baris** ikut menghukum perbedaan spasi. Jangan memakai angka baris
sebagai ukuran ketepatan baca.

**Akurasi.** Angka terukur ada di `docs/AKURASI-MANDARIN.md`. Satu-satunya set
**independen** adalah **tahan 4** (56 baris / 421 suku kata; 24 klasik, 32
modern; 28 sederhana, 28 tradisional), ditulis dan di-commit (`3909ab4`) sebelum
diukur dan tidak menyetel aturan: **suku 98,6% (415/421) · longgar 92,9%
(52/56) · baris 58,9% (33/56)**; klasik 100,0% suku (144/144) · 100,0% longgar ·
33,3% baris; modern 97,8% suku (271/277) · 87,5% longgar · 78,1% baris. Enam
suku kata salah ada di baris modern (多少 `duōshao`, 都会 `dōu huì`) dan hanya
dicatat, tidak disetel. Set tahan (24 baris), tahan 2 (22 baris), tahan 3 (42
baris), modern (24 baris), pengembangan (24 baris), dan sampel lirik dev (220
baris) **sudah dipakai menyetel (bukan independen)**; angka 100% pada tahan,
tahan 2, dan modern bukan angka independen. Perbandingan sebelum/sesudah
perbaikan aturan Tahap 2:

| Set (baris, status) | Metrik | Sebelum | Sesudah |
| --- | --- | --- | --- |
| tahan (24, sudah menyetel) | baris / longgar / suku | 50,0% / 91,7% / 98,5% | 58,3% / 100,0% / 100,0% |
| tahan 2 (22, sudah menyetel) | baris / longgar / suku | 40,9% / 95,5% / 99,3% | 45,5% / 100,0% / 100,0% |
| modern (24, sudah menyetel) | baris / longgar / suku | 70,8% / 95,8% / 99,4% | 70,8% / 100,0% / 100,0% |
| tahan 3 (42, bukan independen penuh) | baris / longgar / suku | 26,2% / 66,7% / 94,4% (`ade9bd0`) | 40,5% / 90,5% / 98,8% |

**Akurasi bacaan (suku kata) bukan akurasi ejaan spasi pinyin resmi**
(正词法); metrik baris ikut menghukum pembagian kata. Ambang CI 88% longgar ·
97% suku untuk tiap set tahan (terpisah: 70% baris · 90% longgar · 97% suku),
tidak diperketat sebelum setiap set tahan mencapai 60 baris; tahan 4 diukur
tanpa ambang.

**Data, bukan kode.** `pinyin.json` adalah basis data turunan CC-CEDICT
(CC BY-SA 4.0) dan Unihan (Unicode License V3). Kode KasetLyric tetap MIT;
lisensi data terpisah dan kewajiban share-alike berlaku untuk berkas data itu.
Rincian: `public/data-mandarin/README.md`, `public/data-mandarin/LICENSE`,
`NOTICE`.

**Regenerasi data bersifat manual.** `scripts/siapkan-data-mandarin.mjs`
**tidak** dipanggil `npm run build`, `predev`, atau `pages.yml`. Build produksi
tidak mengunduh Unihan maupun CC-CEDICT dan tidak gagal ketika sumbernya naik
versi. Data hanya dibangun ulang dengan sengaja, setelah golden set diperiksa;
kedua sumber di-pin dengan SHA-256, dan skrip berhenti bila hash tidak cocok.
Alasannya: bacaan bisa berubah hanya karena sumber berubah, dan angka akurasi
harus tetap bisa dibandingkan.

Biaya yang nyata: `pinyin.json` menambah 3,29 MB pada repo dan pada artefak
Pages (1,27 MB gzip, 0,94 MB brotli). Build tidak bertambah lambat karena tidak
ada langkah pembangkitan; yang bertambah hanya ukuran unggahan artefak.

Halaman `#/zh` memuat data itu **hanya setelah** pengguna menekan Romanisasi dan
menyetujui dialog yang menyebut ukuran unduhan; setelah itu berkas di-cache
peramban dan kunjungan berikutnya tidak menanyakan lagi. Rute lain (`#/`,
`#/en`, `#/ko`, `#/ja`) tidak boleh meminta berkas ini; `npm run uji:browser`
memeriksanya lewat lapisan jaringan CDP (permintaan berasal dari Worker, jadi
tidak muncul di `performance.getEntriesByType('resource')` halaman).

Unduhan, `JSON.parse`, pembangunan indeks, dan pencocokan semuanya berjalan di
Worker (`src/worker/mandarin.worker.ts`); UI tidak pernah menyentuh data 3,29 MB.
Hasil ukur `npm run uji:browser` (Chrome headless, dev server, mesin pengembang):
tanpa throttle `JSON.parse` 9 ms dan `muatDataMandarin` 169 ms; dengan
`Emulation.setCPUThrottlingRate` 4x `JSON.parse` 12,3 ms dan `muatDataMandarin`
293,4 ms. `performance.memory` di halaman saat itu 12,9 MB (batas heap 4075 MB);
itu heap UI, bukan heap Worker, dan memori Worker belum terukur. Angka 4x adalah
perkiraan kasar CPU lambat, bukan pengukuran ponsel sungguhan.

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
