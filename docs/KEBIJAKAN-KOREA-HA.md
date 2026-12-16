# Kebijakan `-해`: `가득해`, `행복해`, `기억해`, `축하`

Status: **diterapkan 16 Desember 2026 — Opsi A.** Mesin di
`src/lib/romaji/korea.ts` sudah memakai aturan ini; acuan golden terdampak
diperbarui, baris ragu yang kini ditentukan kebijakan dipindah, dan set tahan 4
ditambahkan.

Pertanyaan yang dijawab: kalau akhiran `-해/-했어/-하다` menempel pada batang
yang berakhir `ㄱ`, `ㄷ`, `ㅂ`, `ㅈ` (dan `ㅅ/ㅆ/ㅊ/ㅌ`), apakah `ㅎ` ditulis
(`haengbokhae`) atau **diaspiarsikan** menjadi 거센소리 tanpa `h`
(`haengbokae`)? Istilah yang dipakai untuk perubahan pada 용언 adalah
**aspirasi tanpa `h`**, bukan "ㅎ luluh": `ㅎ` melebur dengan 받침 menjadi
`ㅋ/ㅌ/ㅍ/ㅊ` dan huruf `h` tidak ditulis.
(Lihat `sijakae`, `gadeukae`, `haengbokae`, `saenggakae`, `gieokae`,
`daedapae`.)

## 1. Teks standar, apa adanya

### 1.1 국어의 로마자 표기법 (문화체육관광부고시 제2014-42호)

Sumber: teks resmi 고시, disalin dari salinan domain publik di Wikisource
(ko.wikisource.org, `국어의 로마자 표기법`, lisensi PD menurut 제7조 UU Hak
Cipta Korea). Beranda korean.go.kr merespons 200, tetapi URL 어문규정 yang saya
coba dari sesi ini (`kornorms/norm/normView.do?nttId=4605`,
`kornorms/norm/normList.do`) mengembalikan 404, jadi teks diambil dari salinan
고시 di atas. Isinya sama dengan `제3장 제1항` yang sudah dipakai repo ini sejak
tahap 1.

> 제1장 표기의 기본 원칙
>
> 제1항 국어의 로마자 표기는 국어의 표준 발음법에 따라 적는 것을 원칙으로
> 한다.

> 제3장 표기상의 유의점
>
> 제1항 음운 변화가 일어날 때에는 변화의 결과에 따라 다음 각호와 같이
> 적는다.
>
> 1. 자음 사이에서 동화 작용이 일어나는 경우
>
>    백마[뱅마] Bangma · 신문로[신문노] Sinmunno · 종로[종노] Jongno ·
>    왕십리[왕심니] Wangsimni · 별내[별래] Byeollae · 신라[실라] Silla
>
> 2. ‘ㄴ, ㄹ’이 덧나는 경우
>
>    학여울[항녀울] Hangnyeoul · 알약[알략] allyak
>
> 3. 구개음화가 되는 경우
>
>    해돋이[해도지] haedoji · 같이[가치] gachi · 굳히다[구치다] guchida
>
> 4. ‘ㄱ, ㄷ, ㅂ, ㅈ’이 ‘ㅎ’과 합하여 거센소리로 소리나는 경우
>
>    좋고[조코] joko · 놓다[노타] nota · 잡혀[자펴] japyeo · 낳지[나치] nachi
>
>    다만, 체언에서 ‘ㄱ, ㄷ, ㅂ’ 뒤에 ‘ㅎ’이 따를 때에는 ‘ㅎ’을 밝혀 적는다.
>
>    묵호 Mukho · 집현전 Jiphyeonjeon
>
>    [붙임] 된소리되기는 표기에 반영하지 않는다.
>
>    압구정 Apgujeong · 낙동강 Nakdonggang · 죽변 Jukbyeon · 낙성대
>    Nakseongdae · 합정 Hapjeong · 팔당 Paldang · 샛별 saetbyeol ·
>    울산 Ulsan

Catatan penomoran: dokumen aslinya memakai `제3장 제1항 1~5`. Terjemahan resmi
Kementerian memberi nomor yang sama sebagai 3.1.1–3.1.5. Persoalan `-해` ada di
butir **4** (3.1.4), dan pengecualian nomina ada di klausa **다만** pada butir
yang sama, bukan butir terpisah.

### 1.2 표준 발음법 (표준어 규정 제2부, 문교부고시 제88-2호)

Sumber: teks 고시 yang sama, disalin dari salinan domain publik
ko.wikisource.org, `표준어 규정` §제2부 표준 발음법.

> 제12항 받침 ‘ㅎ’의 발음은 다음과 같다.
>
> 1. ‘ㅎ(ㄶ, ㅀ)’ 뒤에 ‘ㄱ, ㄷ, ㅈ’이 결합되는 경우에는, 뒤 음절 첫소리와
>    합쳐서 [ㅋ, ㅌ, ㅊ]으로 발음한다.
>
>    놓고[노코] · 좋던[조ː턴] · 쌓지[싸치] · 많고[만ː코] · 않던[안턴] ·
>    닳지[달치]
>
>    [붙임 1] 받침 ‘ㄱ(ㄺ), ㄷ, ㅂ(ㄼ), ㅈ(ㄵ)’이 뒤 음절 첫소리 ‘ㅎ’과
>    결합되는 경우에도, 역시 두 음을 합쳐서 [ㅋ, ㅌ, ㅍ, ㅊ]으로 발음한다.
>
>    각하[가카] · 먹히다[머키다] · 밝히다[발키다] · 맏형[마텽] · 좁히다[조피다] ·
>    넓히다[널피다] · 꽂히다[꼬치다] · 앉히다[안치다]
>
>    [붙임 2] 규정에 따라 ‘ㄷ’으로 발음되는 ‘ㅅ, ㅈ, ㅊ, ㅌ’의 경우에도 이에
>    준한다.
>
>    옷 한 벌[오탄벌] · 낮 한때[나탄때] · 꽃 한 송이[꼬탄송이] · 숱하다[수타다]
>
> 2. ‘ㅎ(ㄶ, ㅀ)’ 뒤에 ‘ㅅ’이 결합되는 경우에는, ‘ㅅ’을 [ㅆ]으로 발음한다.
>
>    닿소[다쏘] · 많소[만ː쏘] · 싫소[실쏘]
>
> 3. ‘ㅎ’ 뒤에 ‘ㄴ’이 결합되는 경우에는, [ㄴ]으로 발음한다.
>
>    놓는[논는] · 쌓네[싼네]
>
>    [붙임] ‘ㄶ, ㅀ’ 뒤에 ‘ㄴ’이 결합되는 경우에는, ‘ㅎ’을 발음하지 않는다.
>
>    않네[안네] · 않는[안는] · 뚫네[뚤네→뚤레] · 뚫는[뚤는→뚤른]
>
>    (tanda panah pada `뚫네`/`뚫는` merujuk ke 제20항; teks aslinya memuat
>    keduanya.)
>
> 4. ‘ㅎ(ㄶ, ㅀ)’ 뒤에 모음으로 시작된 어미나 접미사가 결합되는 경우에는,
>    ‘ㅎ’을 발음하지 않는다.
>
>    낳은[나은] · 놓아[노아] · 쌓이다[싸이다] · 많아[마ː나] · 않은[아는] ·
>    닳아[다라] · 싫어도[시러도]

### 1.3 Apa yang tidak dikatakan standar

RR tidak pernah menyebut `-해` secara khusus. Yang ada hanya butir 4 beserta
klausa 다만. Karena itu seluruh keputusan `-해` adalah **penerapan** butir 4,
bukan kutipan langsung. Bagian berikut menyebutkan celahnya secara terbuka.

## 2. Penerapan ke bentuk `-해`

Butir 4 berlaku untuk pertemuan `ㄱ, ㄷ, ㅂ, ㅈ` dengan `ㅎ`; 붙임 2
menambahkan `ㅅ, ㅆ, ㅈ, ㅊ, ㅌ`. Klausa 다만 hanya berlaku untuk **체언**
(nomina) dan hanya untuk `ㄱ, ㄷ, ㅂ`.

`-해` pada `가득해`, `행복해`, `기억해` adalah **용언** (adjektiva/verba):
`가득하다`, `행복하다`, `기억하다` yang dikonjugasikan. Jadi klausa 다만 tidak
berlaku, dan butir 4 yang menentukan: `ㅎ` diaspiarsikan menjadi 거센소리 dan
ditulis tanpa `h`.

| Bentuk | Jenis | Sebelum Opsi A | Sesudah Opsi A | Dasar |
| --- | --- | --- | --- | --- |
| `가득해` | 용언 (가득하다) | gadeukhae | gadeukae | 4, ㄱ + ㅎ → ㅋ tanpa `h` |
| `행복해` | 용언 (행복하다) | haengbokhae | haengbokae | 4, ㄱ + ㅎ → ㅋ tanpa `h` |
| `기억해` | 용언 (기억하다) | gieokhae | gieokae | 4, ㄱ + ㅎ → ㅋ tanpa `h` |
| `생각해` | 용언 (생각하다) | saenggakhae | saenggakae | 4, ㄱ + ㅎ → ㅋ tanpa `h` |
| `시작해` | 용언 (시작하다) | sijakhae | sijakae | 4, ㄱ + ㅎ → ㅋ tanpa `h` |
| `대답해` | 용언 (대답하다) | daedaphae | daedapae | 4, ㅂ + ㅎ → ㅍ tanpa `h` |
| `사랑해` | 용언 (사랑하다) | saranghae | saranghae (**tidak berubah**) | 받침 `ㅇ`, bukan sasaran butir 4 |
| `축하` | **체언** | chukha | chukha (**tidak berubah**) | klausa 다만, nomina `ㄱ` + ㅎ |
| `축하해` | 용언 (축하하다) | chukhahae | chukahae | `축하`→[추카] oleh 4; `해` setelah vokal tetap `h` |

Tiga hal yang mudah salah dibaca:

1. `사랑해` **bukan** kasus kebijakan ini. 받침 sebelum `해` adalah `ㅇ`, jadi
   `h` tetap ditulis menurut aturan yang sudah ada. Angka frekuensi `사랑해`
   besar, tetapi ia tidak terpengaruh.
2. `축하` dan `축하해` berperilaku berbeda justru karena klausa 다만: `축하`
   adalah nomina, `축하해` adalah bentuk 용언. Satu kata, dua jawaban.
3. `못해` → motae sudah diterapkan sejak tahap 2 (붙임 2, `ㅅ`), jadi ia bukan
   bagian dari keputusan yang masih terbuka.

## 3. Kebijakan yang diterapkan (Opsi A)

### 3.1 Aturan yang sekarang ada di mesin

Urutannya di `atur()` pada `src/lib/romaji/korea.ts`:

1. **`-히`/`-혀`** tetap lewat `PINDAH_KE_H` (`굳히다` guchida, `잡혀` japyeo,
   `앉히다` anchida) — sudah ada sebelum Opsi A.
2. **받침 ㄷ-family** (`ㄷ, ㅅ, ㅆ, ㅈ, ㅊ, ㅌ`) + `ㅎ` → `ㅌ` untuk semua vokal,
   sesuai 제12항 붙임 2 (`못해` motae, `꽃향기` kkotyanggi, `따뜻한`
   ttatteutan, `숱한` sutan) — sudah ada sebelum Opsi A.
3. **Aspirasi ㄱ/ㅂ-family** (`ㄱ, ㄲ, ㄳ, ㄺ, ㅂ, ㅍ, ㄼ, ㄿ, ㅄ, ㄵ`) + onset
   `ㅎ` **hanya dengan vokal ㅏ/ㅐ** (`하, 한, 할, 함, 합, 학, 해, 했, …`) →
   `ㅋ/ㅍ/ㄴㅊ` tanpa `h` (`ASPIRASI_KE_HA`): `가득해` gadeukae, `시작해`
   sijakae, `시작할래` sijakallae, `대답해` daedapae, `축하해` chukahae,
   `축하합니다` chukahamnida, `입학한` ipakan, `복학하다` bokakada. Vokal lain
   dan 받침 `ㄴ/ㅁ/ㅇ/ㄹ` tidak berubah (`묵호` mukho, `국화` gukhwa, `사랑해`
   saranghae, `말할래` malhallae).
4. **체언 tetap `h`** lewat daftar kecil `NOMINA_TETAP_H` di `korea.ts` (klausa
   다만): `각하, 국한, 북한, 역할, 축하, 박해, 독해, 북해, 흑해, 백해, 육해,
   박하, 입학, 복학, 편입학, 역학, 약학, 법학, 국학, 집합, 복합, 적합,
   부적합, 백합, 접합, 사립학교, 공립학교, 국립학교`. Kata yang diawali stem
   itu ditandai `tetapH` kecuali sisanya diawali konjugasi (`하, 한, 할, 함,
   합, 해, 했, 드리, 드려, 드릴, 받`; `한테/한테서` tetap dianggap partikel).
   Hasilnya: `축하` chukha, `축하를` chukhareul, `축하금` chukhageum,
   `축하한테` chukhahante, tetapi `축하해` chukahae, `축하합니다` chukahamnida,
   `축하드려요` chukadeuryeoyo; `역할` yeokhal, `역할을` yeokhareul, tetapi
   `역할할게` yeokalhalge; `입학` iphak, `복학생` bokhaksaeng, tetapi `입학한`
   ipakan, `복학하다` bokakada.
5. `묵호` (vokal ㅗ) dan `집현전` (override `data/overrides-korea.json` tetap
   berlaku) sudah aman tanpa entri di daftar.

Alasan kebijakan (tetap berlaku):

- Teks standar eksplisit bahwa hasil perubahan bunyi yang ditulis, dan contoh
  butir 4 seluruhnya bentuk 용언 (`좋고`, `놓다`, `잡혀`, `낳지`). Menulis
  `haengbokhae` berarti menolak contoh standar pada kelas kata yang sama.
- Klausa 다만 sempit: hanya 체언, hanya `ㄱ/ㄷ/ㅂ`. Memakainya untuk semua
  `-해` berarti memperluas pengecualian melewati batas yang ditulis standar.
- Akibatnya bisa diukur, bukan diperkirakan: 17.912 token dari 86 lemma pada
  50.000 kata Korea paling sering (lihat §6).
- Daftar kata hanya untuk **nomina** yang aksaranya bertabrakan dengan pola
  `-해/-하`, bukan daftar bentuk lirik; aturan bunyinya tetap satu.

Batas yang harus disebut (dan masuk `docs/LIMITATIONS.md`):

- Pemisahan 체언 vs 용언 memakai **daftar stem nomina + awal sisa**. Nomina
  lain di luar `NOMINA_TETAP_H` yang berakhiran ㄱ/ㅂ + `하/해/한/…` akan
  diaspiarsikan (`북해` sudah masuk daftar; nomina baru perlu ditambah). Bentuk
  turunan nomina yang kebetulan diawali awalan konjugasi (mis. `축하인`?) tidak
  dibedakan.
- Kebiasaan romaja tidak resmi di komunitas lirik mempertahankan `h`
  (`haengbokhae`); keluaran mesin kini mengikuti standar, jadi mungkin terlihat
  berbeda dari romaja buatan penggemar.

### 3.2 Alternatif B: biarkan seperti sebelum Opsi A (tidak dipilih)

`ㅎ` selalu ditulis untuk `ㄱ/ㅂ/ㅈ`, kecuali bentuk `히/혀` yang sudah ada.

- Untung: tidak ada risiko daftar nomina, keluaran cocok dengan kebiasaan
  romaja lirik.
- Rugi: menyimpang dari butir 4 untuk kelas yang paling sering muncul.

### 3.3 Alternatif C: konform hanya untuk daftar kata lirik (tidak dipilih)

Aspirasikan hanya kata yang masuk daftar (mis. `행복해`, `가득해`, `생각해`,
`기억해`, `시작해`, `약속해`, …), sisanya tetap.

- Untung: hasil terlihat benar pada kata yang paling sering dipakai lirik.
- Rugi: itu daftar kata, bukan aturan; kata baru akan salah tanpa peringatan.

### 3.4 Keputusan

Opsi A dipilih He pada 16 Desember 2026 dan sudah diterapkan, dengan daftar
nomina terdokumentasi di §3.1 butir 4. Acuan golden, baris ragu, dokumen, dan
set tahan 4 diperbarui bersama perubahan mesin.

## 4. Yang belum bisa diputuskan mesin

- **Nomina di luar daftar.** Batas nomina tidak bisa dilihat dari aksara;
  `NOMINA_TETAP_H` hanya menutup stem yang tercatat. Nomina baru berakhiran
  `ㄱ/ㅂ + 하/해/한/…` perlu ditambahkan ke daftar.
- **Kata serapan dan nama diri** yang kebetulan berakhiran sama tidak punya
  perilaku khusus; tidak ada logika nama di mesin.
- **`-히` vs `-해`.** Bentuk `-히` (`굳히다`, `앉히다`) sudah ditangani
  `PINDAH_KE_H` dan tidak berubah oleh Opsi A.

## 5. Dampak ke set uji (Opsi A sudah diterapkan)

| Baris | Sebelum Opsi A | Sesudah Opsi A | Efek |
| --- | --- | --- | --- |
| `꽃향기 가득해` (modern, dihitung) | gadeukhae → gagal | gadeukae | menjadi benar |
| `우리 다시 시작해` (modern, dihitung) | sijakhae | sijakae | acuan diperbarui |
| `못해`, `못해도`, `못했습니다`, `숱한` | sudah aspirasi ㅅ + ㅎ → ㅌ | tidak berubah | tidak terpengaruh |
| `행복해`, `기억해`, `생각해`, `축하해` (ragu) | ragu | haengbokae, gieokae, saenggakae, chukahae | kini dihitung (kebijakan menentukan) |
| `축하`, `행복했어` (perlu-diperiksa) | ragu | chukha, haengbokaesseo | dipindah ke set modern sebagai dihitung |
| `야속한` (tahan 3, baris sudah dilihat) | yasokhan | yasokan | acuan diperbarui dengan pasal; dicatat di `SUMBER-GOLDEN-KOREA.md` |
| set tahan 4 (38 baris baru, sintetis) | — | 38/38 | pengukuran bersih pertama |

Jadi Opsi A bukan "menambah benar" saja: satu baris yang sebelum Opsi A
dihitung benar (`우리 다시 시작해`) dan satu baris tahan 3 (`야속한`) berubah
karena aturan, jadi acuannya diperbarui di commit yang sama. Baris yang masih
benar-benar belum pasti (`인터넷에서 봤어`, `너 없인 못 살아` di modern;
`따뜻한`, `너의`, `몇 명`, nama diri, `끝나지`, `한국 사람`, `좇이는` di
perlu-diperiksa) tetap `ragu: true`.

## 6. Daftar frekuensi `-해` yang terdampak

Sumber angka: `FrequencyWords` (Hermit Dave), daftar 50.000 kata Korea dari
korpus subtitle OpenSubtitles 2018, lisensi MIT, diunduh 15 Desember 2026.
**Ini bukan korpus lirik.** Subtitle condong ke dialog sehari-hari; lirik
condong ke kata emosional (`행복해`, `사랑해`, `기억해`). Angka di bawah dipakai
sebagai urutan kasar, bukan klaim frekuensi lirik.

Total yang terdampak aturan butir 4: **17.912 token**, **86 lemma**, dari
50.000 kata teratas.

| Peringkat | Bentuk | Token | Sebelum Opsi A | Sesudah Opsi A | Sering di lirik? |
| --- | --- | --- | --- | --- | --- |
| 1 | 생각해 / 생각했어 / 생각해요 | 4.817 | saenggakhae | saenggakae | ya |
| 2 | 못해 / 못했어 / 못해요 | 3.207 | **motae** | motae | ya |
| 3 | 시작해 / 시작했어 | 1.382 | sijakhae | sijakae | ya |
| 4 | 기억해 / 기억해요 | 639 | gieokhae | gieokae | ya |
| 5 | 부탁해 / 부탁해요 | 631 | butakhae | butakae | ya |
| 6 | 어떡해 / 어떡해요 | 588 | eotteokhae | eotteokae | ya |
| 7 | 약속해 / 약속해요 | 569 | yaksokhae | yaksokae | ya |
| 8 | 계속해 / 계속해서 | 509 | gyesokhae | gyesokae | ya |
| 9 | 도착해 / 도착하면 | 502 | dochakhae | dochakae | jarang |
| 10 | 행복해 / 행복했어 | 396 | haengbokhae | haengbokae | ya |
| 11 | 연락해 / 연락해서 | 371 | yeollakhae | yeollakae | jarang |
| 12 | 완벽해 / 완벽해요 | 289 | wanbyeokhae | wanbyeokae | jarang |
| 13 | 대답해 / 대답해요 | 261 | daedaphae | daedapae | ya |
| 14 | 노력해 / 노력했어 | 259 | noryeokhae | noryeokae | jarang |
| 15 | 부족해 / 부족해요 | 221 | bujokhae | bujokae | jarang |
| 16 | 잘못했어 / 잘못하면 | 194 | **jalmotaesseo** | jalmotaesseo | ya |
| 17 | 끔찍해 / 끔찍해요 | 186 | kkeumjjikhae | kkeumjjikae | jarang |
| 18 | 공격해 / 공격했어 | 176 | gonggyeokhae | gonggyeokae | jarang |
| 19 | 선택해 / 선택했어 | 174 | seontaekhae | seontaekae | jarang |
| 20 | 심각해 / 심각해요 | 144 | simgakhae | simgakae | jarang |
| 21 | 침착해 / 침착해요 | 142 | chimchakhae | chimchakae | jarang |
| 22 | 복잡해 / 복잡해요 | 132 | bokjaphae | bokjapae | jarang |

Catatan: kolom "sering di lirik?" adalah perkiraan dari token ≥ 100 pada
korpus subtitle, bukan pengukuran lirik. `사랑해` (1.450 token) sengaja tidak
masuk tabel karena tidak terpengaruh aturan ini.

## 7. Penerapan dan angka sebelum/sesudah

Diterapkan 16 Desember 2026 (Opsi A):

- **Mesin**: `ASPIRASI_KE_HA`, `NOMINA_TETAP_H`, `tetapH`, dan
  `tandaiNominaTetapH` di `src/lib/romaji/korea.ts`.
- **Test regresi**: `tests/korea.test.ts`, blok "Opsi A: aspirasi 용언
  -해/-했/-하, 체언 tetap h", berkutip 표준 발음법 제12항 붙임 1 dan RR
  제3장 제1항 4 + 다만; kalimat baru, bukan baris set tahan 1–3.
- **Acuan golden**: `korea-modern.jsonl` (`시작해` → sijakae; empat baris ragu
  kini dihitung: `행복해`, `생각해`, `기억해`, `축하해`; `축하` dan
  `행복했어` pindah dari `korea-perlu-diperiksa.jsonl`), `korea-tahan-3.jsonl`
  (`야속한` → yasokan), `korea-pengembangan.jsonl` (catatan `못해`).
- **Set tahan 4 baru**: `tests/golden/korea-tahan-4.jsonl`, 38 baris sintetis
  bergaya lirik berisi `-해/-했어/-할래` dan 체언 `ㅎ`, acuan per pasal.
- **Ambang tidak diturunkan**: tetap 95/95 untuk semua set; `tahan4` 95/95.

| Set | Sebelum Opsi A | Sesudah Opsi A |
| --- | --- | --- |
| terpisah (22) | 100,0% baris · 100,0% kata | 100,0% · 100,0% |
| tahan (15) | 100,0% · 100,0% | 100,0% · 100,0% |
| tahan 2 (32) | 100,0% · 100,0% | 100,0% · 100,0% |
| tahan 3 (41) | 40/41 = 97,6% · 99,5% | 41/41 = 100,0% · 100,0% (acuan `야속한` diperbarui; set sudah dilihat) |
| tahan 4 (38, baru) | — | 35/38 → 37/38 → 38/38 = 100,0% · 100,0% (acuan salah tulis saya sendiri, dibetulkan dari pasal; lihat `SUMBER-GOLDEN-KOREA.md`) |
| modern | 43/44 = 97,7% · 98,9% (44 dihitung, 6 ragu) | 50/50 = 100,0% · 100,0% (50 dihitung, 2 ragu) |
| pengembangan (100) | 100,0% · 100,0% | 100,0% · 100,0% |

Rentang set modern setelah Opsi A (2 baris ragu tidak dihitung, total 52 baris,
108 kata): dihitung 50/50 baris (100,0%), 102/102 kata (100,0%); terburuk
50/52 = 96,2% baris, 102/108 = 94,4% kata; terbaik 52/52 = 100,0% baris,
108/108 = 100,0% kata.

Catatan kejujuran: baris `야속한` di tahan 3 sudah pernah dilihat sebelum
Opsi A; karena itu angka tahan 3 yang kembali 100% bukan pengukuran bersih
untuk aturan baru ini. Pengukuran bersihnya ada di set tahan 4 (38 baris
sintetis yang ditulis setelah kebijakan diputuskan). Set tahan 4 juga sempat
salah acuan sendiri (bukan mesin yang disetel): putaran pertama 35/38, putaran
kedua 37/38, putaran ketiga 38/38; rinciannya di
`docs/SUMBER-GOLDEN-KOREA.md` §3.
