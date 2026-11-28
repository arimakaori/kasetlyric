# Golden set

Dua berkas, dua fungsi berbeda. Membedakannya penting supaya angka akurasi tidak
menipu diri sendiri.

| Berkas | Isi | Dipakai untuk |
| --- | --- | --- |
| `jepang.jsonl` | 85 baris | Menyetel aturan dan kamus pengecualian |
| `terpisah.jsonl` | 40 baris | Mengukur; **ambang CI memakai berkas ini** |

`ambang.json` dibuat otomatis pada pengukuran pertama set terpisah (hasil
terukur dikurangi 2 poin), lalu dibekukan. Jangan disunting tangan untuk
menurunkan ambang; kalau mesin membaik, naikkan angkanya secara sadar.

## Format

Satu objek JSON per baris:

```json
{"jp":"夜が明ける","romaji":"Yoru ga akeru","catatan":"dasar"}
```

- `jp` — kalimat Jepang
- `romaji` — bacaan acuan
- `catatan` — alasan entri ini ada (opsional, untuk manusia)

## Kenapa kalimat sintetis

Repo ini tidak memuat lirik berhak cipta. Semua baris ditulis sendiri dari
pola yang lazim muncul di lirik Jepang: partikel, bentuk terinfleksi, kata
serapan, onomatope, sokuon, vokal panjang, dan campuran Latin. Tidak ada
kutipan lagu sungguhan.

## Aturan penulisan acuan

1. **Bacaan, bukan ejaan.** Yang diuji adalah cara baca, bukan cara tulis.
   `今日は` → `Kyou wa`.
2. **Partikel mengikuti pelafalan bawaan.** `は` → `wa`, `へ` → `e`, `を` → `o`.
3. **Vokal panjang gaya `ou`.** `コーヒー` → `Kouhii`, `東京` → `Toukyou`.
   Normalisasi evaluasi menyamakan ini dengan `oo` dan macron, jadi pilihan
   gaya tidak memengaruhi angka.
4. **Bentuk terinfleksi ditulis apa adanya.** `いて` → `ite` (bukan `iru`),
   `頑張って` → `Ganbatte`.
5. **Kata majemuk ditulis menyatu bila lazim menyatu.** `帰り道` → `Kaerimichi`,
   `一緒に` → `Issho ni`.
6. **Spasi tidak menentukan lulus/gagal.** Akurasi utama dihitung tanpa spasi,
   karena spasi adalah opsi gaya. Akurasi ketat tetap dilaporkan.

## Menambah entri

- Tambahkan ke `terpisah.jsonl` **sebelum** melihat keluaran mesin. Kalau
  ditulis setelahnya, yang terukur bukan akurasi, melainkan kepatuhan mesin
  pada dirinya sendiri.
- Satu entri = satu fenomena. Jangan menumpuk lima kesulitan dalam satu baris;
  kalau gagal, tidak jelas mana yang salah.
- Setelah menambah entri ke set terpisah, hapus `ambang.json` hanya bila
  ambang lama memang tidak lagi masuk akal, dan catat alasannya di laporan
  tahap.
