# AKURASI — KasetLyric

> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.

## Cara membaca angka ini

Akurasi utama dihitung **tanpa spasi**. Spasi adalah opsi gaya pengguna
(`spasiKata`), bukan bagian dari kebenaran bacaan, jadi tidak dihitung salah.
Normalisasi: NFKC, huruf kecil, macron disamakan dengan vokal ganda, `ou`
disamakan dengan `oo`, tanda baca dibuang. Angka **ketat** (spasi dipertahankan)
ikut dilaporkan sebagai informasi, bukan ambang.

Dua berkas dipakai, dan keduanya bukan bukti yang setara:

- **Set pengembangan** (`tests/golden/jepang.jsonl`) dipakai untuk menyetel aturan
  dan kamus pengecualian. Angkanya optimistis secara bawaan.
- **Set terpisah** (`tests/golden/terpisah.jsonl`) ditulis dari pengetahuan bacaan
  tanpa melihat keluaran mesin. **Ambang CI memakai set ini.**

## Ringkasan

| Metrik | Set terpisah (ambang) | Set pengembangan |
| --- | --- | --- |
| Akurasi baris | 97.5% | 100.0% |
| Akurasi kata | 99.1% | 100.0% |
| Akurasi baris ketat | 97.5% | 89.4% |

Ambang CI saat ini: **95%** baris · **97%** kata.

### Set terpisah

- Baris: 97.5% (39/40)
- Kata: 99.1% (108/109)
- Baris ketat (spasi dipertahankan): 97.5% (39/40)

### Set pengembangan

- Baris: 100.0% (85/85)
- Kata: 100.0% (234/234)
- Baris ketat (spasi dipertahankan): 89.4% (76/85)

## Baris set terpisah yang belum cocok

| Baris Jepang | Acuan | Hasil | Kata benar |
| --- | --- | --- | --- |
| 側にいて | Soba ni ite | Gawa ni ite | 2/3 |

## Baris set pengembangan yang belum cocok

Tidak ada.
