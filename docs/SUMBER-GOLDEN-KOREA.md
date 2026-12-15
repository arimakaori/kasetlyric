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

Jumlah: 101 baris di `korea-pengembangan.jsonl`, 32 di `korea-tahan-2.jsonl`.
Penambahan pada tahap ini: 62 baris baru di set pengembangan dan 32 baris di set
tahan 2 (94 baris), semuanya dari tabel di atas.

Catatan penting soal lisensi: empat varian 아리랑 berasal dari satu halaman yang
**tidak** memakai templat lisensi apa pun. Isinya nyanyian rakyat tanpa penulis,
jadi tidak ada hak cipta yang bisa dilanggar, tetapi saya tidak mengklaim
halaman itu berlabel PD. Yang berlabel jelas hanya `PD-old-70` (김소월, 윤동주)
dan `PD-old-50` (애국가).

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
| `korea-pengembangan.jsonl` | Dipakai menyetel aturan; angka optimistis, bukan ambang | 101 |
| `korea-terpisah.jsonl` | Ditulis dari aturan RR tanpa melihat keluaran mesin; **ambang CI** | 22 |
| `korea-tahan.jsonl` | Ditulis setelah mesin selesai, tidak dipakai menyetel | 15 |
| `korea-tahan-2.jsonl` | Set tahan baru dari sumber yang tidak dipakai menyetel; ikut dijaga | 32 |
| `korea-perlu-diperiksa.jsonl` | Bacaan belum terverifikasi, tidak dihitung | 12 |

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

Kalau nanti ada yang mengubah aturan mesin karena baris di set tahan 2, angka
100% di berkas itu tidak lagi boleh disebut bersih. Set tahan 2 sudah dilihat
sekali pada langkah 1.

## 4. Kegagalan yang dibiarkan

Empat baris di set pengembangan tidak cocok, dan tidak saya tambal:

| Baris | Acuan | Hasil mesin | Sebab |
| --- | --- | --- | --- |
| 정든 임이 오시는데 인사를 못해 | motae | mothae | ㅎ antara konsonan tidak luluh; mesin hanya menangani ㅎ sebelum 히/혀 |
| 뒷문 밖에는 갈잎의 노래 | gallipui | garipui | ㄴ 첨가 (갈잎 [갈립]) butuh pengetahuan morfologi; mekanismenya `data/overrides-korea.json`, belum diisi untuk kata ini |
| 못잊어 생각이 나겠지요 | monnijeo | mosijeo | 못 + 잊어 [몬니저]: ㅅ 받침 → ㄷ, lalu ㄷ + ㅈ → ㄴ + ㅈ; dua langkah leksikal |
| 떼를 지어 좇이는 바다는 어디 | jojineun | jochineun | bacaan 좇이는 belum pasti ([조지] atau [조치]); sengaja tidak diputuskan |

Tiga yang pertama adalah batas mesin yang sudah tercatat di
`docs/LIMITATIONS.md` §18 (kelas ㅎ luluh dan ㄴ 첨가). Yang keempat adalah
keraguan pada acuan, bukan pada mesin.

## 5. Pembanding independen

Dijalankan sekali, di luar repo, tidak masuk `package.json`, tidak masuk bundel.

- Pembanding: `@lazy-cjk/korean-romanize` 2.0.1 (turunan `korean-romanize`,
  MIT), dipasang di folder sementara.
- Ditolak sebagai pembanding: `kroman` 1.x (`mos-hae`, `gar-ip-eui` — hanya
  transliterasi huruf, tanpa aturan bunyi) dan `hangul-romanize` 0.3.2
  (`byeoli`, `eopeo`, `haedoti` — juga tanpa 연음/비음화). Keduanya akan
  menghasilkan selisih di hampir semua baris tanpa informasi berguna.
- Cakupan: **semua** baris Korea (182 baris: terpisah, tahan, tahan 2,
  pengembangan, perlu-diperiksa).
- Hasil: 43 baris berbeda. **Tidak satu pun** selisih di mana pembanding jelas
  benar. 40 baris: mesin kita benar dan pembanding melewatkan aturan. 3 baris:
  dua-duanya salah.

| Baris Korea | Mesin kita | Pembanding | Aturan terkait | Dugaan siapa benar |
| --- | --- | --- | --- | --- |
| 아침이 왔어 | achimi wasseo | achimi waneo | 연음 ㅆ + vokal | kita (pembanding melewatkan aturan) |
| 창밖에 비가 와 | changbakke biga wa | changbange biga wa | ㄲ 받침 + 에 | kita (pembanding melewatkan aturan) |
| 밤새도록 걸었어 | bamsaedorok georeosseo | bamsaedorok georeoneo | 연음 ㅆ + vokal | kita (pembanding melewatkan aturan) |
| 손끝이 떨려 | sonkkeuchi tteollyeo | sonkkeuni tteollyeo | 연음 ㅊ + 이 (꽃이 [꼬치]) | kita (pembanding melewatkan aturan) |
| 잊혀지지 않아 | ichyeojiji ana | ithyeojiji ana | ㅎ luluh (잊혀 [이처]) | kita (pembanding melewatkan aturan) |
| 끝이 없어 | kkeuchi eopseo | kkeuni eomeo | 연음 ㅊ + 이; ㅄ + vokal | kita (pembanding melewatkan aturan) |
| 여전히 같아 | yeojeonhi gata | yeojeonhi gana | 구개음화 (같이 [가치]) | kita (pembanding melewatkan aturan) |
| 열라는 콩팥은 왜 아니 열고 | yeollaneun kongpateun wae ani yeolgo | yeollaneun kongpaneun wae ani yeolgo | 연음 ㅌ + 은 (콩팥은 [콩파튼]) | kita (pembanding melewatkan aturan) |
| 정선의 구명은 무릉도원이 아니냐 | jeongseonui gumyeongeun mureungdowoni aninya | jeongseonui gumyeong eun mureungdowoni aninya | pemenggalan kata (구명은) | kita (pembanding melewatkan aturan) |
| 아우라지 뱃사공아 배 좀 건너 주게 | auraji baetsagonga bae jom geonneo juge | auraji baetsagong a bae jom geonneo juge | pemenggalan kata (사공아) | kita (pembanding melewatkan aturan) |
| 한 송이만 피어도 모두 따라 피네 | han songiman pieodo modu ttara pine | han song iman pieodo modu ttara pine | pemenggalan kata (송이만) | kita (pembanding melewatkan aturan) |
| 동해 물과 백두산이 마르고 닳도록 | donghae mulgwa baekdusani mareugo daltorok | donghae mulgwa baekdusani mareugo dalhdorok | ㄹㅎ 받침 + ㄷ (닳도록 [달또록]) | kita (pembanding melewatkan aturan) |
| 바람 서리 불변함은 우리 기상일세 | baram seori bulbyeonhameun uri gisangilse | baram seori bulbyeonhameun uri gisang ilse | pemenggalan kata (기상일세) | kita (pembanding melewatkan aturan) |
| 가을 하늘 공활한데 높고 구름 없이 | gaeul haneul gonghwalhande nopgo gureum eopsi | gaeul haneul gonghwalhande nopgo gureum eomi | ㅄ + vokal (없이 [업씨]) | kita (pembanding melewatkan aturan) |
| 보고 싶어 | bogo sipeo | bogo simeo | ㅍ + vokal (싶어 [시퍼]) | kita (pembanding melewatkan aturan) |
| 시간이 없어 | sigani eopseo | sigani eomeo | ㅄ + vokal | kita (pembanding melewatkan aturan) |
| 밤이 깊었어 | bami gipeosseo | bami gimeoneo | 연음 ㅆ + vokal | kita (pembanding melewatkan aturan) |
| 꽃이 피었어 | kkochi pieosseo | kkochi pieoneo | 연음 ㅊ + 이; ㅆ + vokal | kita (pembanding melewatkan aturan) |
| 좋아 | joa | joha | ㅎ luluh (좋아 [조아]) | kita (pembanding melewatkan aturan) |
| 앉아 | anja | ana | ㄵ + vokal (앉아 [안자]) | kita (pembanding melewatkan aturan) |
| 없어 | eopseo | eomeo | ㅄ + vokal | kita (pembanding melewatkan aturan) |
| 값 | gap | gabs | 겹받침 ㅄ di akhir (값 [갑]) | kita (pembanding melewatkan aturan) |
| 밖에 | bakke | bange | ㄲ 받침 + 에 | kita (pembanding melewatkan aturan) |
| 앞에 | ape | ame | ㅍ + vokal (앞에 [아페]) | kita (pembanding melewatkan aturan) |
| 굳이 | guji | gudi | 구개음화 (굳이 [구지]) | kita (pembanding melewatkan aturan) |
| 같이 | gachi | gani | 구개음화 + ㅎ luluh (같이 [가치]) | kita (pembanding melewatkan aturan) |
| 해돋이 | haedoji | haedodi | 구개음화 (해돋이 [해도지]) | kita (pembanding melewatkan aturan) |
| 청천하늘엔 잔 별도 많고 | cheongcheonhaneuren jan byeoldo manko | cheongcheonhaneuren jan byeoldo mango | ㅎ + ㄱ (많고 [만코]) | kita (pembanding melewatkan aturan) |
| 우리네 가슴엔 꿈도 많다 | urine gaseumen kkumdo manta | urine gaseumen kkumdo manda | ㅎ + ㄷ (많다 [만타]) | kita (pembanding melewatkan aturan) |
| 말없이 고이 보내드리오리다 | mareopsi goi bonaedeuriorida | mareomi goi bonaedeuriorida | ㅄ + vokal | kita (pembanding melewatkan aturan) |
| 놓인 그 꽃을 | noin geu kkocheul | nohin geu kkocheul | ㅎ luluh (놓인 [노인]) | kita (pembanding melewatkan aturan) |
| 갈 봄 여름없이 | gal bom yeoreumeopsi | gal bom yeoreumeomi | ㅄ + vokal | kita (pembanding melewatkan aturan) |
| 꽃이 좋아 | kkochi joa | kkochi joha | 연음 ㅊ + 이; ㅎ luluh | kita (pembanding melewatkan aturan) |
| 고기잡이꾼들이 배위에 앉아 | gogijabikkundeuri baewie anja | gogijabikkundeuri baewie ana | ㄵ + vokal | kita (pembanding melewatkan aturan) |
| 파랗게 조히 물든 남빛 하늘에 | parake johi muldeun nambit haneure | paratge johi muldeun nambit haneure | ㅎ + ㄱ (파랗게 [파라케]) | kita (pembanding melewatkan aturan) |
| 가고싶은 그립은 바다는 어디 | gagosipeun geuribeun badaneun eodi | gagosimeun geuribeun badaneun eodi | ㅍ + vokal | kita (pembanding melewatkan aturan) |
| 뒷문 밖에는 갈잎의 노래 | dwinmun bakkeneun garipui norae | dwinmun bangeneun garimui norae | ㄴ 첨가 (갈잎 [갈립]) | dua-duanya salah |
| 못잊어 생각이 나겠지요 | mosijeo saenggagi nagetjiyo | mosijeo saenggagi nagessjiyo | 된소리 미표기 (났네 → nanne); ㅅ 받침 + 잊어 | dua-duanya salah |
| 사노라면 잊힐 날 있으리다 | sanoramyeon ichil nal isseurida | sanoramyeon ithil nal ineurida | ㅎ luluh (잊힐 [이칠]) | kita (pembanding melewatkan aturan) |
| 한점 부끄럼이 없기를, | hanjeom bukkeureomi eopgireul | hanjeom bukkeureomi eobsgireul | ㅄ + 기 (없기를 [업끼를], 된소리 미표기) | kita (pembanding melewatkan aturan) |
| 나는 괴로워했다. | naneun goerowohaetda | naneun gwoerowohaessda | ㅚ → oe; 했다 [핻따] → haetda | kita (pembanding melewatkan aturan) |
| 걸어가야겠다. | georeogayagetda | georeogayagessda | 겠 → get (된소리 미표기) | kita (pembanding melewatkan aturan) |
| 행복했어 | haengbokhaesseo | haengbokhaeneo | ㅎ luluh (행복했어 [행보캐써]) | dua-duanya salah |

Tiga baris "dua-duanya salah": `갈잎의` (acuan `gallipui`, mesin `garipui`,
pembanding `garimui`), `못잊어` (acuan `monnijeo`, keduanya `mosijeo`), dan
`행복했어` (acuan dianggap ragu; mesin `haengbokhaesseo`, pembanding
`haengbokhaeneo` — pembanding bahkan memecah 했 menjadi h + ae + neo).

Kesimpulan yang jujur: pembanding ini **bukan acuan**. Ia berguna sebagai
pemeriksa silang kasar — kalau mesin berbeda di tempat yang tidak bisa dijelaskan
aturan, itu tanda ada bug. Di jalankan ini, tidak ada selisih yang menunjuk bug
baru; semua selisih berasal dari aturan yang tidak diterapkan pembanding, dan
satu-satunya keraguan nyata (좇이는, 행복했어) sudah ada di berkas ragu atau
diberi catatan. Mesin tidak diubah karena pembanding.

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
