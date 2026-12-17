# Golden set

Berkas dipisah menurut fungsi, bukan menurut bahasa saja. Membedakannya penting
supaya angka akurasi tidak menipu diri sendiri.

## Jepang

| Berkas | Isi | Dipakai untuk |
| --- | --- | --- |
| `jepang.jsonl` | 87 baris | Menyetel aturan dan kamus pengecualian |
| `terpisah.jsonl` | 40 baris | Mengukur; **ambang CI memakai berkas ini** |
| `tahan.jsonl` | 25 baris | Ditulis setelah mesin selesai; angka bersih |

`ambang.json` dibuat otomatis pada pengukuran pertama set terpisah (hasil
terukur dikurangi 2 poin), lalu dibekukan. Jangan disunting tangan untuk
menurunkan ambang; kalau mesin membaik, naikkan angkanya secara sadar.

## Korea

| Berkas | Isi | Dipakai untuk |
| --- | --- | --- |
| `korea-pengembangan.jsonl` | 100 baris | Menyetel aturan dan `data/overrides-korea.json` |
| `korea-terpisah.jsonl` | 22 baris | Mengukur; **ambang CI memakai berkas ini** |
| `korea-tahan.jsonl` | 15 baris | Ditulis setelah mesin selesai; angka bersih |
| `korea-tahan-2.jsonl` | 32 baris | Set tahan dari sumber yang tidak dipakai menyetel; ambang 95/95 |
| `korea-tahan-3.jsonl` | 41 baris | 시조, 《님의 침묵》, 민요; belum dilihat saat aturan ㅎ diperbaiki; ambang 95/95 |
| `korea-tahan-4.jsonl` | 38 baris | Sintetis gaya lirik untuk `-해/-했어/-할래` + 체언 ㅎ, acuan per pasal; ditulis setelah Opsi A diputuskan; ambang 95/95 |
| `korea-modern.jsonl` | 52 baris (50 dihitung, 2 `ragu`) | Baris sintetis gaya lirik modern; ambang 95/95 |
| `korea-perlu-diperiksa.jsonl` | 9 baris | `ragu: true`; **tidak dihitung sama sekali** |

`korea-ambang.json` diisi tangan (95% baris, 95% kata untuk set terpisah, dan
95/95 juga untuk set tahan 2, tahan 3, tahan 4, serta gaya modern), bukan hasil
pembekuan otomatis: set terpisah Korea hanya 22 baris, jadi satu baris salah
sudah menggeser angka 4,5 poin. Ambang otomatis "terukur − 2" akan terlihat
ketat padahal hanya mewakili satu baris.

Set tahan 2 (`korea-tahan-2.jsonl`) berisi baris dari 강원도 아리랑,
정선 아리랑, 진도 아리랑, dan 애국가 — sumber yang tidak dipakai menyetel satu
aturan pun. Set tahan 3 mengambil 시조 (정철, 황진이, 김종서, 이순신, 윤선도,
김상헌), 《님의 침묵》 (한용운), dan 민요 (풍년가, 천안삼거리, 한오백년, 태평가,
창부타령). Keduanya dijaga ambang, tetapi angkanya **tidak** boleh dipakai
menurunkan atau menaikkan aturan: kalau mesin diubah karena kegagalan di sana,
berkas itu berhenti menjadi pengukuran bersih. Set tahan 3 kembali 41/41 setelah
kebijakan Opsi A: acuan `야속한` diperbarui ke `yasokan` karena bentuk 용언
(fakta itu dicatat di `docs/SUMBER-GOLDEN-KOREA.md` §3), jadi angka tahan 3
bukan pengukuran bersih untuk aturan baru ini. Pengukuran bersihnya ada di
`korea-tahan-4.jsonl` (38 baris, putaran pertama 35/38 karena tiga acuan saya
salah tulis, lalu 37/38, akhirnya 38/38; mesin tidak disetel).

`korea-modern.jsonl` sengaja terpisah: set sastra memakai ejaan lama yang sudah
diperbarui, jadi angkanya tidak mewakili lirik modern. Baris `ragu` di berkas
ini ikut masuk daftar periksa, tidak dihitung. Setelah Opsi A, tidak ada lagi
baris dihitung yang gagal di berkas mana pun; `꽃향기 가득해` (`gadeukae`) dan
empat baris ragu (`행복해`, `생각해`, `기억해`, `축하해`) kini dihitung, dan
`축하`/`행복했어` dipindah dari daftar periksa ke set modern.

Sumber setiap baris, status domain publiknya, dan riwayat pengukuran ada di
[`docs/SUMBER-GOLDEN-KOREA.md`](../../docs/SUMBER-GOLDEN-KOREA.md). Daftar yang
siap dibawa ke penutur asli ada di
[`docs/PERIKSA-PENUTUR-KOREA.md`](../../docs/PERIKSA-PENUTUR-KOREA.md).

Berkas `korea-perlu-diperiksa.jsonl` menampung bacaan yang belum terverifikasi
dari standar atau dua kamus independen — partikel `의`, nama diri, dan bacaan
yang sumbernya sendiri meragukan (`좇이는`, `따뜻한`, `끝나지`, `몇 명`,
`한국 사람`). Entri di sana wajib punya `ragu: true` dan ditegakkan oleh test;
memindahkannya ke set terpisah hanya boleh dilakukan setelah bacaannya
dipastikan.

## Mandarin

| Berkas | Isi | Status dan pemakaian |
| --- | --- | --- |
| `mandarin-pengembangan.jsonl` | 24 baris | Menyetel aturan; optimistis |
| `mandarin-terpisah.jsonl` | 20 baris | Ditulis dari aturan sebelum mesin ada; **ambang CI** (70% baris · 90% longgar · 97% suku) |
| `mandarin-tahan.jsonl` | 24 baris | **Sudah dipakai menyetel (bukan independen)**; ambang 88% longgar · 97% suku |
| `mandarin-tahan-2.jsonl` | 22 baris | **Sudah dipakai menyetel (bukan independen)**; ambang 88/97 |
| `mandarin-tahan-3.jsonl` | 42 baris | Bukan independen penuh (di-commit di `ade9bd0` sebelum perbaikan, tetapi aturan `e48a63f` sebagian dipicu kegagalannya); ambang 88/97 |
| `mandarin-tahan-4.jsonl` | 56 baris / 421 suku kata | **Independen**; di-commit di `3909ab4` sebelum diukur, tanpa ambang, tidak menyetel aturan. 24 klasik + 32 modern; 28 sederhana + 28 tradisional; field `kelompok` dan `aksara` |
| `mandarin-modern.jsonl` | 24 baris | **Sudah dipakai menyetel (bukan independen)**; ambang 88/97 |
| `mandarin-perlu-diperiksa.jsonl` | 8 baris | Bacaan belum terverifikasi; **tidak dihitung** |

Sebelum dan sesudah perbaikan aturan Tahap 2 (`e48a63f`), metrik baris /
longgar / suku:

| Set (baris, status) | Sebelum | Sesudah |
| --- | --- | --- |
| tahan (24, sudah menyetel) | 50,0% / 91,7% / 98,5% | 58,3% / 100,0% / 100,0% |
| tahan 2 (22, sudah menyetel) | 40,9% / 95,5% / 99,3% | 45,5% / 100,0% / 100,0% |
| modern (24, sudah menyetel) | 70,8% / 95,8% / 99,4% | 70,8% / 100,0% / 100,0% |
| tahan 3 (42, bukan independen penuh) | 26,2% / 66,7% / 94,4% (`ade9bd0`) | 40,5% / 90,5% / 98,8% |

Set tahan 4 (independen, 56 baris): **suku 98,6% (415/421) · longgar 92,9%
(52/56) · baris 58,9% (33/56)**; klasik 100,0% suku (144/144) · 100,0% longgar
· 33,3% baris; modern 97,8% suku (271/277) · 87,5% longgar · 78,1% baris. Enam
suku kata salah ada di baris modern (多少 `duōshao`, 都会 `dōu huì`), dicatat
dan tidak disetel. Angka 100% pada tahan, tahan 2, dan modern **bukan** angka
independen. Akurasi bacaan (suku kata) bukan akurasi ejaan spasi pinyin resmi
(正词法); metrik baris ikut menghukum pembagian kata.

Sumber tiap baris, tabel pemicu aturan, dan bukti bacaan ada di
[`docs/SUMBER-GOLDEN-MANDARIN.md`](../../docs/SUMBER-GOLDEN-MANDARIN.md); angka
lengkap di [`docs/AKURASI-MANDARIN.md`](../../docs/AKURASI-MANDARIN.md).

## Format

Satu objek JSON per baris:

```json
{"jp":"夜が明ける","romaji":"Yoru ga akeru","catatan":"dasar"}
{"ko":"사랑해","romaji":"saranghae"}
```

- `jp`/`ko` — kalimat sumber
- `romaji` — bacaan acuan
- `sumber` — asal baris (khusus set Korea yang memakai teks domain publik)
- `catatan` — alasan entri ini ada (opsional, untuk manusia)
- `ragu` — hanya di berkas `perlu-diperiksa`; menandai bacaan yang belum pasti

## Kenapa kalimat sintetis

Repo ini tidak memuat lirik berhak cipta. Sebagian besar baris Jepang ditulis
sendiri dari pola yang lazim muncul di lirik: partikel, bentuk terinfleksi, kata
serapan, onomatope, sokuon, vokal panjang, dan campuran Latin.

Pengecualian: sebagian baris Korea tahap ini memakai teks domain publik
(nyanyian rakyat 아리랑, puisi 김소월 dan 윤동주, 애국가) supaya yang diukur
bukan hanya kalimat buatan. Sumber, tahun, dan status lisensinya dicatat di
[`docs/SUMBER-GOLDEN-KOREA.md`](../../docs/SUMBER-GOLDEN-KOREA.md). Tidak ada
lirik lagu berhak cipta di repo ini, Jepang maupun Korea.

## Aturan penulisan acuan Jepang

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

## Aturan penulisan acuan Korea

1. **Bunyi, bukan ejaan huruf.** `신라` → `silla`, `같이` → `gachi`,
   `해돋이` → `haedoji`.
2. **경음화 tidak ditulis.** `압구정` → `apgujeong`; ㄲ yang memang tertulis
   tetap ditulis (`벚꽃` → `beotkkot`).
3. **Spasi sumber dipertahankan dan ikut dihitung.** Berbeda dari Jepang, spasi
   kata Korea bagian dari ejaan, jadi akurasi utama memakai spasi.
4. **Huruf kecil.** Semua acuan ditulis huruf kecil; `kapitalAwal` hanya opsi
   tampilan.
5. **Aturan lintas spasi mati.** Tiap kata diucapkan sendiri, sesuai bawaan.
6. **Bacaan khusus disebut alasannya.** Setiap entri yang bergantung pada
   `data/overrides-korea.json` diberi `catatan` yang menjelaskan morfologinya.

## Menambah entri

- Tambahkan ke `terpisah.jsonl`/`korea-terpisah.jsonl` **sebelum** melihat
  keluaran mesin. Kalau ditulis setelahnya, yang terukur bukan akurasi,
  melainkan kepatuhan mesin pada dirinya sendiri.
- Satu entri = satu fenomena. Jangan menumpuk lima kesulitan dalam satu baris;
  kalau gagal, tidak jelas mana yang salah.
- Bila bacaannya belum bisa dipastikan dari standar resmi atau dua kamus
  independen, taruh di `korea-perlu-diperiksa.jsonl` dengan `ragu: true`.
  Jangan menebak lalu memasukkannya ke ambang.
- Setelah menambah entri ke set terpisah, hapus `ambang.json` hanya bila
  ambang lama memang tidak lagi masuk akal, dan catat alasannya di laporan
  tahap.
