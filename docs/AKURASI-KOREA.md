# AKURASI KOREA — KasetLyric

> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.

## Cara membaca angka ini

Romanisasi Korea memakai **Revised Romanization** (국어의 로마자 표기법, 2000)
berdasarkan bunyi. Berbeda dari Jepang, spasi kata Korea adalah bagian dari
ejaan, jadi angka utama **mempertahankan spasi**: NFKC, huruf kecil, hanya
huruf Latin yang dihitung. Angka longgar (spasi dibuang) ikut dilaporkan
sebagai pembanding, bukan ambang.

Setiap angka di bawah disertai ukuran setnya. Tidak ada klaim akurasi penuh
yang berlaku umum: set sastra disusun dari teks lama (ejaan diperbarui),
jadi angkanya **belum** mewakili lirik modern. Set `korea-modern.jsonl`
diukur terpisah justru untuk menunjukkan jarak itu.

Yang tidak ditebak mesin dan karena itu lewat `data/overrides-korea.json`:
ㄴ 첨가 (학여울, 꽃잎, 못잊어), kata majemuk ㄴ+ㄹ (신문로), ㄹㄹ pada 갈잎,
dan ㅎ awal morfem yang tetap ditulis h (집현전). Nama diri tidak punya
logika khusus. Kebijakan Opsi A untuk `-해/-했/-하` (aspirasi tanpa `h`
pada 용언, 체언 tetap `h` lewat daftar kecil di mesin) ada di
`docs/KEBIJAKAN-KOREA-HA.md`.

## Ringkasan set sastra

| Metrik | Terpisah (22) | Tahan (15) | Tahan 2 (32) | Tahan 3 (41) | Tahan 4 (38) | Pengembangan (100) |
| --- | --- | --- | --- | --- | --- | --- |
| Akurasi baris (spasi) | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Akurasi baris (longgar) | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Akurasi kata | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |

## Gaya modern (terpisah)

- Baris dihitung: 50 (baris ragu tidak dihitung)
- Akurasi baris (spasi): 100.0% (50/50)
- Akurasi baris (longgar): 100.0% (50/50)
- Akurasi kata: 100.0% (102/102)

Ambang CI: **95%** baris · **95%** kata pada set terpisah;
tahan 2 **95%**, tahan 3 **95%**,
tahan 4 **95%**,
gaya modern **95%** (per metrik yang sama).
Set tahan tidak dipakai menyetel aturan; kegagalannya dilaporkan apa adanya.

### Set terpisah — 22 baris dihitung

- Baris (spasi dipertahankan): 100.0% (22/22)
- Baris (spasi dibuang): 100.0% (22/22)
- Kata: 100.0% (45/45)

### Set tahan — 15 baris dihitung

- Baris (spasi dipertahankan): 100.0% (15/15)
- Baris (spasi dibuang): 100.0% (15/15)
- Kata: 100.0% (33/33)

### Set tahan 2 — 32 baris dihitung

- Baris (spasi dipertahankan): 100.0% (32/32)
- Baris (spasi dibuang): 100.0% (32/32)
- Kata: 100.0% (137/137)

### Set tahan 3 — 41 baris dihitung

- Baris (spasi dipertahankan): 100.0% (41/41)
- Baris (spasi dibuang): 100.0% (41/41)
- Kata: 100.0% (211/211)

### Set tahan 4 — 38 baris dihitung

- Baris (spasi dipertahankan): 100.0% (38/38)
- Baris (spasi dibuang): 100.0% (38/38)
- Kata: 100.0% (79/79)

### Set pengembangan — 100 baris dihitung

- Baris (spasi dipertahankan): 100.0% (100/100)
- Baris (spasi dibuang): 100.0% (100/100)
- Kata: 100.0% (270/270)

### Set gaya modern — 50 baris dihitung

- Baris (spasi dipertahankan): 100.0% (50/50)
- Baris (spasi dibuang): 100.0% (50/50)
- Kata: 100.0% (102/102)

## Baris set terpisah yang belum cocok

Tidak ada.

## Baris set tahan yang belum cocok

Tidak ada.

## Baris set tahan 2 yang belum cocok

Tidak ada.

## Baris set tahan 3 yang belum cocok

Tidak ada.

## Baris set tahan 4 yang belum cocok

Tidak ada.

## Baris set pengembangan yang belum cocok

Tidak ada.

## Baris gaya modern yang belum cocok

Tidak ada.

## Perlu diperiksa manusia (tidak dihitung)

| Baris Korea | Bacaan sementara | Sumber | Alasan |
| --- | --- | --- | --- |
| 따뜻한 | ttatteutan | — | [따뜨탄] per 표준 발음법 제12항 붙임 2; mesin sudah menulis ttatteutan. Acuan lama ttatteuthan keliru; baris tetap di daftar periksa sampai penutur mengonfirmasi. |
| 너의 | neoui | — | Partikel 의: RR menulis ui, pelafalan [에]. Perlu keputusan gaya. |
| 몇 명 | myeot myeong | — | Lintas kata mati menghasilkan myeot myeong; pelafalan [면명] butuh opsi lintas kata. |
| 김민준 | gimminjun | — | Nama diri: tidak ada logika nama; bacaan perlu override bila dipakai. |
| 이서연 | iseoyeon | — | Nama diri. |
| 박지훈 | bakjihun | — | Nama diri. |
| 끝나지 | kkeunnaji | — | Nasalisasi ㄲ + ㄴ: [끈나지], belum diuji terhadap contoh resmi. |
| 한국 사람 | hanguk saram | — | Lintas kata mati; pelafalan [한국싸람] tidak ditulis. |
| 떼를 지어 좇이는 바다는 어디 | ttereul jieo jojjineun badaneun eodi | — | 좇이는 [조지] atau [조치]: bacaan ㄷ/ㅈ sebelum 이 belum dipastikan untuk kata ini. Sumber: 바다 — 김소월 (1921). |
| 인터넷에서 봤어 | inteonesseo bwasseo | baris sintetis (kata serapan) | 인터넷에서 [인터네세서] atau [인터넷써서]? Dua bacaan terdengar. |
| 너 없인 못 살아 | neo eopsin mot sara | baris sintetis (gaya lirik modern) | 못 살아 lintas kata: [모싸라] atau [몯싸라]? Bacaan belum pasti. |
