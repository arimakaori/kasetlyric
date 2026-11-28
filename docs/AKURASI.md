# AKURASI — KasetLyric

> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.

## Cara membaca angka ini

Akurasi utama dihitung **tanpa spasi**. Spasi adalah opsi gaya pengguna
(`spasiKata`), bukan bagian dari kebenaran bacaan, jadi tidak dihitung salah.
Normalisasi: NFKC, huruf kecil, macron disamakan dengan vokal ganda, `ou`
disamakan dengan `oo`, tanda baca dibuang. Angka **ketat** (spasi dipertahankan)
ikut dilaporkan sebagai informasi, bukan ambang.

Tiga berkas dipakai, dan ketiganya bukan bukti yang setara:

- **Set pengembangan** (`tests/golden/jepang.jsonl`) dipakai untuk menyetel aturan
  dan kamus pengecualian. Angkanya optimistis secara bawaan.
- **Set terpisah** (`tests/golden/terpisah.jsonl`) ditulis dari pengetahuan bacaan
  tanpa melihat keluaran mesin. **Ambang CI memakai set ini.** Satu barisnya
  (`側にいて`) kemudian memicu aturan konteks 側; setelah itu baris tersebut
  tidak lagi sepenuhnya bebas dari penyetelan.
- **Set tahan** (`tests/golden/tahan.jsonl`) ditulis setelah semua aturan ada dan
  **tidak pernah dipakai menyetel apa pun**. Angkanya dilaporkan apa adanya,
  tidak mengunci CI, supaya tetap bisa dilihat sebagai pengukuran bersih.

## Ringkasan

| Metrik | Set terpisah (ambang) | Set tahan (bersih) | Set pengembangan |
| --- | --- | --- | --- |
| Akurasi baris | 100.0% | 96.0% | 100.0% |
| Akurasi kata | 100.0% | 99.1% | 100.0% |
| Akurasi baris ketat | 100.0% | 80.0% | 89.7% |

Ambang CI saat ini: **95%** baris · **97%** kata.

### Set terpisah

- Baris: 100.0% (40/40)
- Kata: 100.0% (109/109)
- Baris ketat (spasi dipertahankan): 100.0% (40/40)

### Set tahan

- Baris: 96.0% (24/25)
- Kata: 99.1% (113/114)
- Baris ketat (spasi dipertahankan): 80.0% (20/25)

### Set pengembangan

- Baris: 100.0% (87/87)
- Kata: 100.0% (245/245)
- Baris ketat (spasi dipertahankan): 89.7% (78/87)

## Baris set terpisah yang belum cocok

Tidak ada.

## Baris set tahan yang belum cocok

| Baris Jepang | Acuan | Hasil | Kata benar |
| --- | --- | --- | --- |
| 窓の外は雪景色 | Mado no soto wa yukigeshiki | Mado no soto wa yuki keshiki | 4/5 |

## Baris set pengembangan yang belum cocok

Tidak ada.
