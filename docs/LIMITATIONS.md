# Batasan yang diketahui

Daftar ini bukan permintaan maaf. Ini peta medan: apa yang mesin sudah tangani,
apa yang sengaja dibiarkan, dan apa yang butuh keputusan sebelum diperbaiki.

Angka acuan ada di [`AKURASI.md`](AKURASI.md).

## Romanisasi

### 1. Ambiguitas bacaan tidak bisa diselesaikan tanpa konteks

UniDic memilih bacaan paling umum, bukan bacaan yang benar di baris itu.

| Kasus | Keluaran mesin | Yang diharapkan | Kenapa |
| --- | --- | --- | --- |
| `側にいて` | Gawa ni ite | Soba ni ite | `側` punya banyak bacaan: soba, gawa, kawa |
| `明日` | Asu | Ashita | Diatasi lewat `data/overrides.json` |
| `本気` | Honki | Maji (artistik) | Diatasi lewat `data/overrides.json` |

Kamus pengecualian hanya bisa menambal pola yang **tidak ambigu secara
posisional**. `側` tidak ditambal karena `両側` (ryougawa), `内側` (uchigawa),
dan `外側` (sotogawa) akan ikut rusak bila polanya diganti buta.

**Arah perbaikan:** pencocokan pengecualian sadar-konteks (mis. hanya bila
diikuti `に` atau `の`), bukan penggantian substring.

### 2. Vokal panjang hanya dikenali dari `ー`

Bacaan UniDic berupa katakana, jadi vokal panjang muncul sebagai `ー` dan bisa
ditangani. Permukaan yang seluruhnya kana dipakai apa adanya (supaya `いて`
tidak menjadi `iru`), dan di situ vokal panjang tidak ditandai:

- `おはよう` → `Ohayou` pada semua gaya, termasuk macron (`Ohayō` diharapkan)
- `ありがとう` → `Arigatou` pada semua gaya

Membedakan `おもう` (omou, dua vokal) dari `おはよう` (ohayou, vokal panjang)
butuh info morfologis yang tidak tersedia saat kita memakai permukaan mentah.

**Dampak:** gaya `macron` dan `oo` tidak konsisten untuk kata yang ditulis
seluruhnya dengan kana. Gaya `ou` (bawaan) tidak terpengaruh.

### 3. Sokuon lintas token bergantung pada urutan token

`頑張っ` + `て` ditangani dengan meneruskan penanda sokuon ke token berikutnya.
Bila analyzer memecah di tempat lain (mis. `頑` + `張って`), hasilnya bisa
berbeda. Aturan ini bergantung pada perilaku UniDic 2.1.2, bukan jaminan.

### 4. Angka dibaca satu per satu

`123` → `Ichi ni san`, bukan `Hyaku nijuu san`. Untuk lirik ini biasanya benar
(angka dinyanyikan digit per digit), tapi bukan pembacaan numerik umum.

### 5. Kata serapan Inggris ditulis menurut pelafalan Jepang

`サレンダー` → `Sarenda`, `エンドロール` → `Endorooru`. Kalau penulis lirik
memaksudkan kata Inggris aslinya, itu harus masuk kamus pengecualian. Sudah
dicontohkan untuk `サレンダー` dan `エンドロール`.

### 6. Kanji tanpa bacaan diteruskan apa adanya

Token `isUnknown` atau tanpa `details[6]`/`details[9]` dikembalikan sebagai
kanji. Tidak ada tebakan. Ini disengaja: lebih baik terlihat belum selesai
daripada salah dengan yakin.

## Evaluasi

### 7. Set pengembangan bukan bukti akurasi

`tests/golden/jepang.jsonl` dipakai untuk menyetel aturan. Angkanya 100% karena
memang sudah disetel ke sana. Yang dilaporkan sebagai capaian adalah
`tests/golden/terpisah.jsonl`, yang ditulis tanpa melihat keluaran mesin.

Dengan 40 baris, satu baris salah = 2,5 poin. Resolusi statistiknya rendah.
Angka ini indikator, bukan sertifikat.

### 8. Akurasi kata memakai pencarian substring

Kata acuan dihitung benar bila muncul utuh di hasil yang spasinya dibuang.
Ukuran ini murah dan tidak menghukum perbedaan penempatan spasi, tapi bisa
memberi kredit pada hasil yang kebetulan mengandung potongan yang sama.

## Platform

### 9. Yang sudah diuji dan yang belum

Sudah diuji lewat `npm run uji:browser` (Chrome headless, CDP): tempel LRC →
unduh kamus 44 MB → ekstrak → simpan di OPFS → muat WASM → romanisasi, dan
kunjungan kedua membaca kamus dari OPFS tanpa unduh ulang.

Belum diuji: Firefox, Safari, perangkat mobile, mode privat (OPFS bisa tidak
tersedia), dan RAM kecil. Uji asap tidak menangkap masalah kinerja atau memori.

### 10. Perkiraan memori 300–500 MB per tab

Kamus terurai berukuran 190 MB; setelah dimuat ke WASM, kebutuhan memori
diperkirakan 300–500 MB. **Belum diukur.** Uji asap hanya membuktikan prosesnya
selesai, bukan bahwa angkanya kecil. Perangkat dengan RAM terbatas bisa gagal
memuat.

### 11. Kamus 44 MB harus diunduh sekali

Tidak ada kamus mini. Unduhan pertama berat dan butuh konfirmasi eksplisit.
Setelah tersimpan di OPFS, pemuatan berikutnya lokal.
