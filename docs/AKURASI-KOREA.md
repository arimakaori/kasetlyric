# AKURASI KOREA — KasetLyric

> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.

## Cara membaca angka ini

Romanisasi Korea memakai **Revised Romanization** (국어의 로마자 표기법, 2000)
berdasarkan bunyi. Berbeda dari Jepang, spasi kata Korea adalah bagian dari
ejaan, jadi angka utama **mempertahankan spasi**: NFKC, huruf kecil, hanya
huruf Latin yang dihitung. Angka longgar (spasi dibuang) ikut dilaporkan
sebagai pembanding, bukan ambang.

Yang tidak ditebak mesin dan karena itu lewat `data/overrides-korea.json`:
ㄴ 첨가 (학여울, 꽃잎), kata majemuk ㄴ+ㄹ (신문로), dan ㅎ awal morfem yang
tetap ditulis h (집현전). Nama diri tidak punya logika khusus.

## Ringkasan

| Metrik | Set terpisah (ambang) | Set tahan | Set tahan 2 | Set pengembangan |
| --- | --- | --- | --- | --- |
| Akurasi baris (spasi) | 100.0% | 100.0% | 100.0% | 96.0% |
| Akurasi baris (longgar) | 100.0% | 100.0% | 100.0% | 96.0% |
| Akurasi kata | 100.0% | 100.0% | 100.0% | 98.5% |

Ambang CI saat ini: **95%** baris · **95%** kata.
Ambang hanya dihitung dari set terpisah. Set tahan dan set tahan 2 angkanya
dilaporkan apa adanya; kegagalannya tidak dipakai menyetel aturan.

### Set terpisah

- Baris (spasi dipertahankan): 100.0% (22/22)
- Baris (spasi dibuang): 100.0% (22/22)
- Kata: 100.0% (45/45)

### Set tahan

- Baris (spasi dipertahankan): 100.0% (15/15)
- Baris (spasi dibuang): 100.0% (15/15)
- Kata: 100.0% (33/33)

### Set tahan 2

- Baris (spasi dipertahankan): 100.0% (32/32)
- Baris (spasi dibuang): 100.0% (32/32)
- Kata: 100.0% (137/137)

### Set pengembangan

- Baris (spasi dipertahankan): 96.0% (97/101)
- Baris (spasi dibuang): 96.0% (97/101)
- Kata: 98.5% (271/275)

## Baris set terpisah yang belum cocok

Tidak ada.

## Baris set tahan yang belum cocok

Tidak ada.

## Baris set tahan 2 yang belum cocok

Tidak ada.

## Baris set pengembangan yang belum cocok

| Baris Korea | Acuan | Hasil | Kata benar |
| --- | --- | --- | --- |
| 떼를 지어 좇이는 바다는 어디 | ttereul jieo jojineun badaneun eodi | ttereul jieo jochineun badaneun eodi | 4/5 |
| 정든 임이 오시는데 인사를 못해 | jeongdeun imi osineunde insareul motae | jeongdeun imi osineunde insareul mothae | 4/5 |
| 뒷문 밖에는 갈잎의 노래 | dwinmun bakkeneun gallipui norae | dwinmun bakkeneun garipui norae | 3/4 |
| 못잊어 생각이 나겠지요 | monnijeo saenggagi nagetjiyo | mosijeo saenggagi nagetjiyo | 2/3 |

## Perlu diperiksa manusia (tidak dihitung)

| Baris Korea | Bacaan sementara | Alasan |
| --- | --- | --- |
| 기억해 | gieokhae | ㅎ setelah ㄱ: RR tidak memberi contoh verba ini. Bisa gieokhae atau gieokae. |
| 생각해 | saenggakhae | Sama seperti 기억해; penulisan ㅎ yang luluh belum dipastikan. |
| 따뜻한 | ttatteuthan | Diucapkan [따뜨탄]. RR kemungkinan ttatteuthan atau ttatteutan. |
| 축하 | chukha | Diucapkan [추카]; penulisan h belum dipastikan. |
| 너의 | neoui | Partikel 의: RR menulis ui, pelafalan [에]. Perlu keputusan gaya. |
| 몇 명 | myeot myeong | Lintas kata mati menghasilkan myeot myeong; pelafalan [면명] butuh opsi lintas kata. |
| 김민준 | gimminjun | Nama diri: tidak ada logika nama; bacaan perlu override bila dipakai. |
| 이서연 | iseoyeon | Nama diri. |
| 박지훈 | bakjihun | Nama diri. |
| 끝나지 | kkeunnaji | Nasalisasi ㄲ + ㄴ: [끈나지], belum diuji terhadap contoh resmi. |
| 한국 사람 | hanguk saram | Lintas kata mati; pelafalan [한국싸람] tidak ditulis. |
| 행복했어 | haengbokaesseo | ㅎ setelah ㄱ (행복+했): RR tidak memberi contoh; bisa haengbokhaesseo atau haengbokaesseo. |
