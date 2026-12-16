# Sumber Golden Set Korea

Catatan ini menjawab satu pertanyaan: **dari mana setiap baris uji Korea berasal,
dan apakah sumbernya benar-benar domain publik.** Tanpa ini, angka akurasi tidak
bisa diperiksa orang lain.

Berkas uji: `tests/golden/korea-*.jsonl`. Angka: `docs/AKURASI-KOREA.md`
(dibuat `npm run evaluasi`).

## 1. Sumber yang dipakai

Semua teks diambil dari Wikisource Korea (ko.wikisource.org) lewat API
`action=parse`, bukan dari situs lirik. Tidak ada lirik berhak cipta di repo ini.

| Sumber | Penulis / tahun | Halaman Wikisource | Status domain publik | Baris | Set |
| --- | --- | --- | --- | --- | --- |
| 경기도 아리랑 | 민요, anonim (tradisional) | `아리랑` §경기도 아리랑 | Tradisional. Halaman itu memakai templat `{{저작권 정보 없음}}` (tanpa lisensi eksplisit), jadi statusnya dicatat apa adanya, bukan diklaim PD oleh saya | 8 | pengembangan |
| 밀양 아리랑 | 민요, anonim (tradisional) | `아리랑` §밀양 아리랑 | Sama seperti di atas | 7 | pengembangan |
| 강원도 아리랑 | 민요, anonim (tradisional) | `아리랑` §강원도 아리랑 | Sama seperti di atas | 8 | tahan 2 |
| 정선 아리랑 | 민요, anonim (tradisional) | `아리랑` §정선 아리랑 | Sama seperti di atas | 8 | tahan 2 |
| 진도 아리랑 | 민요, anonim (tradisional) | `아리랑` §진도 아리랑 | Sama seperti di atas | 8 | tahan 2 |
| 진달래꽃 | 김소월 (1925, kumpulan `진달래꽃`) | `진달래꽃 (시집)/진달래꽃` | `{{PD-old-70}}` — penyair wafat 1934 | 8 | pengembangan |
| 산유화 | 김소월 (1925) | `진달래꽃 (시집)/산유화` | `{{PD-old-70}}` | 7 | pengembangan |
| 먼 후일 | 김소월 (1925) | `진달래꽃 (시집)/먼 후일` | `{{PD-old-70}}` | 8 | pengembangan |
| 바다 | 김소월 (1921, 동아일보) | `진달래꽃 (시집)/바다` | `{{PD-old-70}}` | 9 | pengembangan |
| 엄마야 누나야 | 김소월 (1922, 개벽 19호) | `진달래꽃 (시집)/엄마야 누나야` | `{{PD-old-70}}` | 3 | pengembangan |
| 못 잊어 | 김소월 (1925) | `진달래꽃 (시집)/못 잊어` | `{{PD-old-70}}` | 3 | pengembangan |
| 서시 | 윤동주 (1941, terbit 1955) | `하늘과 바람과 별과 시 (1955년)/서시` | `{{PD-old-70}}` — penyair wafat 1945 | 9 | pengembangan |
| 애국가 | 윤치호 (1907; versi 1941) | `애국가 (대한민국)` | `{{PD-old-50}}` — penulis wafat 1945 | 8 | tahan 2 |
| 시조 7 수 | 정철 (1536–1593), 황진이 (16세기), 김종서 (1383–1453), 이순신 (1545–1598), 윤선도 (1587–1671), 김상헌 (1570–1652) | — (tidak diambil dari Wikisource) | PD karena penulis wafat lebih dari 70 tahun lalu; teks ditulis ulang dalam ejaan modern | 21 | tahan 3 |
| 님의 침묵 | 한용운 (1926, 회동서관) | `님의 침묵` (halaman indeks) | `{{PD-old-70}}` — wafat 1944. Halaman Wikisource memakai ejaan asli 1926, jadi yang dipakai di sini adalah ejaan yang diperbarui | 6 | tahan 3 |
| 풍년가 · 천안삼거리 · 한오백년 · 태평가 · 창부타령 | 민요, anonim (tradisional) | — (tidak diambil dari Wikisource) | Nyanyian rakyat tanpa penulis; tidak ada halaman yang saya klaim berlabel PD | 14 | tahan 3 |

Jumlah: 100 baris di `korea-pengembangan.jsonl`, 32 di `korea-tahan-2.jsonl`,
41 di `korea-tahan-3.jsonl`, 38 di `korea-tahan-4.jsonl` (sintetis, ditulis
tangan setelah Opsi A diputuskan), 50 baris dihitung + 2 ragu di
`korea-modern.jsonl` (total 52), dan 9 baris ragu di
`korea-perlu-diperiksa.jsonl`.

Catatan penting soal lisensi: empat varian 아리랑 berasal dari satu halaman yang
**tidak** memakai templat lisensi apa pun. Isinya nyanyian rakyat tanpa penulis,
jadi tidak ada hak cipta yang bisa dilanggar, tetapi saya tidak mengklaim
halaman itu berlabel PD. Yang berlabel jelas hanya `PD-old-70` (김소월, 윤동주,
한용운) dan `PD-old-50` (애국가).

Untuk set tahan 3, sebagian teks **tidak** diambil lewat API Wikisource:
시조 dan 민요 ditulis ulang dari edisi modern yang beredar. Itu berarti
kesetiaan transkripsi teksnya adalah tanggung jawab saya, bukan situs sumber, dan
sudah saya catat di §4. Yang diambil dari Wikisource hanya status karya dan tahun
terbitnya.

URL:

- <https://ko.wikisource.org/wiki/아리랑>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/진달래꽃>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/산유화>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/먼_후일>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/바다>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/엄마야_누나야>
- <https://ko.wikisource.org/wiki/진달래꽃_(시집)/못_잊어>
- <https://ko.wikisource.org/wiki/하늘과_바람과_별과_시_(1955년)/서시>
- <https://ko.wikisource.org/wiki/애국가_(대한민국)>

## 2. Pembagian set

| Berkas | Peran | Baris |
| --- | --- | --- |
| `korea-pengembangan.jsonl` | Dipakai menyetel aturan; angka optimistis, bukan ambang | 100 |
| `korea-terpisah.jsonl` | Ditulis dari aturan RR tanpa melihat keluaran mesin; **ambang CI** | 22 |
| `korea-tahan.jsonl` | Ditulis setelah mesin selesai, tidak dipakai menyetel | 15 |
| `korea-tahan-2.jsonl` | Set tahan dari sumber yang tidak dipakai menyetel; ikut dijaga | 32 |
| `korea-tahan-3.jsonl` | Set tahan baru (시조, 《님의 침묵》, 민요) yang belum dilihat saat aturan ㅎ diperbaiki | 41 |
| `korea-tahan-4.jsonl` | Baris sintetis bergaya lirik dengan `-해/-했어/-할래` dan 체언 ㅎ, ditulis setelah Opsi A diputuskan; acuan per pasal | 38 |
| `korea-modern.jsonl` | Baris sintetis bergaya lirik modern; 50 dihitung, 2 ragu | 52 |
| `korea-perlu-diperiksa.jsonl` | Bacaan belum terverifikasi, tidak dihitung | 9 |

Kenapa 62 baris baru masuk pengembangan, bukan terpisah: baris itu saya tulis
tangan sambil sudah tahu perilaku mesin (saya sengaja menghindari atau justru
menyertakan pola tertentu). Menaruhnya di set terpisah akan membuat ambang 95%
hanya bisa lulus dengan dua cara yang keduanya dilarang: menurunkan ambang, atau
menyetel mesin dari kegagalannya. Jadi baris itu diukur di pengembangan, dan
gerbang kualitas yang bersih dijaga oleh `korea-tahan-2` (32 baris, sumber yang
belum pernah dipakai menyetel, ambang 95/95).

Konsekuensi yang harus dikatakan terang: **set terpisah masih 22 baris dan
sekarang terlalu mudah.** Angka 100% di sana bukan bukti kualitas. Angka yang
lebih jujur ada di pengembangan (96,0%) dan tahan 2 (100%).

## 3. Riwayat pengukuran

Urutan ini penting, karena menentukan angka mana yang boleh disebut bersih.

1. Set pengembangan 40 baris pertama dan set tahan baru (`korea-tahan-2.jsonl`,
   32 baris) ditulis, lalu dijalankan **satu kali**:
   - terpisah 86,7% · tahan 100% · tahan 2 96,9% · pengembangan 93,7%
2. Kesalahan **emas** saya sendiri ditemukan dan diperbaiki (bukan aturan mesin):
   - partikel 의: saya tulis `e` (`chonggage`), standar menulis `ui`
     (제2장 제1항 [붙임 1]: `ㅢ`는 `ㅣ`로 소리 나더라도 ui로 적는다) → `chonggagui`
   - `지내시구려`: saya tulis `jinaesigureo`, seharusnya `jinaesiguryeo` (려 = ryeo)
   - `꽃만` → `kkonman`, `훗날` → `hunnal`, `그립은` → `geuribeun` (비음화/연음)
3. **Tidak ada satu pun aturan mesin yang diubah** setelah melihat kegagalan.
   Mesin Korea di `src/lib/romaji/korea.ts` dan `data/overrides-korea.json`
   persis sama dengan commit mesin Korea.
4. Angka setelah koreksi emas: terpisah 100% · tahan 100% · tahan 2 100% ·
   pengembangan 96,0%.

### Tahap 2 — perbaikan aturan ㅎ dan set baru

5. Aturan ㅎ diperbaiki di `src/lib/romaji/korea.ts` dari 표준 발음법 제12항,
   bukan dari kegagalan set:
   - 받침 yang berbunyi [ㄷ] (ㅅ/ㅆ/ㅈ/ㅊ/ㅌ/ㄷ) + ㅎ awal → ㅌ (붙임 2:
     옷 한 벌 [오탄벌], 낮 한때 [나탄때], 꽃 한 송이 [꼬탄송이], 숱하다 [수타다]).
   - ㄵ + 히 → ㄴㅊ (앉히다 [안치다], 붙임 1).
   - ㅎ + ㅅ → ㅆ (닿소 [다쏘], 좋소 [조쏘], 제12항 2).
   - ㅎ(ㄶ, ㅀ) + 모음 어미 → ㅎ lenyap tanpa menggandakan ㄹ (제12항 4:
     싫어 [시러] sireo, 뚫어 [뚜러] ttureo). Sebelumnya mesin menulis `ttulleo`;
     acuan di `tests/korea.test.ts` ikut dikoreksi.
   - `data/overrides-korea.json` bertambah: `갈잎의` → gallipui, `못잊어` → monnijeo.
6. Angka sebelum dan sesudah perbaikan (diukur di mesin yang sama, setelah
   koreksi emas tahap 1):

   | Set | Sebelum | Sesudah |
   | --- | --- | --- |
   | pengembangan (101 → 100 baris) | 96,0% baris · 98,5% kata | 100,0% baris · 100,0% kata |
   | terpisah (22) | 100,0% | 100,0% |
   | tahan (15) | 100,0% | 100,0% |
   | tahan 2 (32) | 100,0% | 100,0% |

   Baris `좇이는` dipindahkan dari pengembangan ke `korea-perlu-diperiksa.jsonl`
   (ragu), karena keraguannya pada acuan, bukan pada mesin. Itu sebabnya
   pengembangan menjadi 100 baris.
7. Set tahan 3 (41 baris) dijalankan **satu kali**. Putaran pertama menunjukkan
   35/41; enam kegagalan semuanya salah tulis acuan saya sendiri, bukan mesin:
   `고쳐` → gocheo (seharusnya gochyeo), `넋이라도` → neoksiraedo (neoksirado),
   `굽이굽이` → gubigungubi (gubigubi), `수석과` → seokgwa (suseokgwa),
   `한강수야` → hangansuya (hangangsuya), `낙엽에` → nagyeope (nagyeobe).
   Setelah acuan dibetulkan: **41/41 baris, 100,0% kata**. Tidak ada aturan yang
   diubah sesudah melihat hasil ini.
8. Set gaya modern (44 baris dihitung, 6 ragu) dijalankan satu kali:
   **43/44 baris (97,7%), 92/93 kata (98,9%)**. Satu kegagalan: `꽃향기 가득해`
   → mesin `gadeukhae`, standar `gadeukae` (ㄱ + ㅎ → ㅋ, 제12항 2). Itu batas
   yang sudah diketahui: mesin sengaja mempertahankan h untuk 체언 (묵호), dan
   tidak bisa membedakan 체언 dari 어미 tanpa kamus. Baris itu dibiarkan gagal.

Kalau nanti ada yang mengubah aturan mesin karena baris di set tahan 2 atau
tahan 3, angka di berkas itu tidak lagi boleh disebut bersih. Keduanya sudah
dilihat setelah pengukuran.

### Tahap 3 — kebijakan Opsi A (`-해`) dan set tahan 4

9. Opsi A diputuskan He pada 16 Desember 2026 (`docs/KEBIJAKAN-KOREA-HA.md`):
   bentuk 용언 `-해/-했/-하` setelah 받침 ㄱ/ㅂ-family mengaspirasikan `ㅎ`
   menjadi 거센소리 tanpa `h` (`sijakae`, `gadeukae`, `haengbokae`,
   `saenggakae`, `gieokae`, `daedapae`, `chukahae`); 체언 tetap menulis `h`
   lewat `NOMINA_TETAP_H` (`축하` chukha, `북한` bukhan, `역할` yeokhal).
   Aturan bunyi di `src/lib/romaji/korea.ts` berubah, jadi ini bukan sekadar
   pembaruan acuan.
10. Angka sebelum dan sesudah (sebelum = `f3e656d`; sesudah = commit Opsi A):

    | Set | Sebelum | Sesudah |
    | --- | --- | --- |
    | pengembangan (100) | 100,0% baris · 100,0% kata | 100,0% · 100,0% |
    | terpisah (22) | 100,0% · 100,0% | 100,0% · 100,0% |
    | tahan (15) | 100,0% · 100,0% | 100,0% · 100,0% |
    | tahan 2 (32) | 100,0% · 100,0% | 100,0% · 100,0% |
    | tahan 3 (41) | 40/41 = 97,6% baris · 99,5% kata | 41/41 = 100,0% · 100,0% |
    | modern | 43/44 = 97,7% · 98,9% (44 dihitung, 6 ragu) | 50/50 = 100,0% · 100,0% (50 dihitung, 2 ragu) |
    | tahan 4 (38, baru) | — | 38/38 = 100,0% · 100,0% |

    Perubahan acuan yang menyertai: `korea-modern.jsonl` (`우리 다시 시작해`
    → sijakae; `나 지금 행복해`, `그냥 생각해`, `기억해`, `축하해` kini
    dihitung; `축하` dan `행복했어` dipindah dari `korea-perlu-diperiksa.jsonl`),
    `korea-tahan-3.jsonl` (`야속한` → yasokan, karena 야속하다 adalah 용언;
    satu-satunya baris tahan 1–3 yang terdampak), dan `korea-perlu-diperiksa.jsonl`
    (duplikat `생각해` dihapus; sisa 9 baris).
11. Rentang set modern sesudah Opsi A (52 baris, 108 kata, 2 ragu): dihitung
    50/50 = 100,0% baris, 102/102 = 100,0% kata; terburuk 50/52 = 96,2% baris,
    102/108 = 94,4% kata; terbaik 52/52 = 100,0% baris, 108/108 = 100,0% kata.
12. Set tahan 4 (38 baris sintetis bergaya lirik dengan `-해/-했어/-할래` dan
    체언 ㅎ, acuan tiap baris mengutip 표준 발음법 제12항 붙임 1 / RR 제3장
    제1항 4 + 다만) dijalankan tiga putaran:
    - putaran pertama 35/38: dua acuan salah tulis saya sendiri
      (`역할할게` saya tulis yeokalkalge, seharusnya yeokalhalge karena 받침 ㄹ
      tidak mengaspirasikan ㅎ; `박해를` saya tulis bakhareul, seharusnya
      bakhaereul karena `해` tidak ber받침), dan satu baris saya ganti karena
      memuat pelesapan vokal `졌어` yang di luar cakupan kebijakan (menjadi
      `역할이 끝났어`).
    - putaran kedua 37/38: `역할이 끝났어` saya tulis kkeumnasseo; 받침 ㅄ + ㄴ
      menjadi ㄴ → kkeunnasseo.
    - putaran ketiga 38/38. Mesin tidak disetel untuk set ini; yang dibetulkan
      hanya acuan saya dari pasal. Angka tahan 4 adalah pengukuran bersih
      pertama untuk aturan Opsi A, terpisah dari set yang sudah dilihat.

## 4. Kegagalan yang dibiarkan

Setelah tahap 2, tiga kegagalan lama sudah beres lewat aturan ㅎ dan dua
override (`못해` → motae, `갈잎의` → gallipui, `못잊어` → monnijeo). Kelas
`-해` yang dulu dibiarkan (`꽃향기 가득해`, `기억해`, `생각해`, `축하`,
`행복했어`) kini diselesaikan kebijakan Opsi A di tahap 3; tidak ada lagi baris
yang dihitung gagal di ketujuh berkas golden Korea. Baris yang keraguannya pada
acuan (bukan pada mesin) tetap di daftar periksa: 2 baris ragu di set modern
(`인터넷에서 봤어`, `너 없인 못 살아`) dan 9 baris di
`korea-perlu-diperiksa.jsonl`.

Batas transkripsi yang harus dikatakan: teks 시조 dan 민요 di set tahan 3 saya
tulis ulang dari edisi modern. Kesalahan ejaan kecil di teks sumber tidak akan
tertangkap evaluasi, karena evaluasi hanya membandingkan romanisasi.

Yang lain sudah dipindahkan ke daftar periksa penutur: `좇이는` (bacaan [조지]
atau [조치] belum pasti) ada di `korea-perlu-diperiksa.jsonl`, dan seluruh
baris ragu dikumpulkan di `docs/PERIKSA-PENUTUR-KOREA.md`.

## 5. Pembanding independen

Dijalankan sekali, di luar repo, tidak masuk `package.json`, tidak masuk bundel.

- Pembanding: `@lazy-cjk/korean-romanize` 2.0.1 (turunan `korean-romanize`,
  MIT), dipasang di folder sementara.
- Ditolak sebagai pembanding: `kroman` 1.x (`mos-hae`, `gar-ip-eui` — hanya
  transliterasi huruf, tanpa aturan bunyi) dan `hangul-romanize` 0.3.2
  (`byeoli`, `eopeo`, `haedoti` — juga tanpa 연음/비음화). Keduanya akan
  menghasilkan selisih di hampir semua baris tanpa informasi berguna.
- Cakupan: dihitung ulang setelah Opsi A pada tujuh berkas lama, 271 baris
  (pengembangan 100, terpisah 22, tahan 15, tahan 2 32, tahan 3 41,
  modern 52, perlu-diperiksa 9). `korea-tahan-4.jsonl` belum ikut dibandingkan.
- Hasil: 96 baris berbeda.
  - 94 baris: mesin **sama** dengan acuan yang saya anggap benar; pembanding
    yang melewatkan aturan.
  - 2 baris: acuan dan mesin sama-sama belum pasti (`인터넷에서 봤어`,
    `너 없인 못 살아`).
  - **0 baris** di mana pembanding lebih benar daripada mesin ditambah acuan.
  - **0 baris** mesin salah yang diketahui; `꽃향기 가득해` kini mesin =
    acuan setelah Opsi A, pembanding tetap menulis `gadeukhae`.

| Aturan yang tidak diterapkan pembanding | Baris | Contoh (mesin / pembanding) |
| --- | --- | --- |
| 연음 | 35 | 아침이 왔어 → achimi wasseo / achimi waneo; 창밖에 비가 와 → changbakke biga wa / changbange biga wa |
| ㅎ | 23 | 잊혀지지 않아 → ichyeojiji ana / ithyeojiji ana; 꽃향기 가득해 → kkotyanggi gadeukae / kkothyanggi gadeukhae; 우리 다시 시작해 → uri dasi sijakae / uri dasi sijakhae; 행복했어 → haengbokaesseo / haengbokhaeneo |
| 붙임 2 | 9 | 두어라 이 다섯 밖에 또 더하여 무엇하리 → dueora i daseot bakke tto deohayeo mueotari / dueora i daseot bange tto deohayeo mueothari; 정든 임이 오시는데 인사를 못해 → jeongdeun imi osineunde insareul motae / jeongdeun imi osineunde insareul mothae |
| 구개음화 | 8 | 여전히 같아 → yeojeonhi gata / yeojeonhi gana; 굳이 → guji / gudi |
| 받침 akhir | 7 | 님은 갔습니다 → nimeun gatseumnida / nimeun gassseumnida; 아아 사랑하는 나의 님은 갔습니다 → aa saranghaneun naui nimeun gatseumnida / aa saranghaneun naui nimeun gassseumnida |
| pemenggalan | 5 | 정선의 구명은 무릉도원이 아니냐 → jeongseonui gumyeongeun mureungdowoni aninya / jeongseonui gumyeong eun mureungdowoni aninya; 아우라지 뱃사공아 배 좀 건너 주게 → auraji baetsagonga bae jom geonneo juge / auraji baetsagong a bae jom geonneo juge |
| ejaan | 4 | 천리에 외로운 꿈만 오락가락 하노라 → cheollie oeroun kkumman orakgarak hanora / cheollie woeroun kkumman orakgarak hanora; 사랑의 노래는 님의 침묵을 휩싸고 돕니다 → sarangui noraeneun nimui chimmugeul hwipssago domnida / sarang ui noraeneun nimui chimmugeul hwipssago domnida |
| 첨가 | 3 | 뒷문 밖에는 갈잎의 노래 → dwinmun bakkeneun gallipui norae / dwinmun bangeneun garimui norae; 못잊어 생각이 나겠지요 → monnijeo saenggagi nagetjiyo / mosijeo saenggagi nagessjiyo |
| **kedua bacaan belum pasti (ragu)** | 2 | 인터넷에서 봤어 → inteoneseseo bwasseo / inteoneseseo bwaneo; 너 없인 못 살아 → neo eopsin mot sara / neo eomin mot sara |

Tabel lengkap 96 baris ada di `docs/PERIKSA-PENUTUR-KOREA.md` §D,
dengan kolom mesin, pembanding, acuan, dan penilaian per baris.

Kesimpulan yang jujur: pembanding ini **bukan acuan**. Ia berguna sebagai
pemeriksa silang kasar — kalau mesin berbeda di tempat yang tidak bisa dijelaskan
aturan, itu tanda ada bug. Di jalankan ini tidak ada selisih yang menunjuk bug
baru di luar yang sudah tercatat; hampir semuanya berasal dari aturan yang tidak
diterapkan pembanding. Mesin tidak diubah karena pembanding.

## 6. Cara mengulang

```powershell
npm run evaluasi          # menulis docs/AKURASI-KOREA.md dari berkas jsonl
npm run uji:browser       # uji asap UI Korea
```

Pembanding dijalankan di luar repo (tidak boleh masuk `package.json`):

```powershell
# folder sementara
npm init -y
npm install @lazy-cjk/korean-romanize unicode
npx esbuild D:\KasetLyric\src\lib\romaji\korea.ts --bundle --format=esm `
  --platform=node --outfile=korea.mjs
# lalu impor korea.mjs + data/overrides-korea.json dan bandingkan
# dengan romanize() dari @lazy-cjk/korean-romanize
```
