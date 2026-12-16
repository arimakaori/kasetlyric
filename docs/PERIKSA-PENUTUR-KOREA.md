# Daftar Periksa Penutur Korea

Satu berkas untuk dibawa ke penutur asli. Bagian §0 mencatat keputusan kebijakan
`-해` yang sudah diterapkan; sisanya tempat mesin masih menggantung. Tidak ada
baris di sini yang dihitung sebagai benar di angka akurasi.

Jumlah: keputusan kebijakan `-해` (Opsi A, diterapkan) · 11 baris
ragu · 3 baris yang dulu dua-duanya salah · 6 koreksi acuan
emas · 96 selisih pembanding.

Kolom **Dipakai di lirik umum?** adalah perkiraan, bukan pengukuran lirik:
token Korea yang muncul ≥ 100 kali pada 50.000 kata teratas korpus subtitle
OpenSubtitles 2018 (FrequencyWords, MIT) ditandai "ya", sisanya "jarang".

## 0. Keputusan kebijakan `-해` (Opsi A, diterapkan 16 Desember 2026)

Bentuk **용언** `-해/-했/-하` setelah 받침 ㄱ/ㅂ/ㄷ-family mengaspirasikan `ㅎ`
menjadi 거센소리 dan ditulis **tanpa `h`** (`sijakae`, `gadeukae`,
`haengbokae`, `saenggakae`, `gieokae`, `daedapae`, `chukahae`). **체언** tetap
menulis `h` menurut klausa 다만 (`축하` chukha, `묵호` Mukho, `집현전`
Jiphyeonjeon). Latar lengkap dan kutipan pasalnya ada di
[`docs/KEBIJAKAN-KOREA-HA.md`](KEBIJAKAN-KOREA-HA.md).

| Contoh di lirik | Bacaan Opsi A (dipakai mesin) | Bacaan alternatif (tidak dipakai) | Dipakai di lirik umum? | Catatan |
| --- | --- | --- | --- | --- |
| 꽃향기 가득해 | gadeukae | gadeukhae | jarang | 용언 (가득하다); aspirasi ㄱ + ㅎ → ㅋ tanpa `h` |
| 나 지금 행복해 | haengbokae | haengbokhae | ya | 용언 (행복하다); aspirasi ㄱ + ㅎ → ㅋ tanpa `h` |
| 그냥 생각해 | saenggakae | saenggakhae | ya | 용언 (생각하다); aspirasi ㄱ + ㅎ → ㅋ tanpa `h` |
| 우리 다시 시작해 | sijakae | sijakhae | ya | 용언 (시작하다); aspirasi ㄱ + ㅎ → ㅋ tanpa `h` |
| 축하해 | chukahae | chukhahae | ya | 용언 (축하하다); `축하` → [추카] lalu `해` setelah vokal tetap `h` |

Catatan untuk penutur: `축하` (nomina) tetap **chukha** menurut klausa 다만,
sedangkan `축하해` (bentuk 용언) menjadi **chukahae**. `사랑해` tidak
terpengaruh karena 받침nya `ㅇ`; ia tetap **saranghae**. `못해` sudah
**motae** (ㅅ + ㅎ → ㅌ) dan tidak terpengaruh Opsi A.

## A. Baris ragu (tidak dihitung)

| Baris Korea | Bacaan sementara | Dipakai di lirik umum? | Sumber | Alasan keraguan |
| --- | --- | --- | --- | --- |
| 따뜻한 | ttatteutan | ya | — | [따뜨탄] per 표준 발음법 제12항 붙임 2; mesin sudah menulis ttatteutan. Acuan lama ttatteuthan keliru; baris tetap di daftar periksa sampai penutur mengonfirmasi. |
| 너의 | neoui | ya | — | Partikel 의: RR menulis ui, pelafalan [에]. Perlu keputusan gaya. |
| 몇 명 | myeot myeong | ya | — | Lintas kata mati menghasilkan myeot myeong; pelafalan [면명] butuh opsi lintas kata. |
| 김민준 | gimminjun | jarang | — | Nama diri: tidak ada logika nama; bacaan perlu override bila dipakai. |
| 이서연 | iseoyeon | jarang | — | Nama diri. |
| 박지훈 | bakjihun | jarang | — | Nama diri. |
| 끝나지 | kkeunnaji | ya | — | Nasalisasi ㄲ + ㄴ: [끈나지], belum diuji terhadap contoh resmi. |
| 한국 사람 | hanguk saram | ya | — | Lintas kata mati; pelafalan [한국싸람] tidak ditulis. |
| 떼를 지어 좇이는 바다는 어디 | ttereul jieo jojjineun badaneun eodi | ya | — | 좇이는 [조지] atau [조치]: bacaan ㄷ/ㅈ sebelum 이 belum dipastikan untuk kata ini. Sumber: 바다 — 김소월 (1921). |
| 인터넷에서 봤어 | inteonesseo bwasseo | ya | baris sintetis (kata serapan) | 인터넷에서 [인터네세서] atau [인터넷써서]? Dua bacaan terdengar. |
| 너 없인 못 살아 | neo eopsin mot sara | ya | baris sintetis (gaya lirik modern) | 못 살아 lintas kata: [모싸라] atau [몯싸라]? Bacaan belum pasti. |

## B. Baris yang dulu mesin dan pembanding sama-sama salah

| Baris Korea | Mesin sekarang | Pembanding | Acuan saya | Status |
| --- | --- | --- | --- | --- |
| 뒷문 밖에는 갈잎의 노래 | gallipui | garimui | gallipui | mesin sudah benar lewat override; pembanding salah dua kali (ㄴ/ㄹ dan 의) |
| 못잊어 생각이 나겠지요 | monnijeo | mosijeo | monnijeo | mesin sudah benar lewat override; pembanding melewatkan ㄴ 첨가 |
| 행복했어 | haengbokaesseo | haengbokhaeneo | haengbokaesseo | mesin sudah benar setelah Opsi A; pembanding melewatkan aturan |

Ketiganya sudah tidak menggantung: dua yang pertama beres setelah
`data/overrides-korea.json` diisi, dan `행복했어` beres setelah Opsi A (§0).

## C. Koreksi acuan emas saya

| Baris | Acuan saya sebelum | Acuan setelah | Dasar |
| --- | --- | --- | --- |
| 일백 번 고쳐 죽어 | gocheo | gochyeo | 고쳐 = 고치 + 어, 연음 ㅊ + 어 (제14항) |
| 넋이라도 | neoksiraedo | neoksirado | ㄳ + 이 → [넉씨] lalu 연음 (제14항) |
| 굽이굽이 | gubigungubi | gubigubi | 굽이 + 굽이, 받침 ㅂ + 이 → [구비] |
| 수석과 송죽이라 | seokgwa | suseokgwa | 수석 ditulis utuh; saya sempat menghapus su- |
| 한강수야 | hangansuya | hangangsuya | 한강 ditulis utuh; ㄴ 첨가 hanya pada pelafalan |
| 추풍낙엽에 | nagyeope | nagyeobe | 낙엽에 = 낙엽 + 에, ㅂ + 에 → [나겨베] |

Semuanya kesalahan tulis saya sendiri saat menyusun set tahan 3, bukan
kesalahan mesin, dan semuanya dibetulkan dari kaidah sebelum set itu dihitung.
Koreksi tahap 1 ada di `docs/SUMBER-GOLDEN-KOREA.md` §3.

## D. Selisih terhadap pembanding `@lazy-cjk/korean-romanize` 2.0.1

Pembanding hanya menerapkan sebagian aturan bunyi, jadi hampir semua baris di
bawah adalah pembanding yang melewatkan aturan, bukan mesin yang salah. Kolom
terakhir menyebut penilaian per baris; yang perlu perhatian penutur hanya baris
bertanda "mesin salah" atau "belum pasti". Tabel ini dihitung ulang setelah
Opsi A diterapkan, pada 7 berkas lama (272 → 271 baris setelah
`korea-perlu-diperiksa.jsonl` menyusut); `korea-tahan-4.jsonl` belum ikut
dibandingkan.

| Baris Korea | Mesin | Pembanding | Acuan | Penilaian |
| --- | --- | --- | --- | --- |
| 아침이 왔어 | achimi wasseo | achimi waneo | achimi wasseo | mesin = acuan; pembanding melewatkan aturan |
| 창밖에 비가 와 | changbakke biga wa | changbange biga wa | changbakke biga wa | mesin = acuan; pembanding melewatkan aturan |
| 밤새도록 걸었어 | bamsaedorok georeosseo | bamsaedorok georeoneo | bamsaedorok georeosseo | mesin = acuan; pembanding melewatkan aturan |
| 손끝이 떨려 | sonkkeuchi tteollyeo | sonkkeuni tteollyeo | sonkkeuchi tteollyeo | mesin = acuan; pembanding melewatkan aturan |
| 잊혀지지 않아 | ichyeojiji ana | ithyeojiji ana | ichyeojiji ana | mesin = acuan; pembanding melewatkan aturan |
| 끝이 없어 | kkeuchi eopseo | kkeuni eomeo | kkeuchi eopseo | mesin = acuan; pembanding melewatkan aturan |
| 여전히 같아 | yeojeonhi gata | yeojeonhi gana | yeojeonhi gata | mesin = acuan; pembanding melewatkan aturan |
| 열라는 콩팥은 왜 아니 열고 | yeollaneun kongpateun wae ani yeolgo | yeollaneun kongpaneun wae ani yeolgo | yeollaneun kongpateun wae ani yeolgo | mesin = acuan; pembanding melewatkan aturan |
| 정선의 구명은 무릉도원이 아니냐 | jeongseonui gumyeongeun mureungdowoni aninya | jeongseonui gumyeong eun mureungdowoni aninya | jeongseonui gumyeongeun mureungdowoni aninya | mesin = acuan; pembanding melewatkan aturan |
| 아우라지 뱃사공아 배 좀 건너 주게 | auraji baetsagonga bae jom geonneo juge | auraji baetsagong a bae jom geonneo juge | auraji baetsagonga bae jom geonneo juge | mesin = acuan; pembanding melewatkan aturan |
| 한 송이만 피어도 모두 따라 피네 | han songiman pieodo modu ttara pine | han song iman pieodo modu ttara pine | han songiman pieodo modu ttara pine | mesin = acuan; pembanding melewatkan aturan |
| 동해 물과 백두산이 마르고 닳도록 | donghae mulgwa baekdusani mareugo daltorok | donghae mulgwa baekdusani mareugo dalhdorok | donghae mulgwa baekdusani mareugo daltorok | mesin = acuan; pembanding melewatkan aturan |
| 바람 서리 불변함은 우리 기상일세 | baram seori bulbyeonhameun uri gisangilse | baram seori bulbyeonhameun uri gisang ilse | baram seori bulbyeonhameun uri gisangilse | mesin = acuan; pembanding melewatkan aturan |
| 가을 하늘 공활한데 높고 구름 없이 | gaeul haneul gonghwalhande nopgo gureum eopsi | gaeul haneul gonghwalhande nopgo gureum eomi | gaeul haneul gonghwalhande nopgo gureum eopsi | mesin = acuan; pembanding melewatkan aturan |
| 백골이 진토되어 넋이라도 있고 없고 | baekgori jintodoeeo neoksirado itgo eopgo | baekgori jintodwoeeo neongirado issgo eobsgo | baekgori jintodoeeo neoksirado itgo eopgo | mesin = acuan; pembanding melewatkan aturan |
| 임 향한 일편단심이야 가실 줄이 있으랴 | im hyanghan ilpyeondansimiya gasil juri isseurya | im hyanghan ilpyeondansimiya gasil juri ineurya | im hyanghan ilpyeondansimiya gasil juri isseurya | mesin = acuan; pembanding melewatkan aturan |
| 봄바람 이불 아래 서리서리 넣었다가 | bombaram ibul arae seoriseori neoeotdaga | bombaram ibul arae seoriseori neoheossdaga | bombaram ibul arae seoriseori neoeotdaga | mesin = acuan; pembanding melewatkan aturan |
| 명월이 만공산하니 쉬어 간들 어떠리 | myeongwori mangongsanhani swieo gandeul eotteori | myeong wori mangongsanhani swieo gandeul eotteori | myeongwori mangongsanhani swieo gandeul eotteori | mesin = acuan; pembanding melewatkan aturan |
| 삭풍은 나무 끝에 불고 | sakpungeun namu kkeute bulgo | sakpung eun namu kkeune bulgo | sakpungeun namu kkeute bulgo | mesin = acuan; pembanding melewatkan aturan |
| 명월은 눈 속에 찬데 | myeongworeun nun soge chande | myeong woreun nun soge chande | myeongworeun nun soge chande | mesin = acuan; pembanding melewatkan aturan |
| 긴 파람 큰 한 소리에 거칠 것이 없어라 | gin param keun han sorie geochil geosi eopseora | gin param keun han sorie geochil geosi eomeora | gin param keun han sorie geochil geosi eopseora | mesin = acuan; pembanding melewatkan aturan |
| 한산섬 달 밝은 밤에 수루에 혼자 앉아 | hansanseom dal balgeun bame surue honja anja | hansanseom dal balgeun bame surue honja ana | hansanseom dal balgeun bame surue honja anja | mesin = acuan; pembanding melewatkan aturan |
| 큰 칼 옆에 차고 깊은 시름 하는 적에 | keun kal yeope chago gipeun sireum haneun jeoge | keun kal yeome chago gimeun sireum haneun jeoge | keun kal yeope chago gipeun sireum haneun jeoge | mesin = acuan; pembanding melewatkan aturan |
| 두어라 이 다섯 밖에 또 더하여 무엇하리 | dueora i daseot bakke tto deohayeo mueotari | dueora i daseot bange tto deohayeo mueothari | dueora i daseot bakke tto deohayeo mueotari | mesin = acuan; pembanding melewatkan aturan |
| 천리에 외로운 꿈만 오락가락 하노라 | cheollie oeroun kkumman orakgarak hanora | cheollie woeroun kkumman orakgarak hanora | cheollie oeroun kkumman orakgarak hanora | mesin = acuan; pembanding melewatkan aturan |
| 님은 갔습니다 | nimeun gatseumnida | nimeun gassseumnida | nimeun gatseumnida | mesin = acuan; pembanding melewatkan aturan |
| 아아 사랑하는 나의 님은 갔습니다 | aa saranghaneun naui nimeun gatseumnida | aa saranghaneun naui nimeun gassseumnida | aa saranghaneun naui nimeun gatseumnida | mesin = acuan; pembanding melewatkan aturan |
| 푸른 산빛을 깨치고 단풍나무 숲을 향하여 | pureun sanbicheul kkaechigo danpungnamu supeul hyanghayeo | pureun sanbicheul kkaechigo danpungnamu sumeul hyanghayeo | pureun sanbicheul kkaechigo danpungnamu supeul hyanghayeo | mesin = acuan; pembanding melewatkan aturan |
| 난 작은 길을 걸어서 차마 떨치고 갔습니다 | nan jageun gireul georeoseo chama tteolchigo gatseumnida | nan jageun gireul georeoseo chama tteolchigo gassseumnida | nan jageun gireul georeoseo chama tteolchigo gatseumnida | mesin = acuan; pembanding melewatkan aturan |
| 아아 님은 갔지마는 나는 님을 보내지 아니하였습니다 | aa nimeun gatjimaneun naneun nimeul bonaeji anihayeotseumnida | aa nimeun gassjimaneun naneun nimeul bonaeji anihayeossseumnida | aa nimeun gatjimaneun naneun nimeul bonaeji anihayeotseumnida | mesin = acuan; pembanding melewatkan aturan |
| 사랑의 노래는 님의 침묵을 휩싸고 돕니다 | sarangui noraeneun nimui chimmugeul hwipssago domnida | sarang ui noraeneun nimui chimmugeul hwipssago domnida | sarangui noraeneun nimui chimmugeul hwipssago domnida | mesin = acuan; pembanding melewatkan aturan |
| 지화자 좋다 저기 농부들 | jihwaja jota jeogi nongbudeul | jihwaja jotda jeogi nongbudeul | jihwaja jota jeogi nongbudeul | mesin = acuan; pembanding melewatkan aturan |
| 풍년이 왔다고 노래를 하네 | pungnyeoni watdago noraereul hane | pungnyeoni wassdago noraereul hane | pungnyeoni watdago noraereul hane | mesin = acuan; pembanding melewatkan aturan |
| 한 많은 이 세상 야속한 님아 | han maneun i sesang yasokan nima | han maneun i sesang yasokhan nima | han maneun i sesang yasokan nima | mesin = acuan; pembanding melewatkan aturan |
| 정을 두고 몸만 가니 눈물이 나네 | jeongeul dugo momman gani nunmuri nane | jeong eul dugo momman gani nunmuri nane | jeongeul dugo momman gani nunmuri nane | mesin = acuan; pembanding melewatkan aturan |
| 태평성대 좋은 세상에 | taepyeongseongdae joeun sesange | taepyeongseongdae joheun sesang e | taepyeongseongdae joeun sesange | mesin = acuan; pembanding melewatkan aturan |
| 보고 싶어 | bogo sipeo | bogo simeo | bogo sipeo | mesin = acuan; pembanding melewatkan aturan |
| 시간이 없어 | sigani eopseo | sigani eomeo | sigani eopseo | mesin = acuan; pembanding melewatkan aturan |
| 밤이 깊었어 | bami gipeosseo | bami gimeoneo | bami gipeosseo | mesin = acuan; pembanding melewatkan aturan |
| 꽃이 피었어 | kkochi pieosseo | kkochi pieoneo | kkochi pieosseo | mesin = acuan; pembanding melewatkan aturan |
| 좋아 | joa | joha | joa | mesin = acuan; pembanding melewatkan aturan |
| 앉아 | anja | ana | anja | mesin = acuan; pembanding melewatkan aturan |
| 없어 | eopseo | eomeo | eopseo | mesin = acuan; pembanding melewatkan aturan |
| 값 | gap | gabs | gap | mesin = acuan; pembanding melewatkan aturan |
| 밖에 | bakke | bange | bakke | mesin = acuan; pembanding melewatkan aturan |
| 앞에 | ape | ame | ape | mesin = acuan; pembanding melewatkan aturan |
| 굳이 | guji | gudi | guji | mesin = acuan; pembanding melewatkan aturan |
| 같이 | gachi | gani | gachi | mesin = acuan; pembanding melewatkan aturan |
| 해돋이 | haedoji | haedodi | haedoji | mesin = acuan; pembanding melewatkan aturan |
| 청천하늘엔 잔 별도 많고 | cheongcheonhaneuren jan byeoldo manko | cheongcheonhaneuren jan byeoldo mango | cheongcheonhaneuren jan byeoldo manko | mesin = acuan; pembanding melewatkan aturan |
| 우리네 가슴엔 꿈도 많다 | urine gaseumen kkumdo manta | urine gaseumen kkumdo manda | urine gaseumen kkumdo manta | mesin = acuan; pembanding melewatkan aturan |
| 말없이 고이 보내드리오리다 | mareopsi goi bonaedeuriorida | mareomi goi bonaedeuriorida | mareopsi goi bonaedeuriorida | mesin = acuan; pembanding melewatkan aturan |
| 놓인 그 꽃을 | noin geu kkocheul | nohin geu kkocheul | noin geu kkocheul | mesin = acuan; pembanding melewatkan aturan |
| 갈 봄 여름없이 | gal bom yeoreumeopsi | gal bom yeoreumeomi | gal bom yeoreumeopsi | mesin = acuan; pembanding melewatkan aturan |
| 꽃이 좋아 | kkochi joa | kkochi joha | kkochi joa | mesin = acuan; pembanding melewatkan aturan |
| 고기잡이꾼들이 배위에 앉아 | gogijabikkundeuri baewie anja | gogijabikkundeuri baewie ana | gogijabikkundeuri baewie anja | mesin = acuan; pembanding melewatkan aturan |
| 파랗게 조히 물든 남빛 하늘에 | parake johi muldeun nambit haneure | paratge johi muldeun nambit haneure | parake johi muldeun nambit haneure | mesin = acuan; pembanding melewatkan aturan |
| 가고싶은 그립은 바다는 어디 | gagosipeun geuribeun badaneun eodi | gagosimeun geuribeun badaneun eodi | gagosipeun geuribeun badaneun eodi | mesin = acuan; pembanding melewatkan aturan |
| 정든 임이 오시는데 인사를 못해 | jeongdeun imi osineunde insareul motae | jeongdeun imi osineunde insareul mothae | jeongdeun imi osineunde insareul motae | mesin = acuan; pembanding melewatkan aturan |
| 뒷문 밖에는 갈잎의 노래 | dwinmun bakkeneun gallipui norae | dwinmun bangeneun garimui norae | dwinmun bakkeneun gallipui norae | mesin = acuan; pembanding melewatkan aturan |
| 못잊어 생각이 나겠지요 | monnijeo saenggagi nagetjiyo | mosijeo saenggagi nagessjiyo | monnijeo saenggagi nagetjiyo | mesin = acuan; pembanding melewatkan aturan |
| 사노라면 잊힐 날 있으리다 | sanoramyeon ichil nal isseurida | sanoramyeon ithil nal ineurida | sanoramyeon ichil nal isseurida | mesin = acuan; pembanding melewatkan aturan |
| 한점 부끄럼이 없기를, | hanjeom bukkeureomi eopgireul | hanjeom bukkeureomi eobsgireul | hanjeom bukkeureomi eopgireul | mesin = acuan; pembanding melewatkan aturan |
| 나는 괴로워했다. | naneun goerowohaetda | naneun gwoerowohaessda | naneun goerowohaetda | mesin = acuan; pembanding melewatkan aturan |
| 걸어가야겠다. | georeogayagetda | georeogayagessda | georeogayagetda | mesin = acuan; pembanding melewatkan aturan |
| 못해도 사랑해 | motaedo saranghae | mothaedo saranghae | motaedo saranghae | mesin = acuan; pembanding melewatkan aturan |
| 못한 말만 쌓여 가 | motan malman ssayeo ga | mothan malman ssahyeo ga | motan malman ssayeo ga | mesin = acuan; pembanding melewatkan aturan |
| 못했습니다 | motaetseumnida | mothaessseumnida | motaetseumnida | mesin = acuan; pembanding melewatkan aturan |
| 못하면 울어 | motamyeon ureo | mothamyeon ureo | motamyeon ureo | mesin = acuan; pembanding melewatkan aturan |
| 좋아 죽겠어 | joa jukgesseo | joha jukgeneo | joa jukgesseo | mesin = acuan; pembanding melewatkan aturan |
| 싫어 | sireo | silheo | sireo | mesin = acuan; pembanding melewatkan aturan |
| 싫다는 말 대신 | siltaneun mal daesin | silhdaneun mal daesin | siltaneun mal daesin | mesin = acuan; pembanding melewatkan aturan |
| 꽃잎처럼 흩어져 | kkonnipcheoreom heuteojyeo | kkochipcheoreom heuneojyeo | kkonnipcheoreom heuteojyeo | mesin = acuan; pembanding melewatkan aturan |
| 꽃향기 가득해 | kkotyanggi gadeukae | kkothyanggi gadeukhae | kkotyanggi gadeukae | mesin = acuan; pembanding melewatkan aturan |
| 낮보다 밤이 좋아 | natboda bami joa | natboda bami joha | natboda bami joa | mesin = acuan; pembanding melewatkan aturan |
| 옷이 젖었어 | osi jeojeosseo | osi jeojeoneo | osi jeojeosseo | mesin = acuan; pembanding melewatkan aturan |
| 숱한 날들 | sutan naldeul | suthan naldeul | sutan naldeul | mesin = acuan; pembanding melewatkan aturan |
| 못해 | motae | mothae | motae | mesin = acuan; pembanding melewatkan aturan |
| 같이 걸을래 | gachi georeullae | gani georeullae | gachi georeullae | mesin = acuan; pembanding melewatkan aturan |
| 해돋이 보러 가 | haedoji boreo ga | haedodi boreo ga | haedoji boreo ga | mesin = acuan; pembanding melewatkan aturan |
| 굳이 그럴래 | guji geureollae | gudi geureollae | guji geureollae | mesin = acuan; pembanding melewatkan aturan |
| 밭이랑 논이랑 | bachirang nonirang | banirang nonirang | bachirang nonirang | mesin = acuan; pembanding melewatkan aturan |
| 눈물이 났어 | nunmuri nasseo | nunmuri naneo | nunmuri nasseo | mesin = acuan; pembanding melewatkan aturan |
| 셀카 찍었어 | selka jjigeosseo | selka jjigeoneo | selka jjigeosseo | mesin = acuan; pembanding melewatkan aturan |
| DM 보냈어 | dm bonaesseo | dm bonaeneo | DM bonaesseo | mesin = acuan; pembanding melewatkan aturan |
| 보고 싶어 | bogo sipeo | bogo simeo | bogo sipeo | mesin = acuan; pembanding melewatkan aturan |
| 우리 다시 시작해 | uri dasi sijakae | uri dasi sijakhae | uri dasi sijakae | mesin = acuan; pembanding melewatkan aturan |
| 네가 보고 싶어 | nega bogo sipeo | nega bogo simeo | nega bogo sipeo | mesin = acuan; pembanding melewatkan aturan |
| 나 지금 행복해 | na jigeum haengbokae | na jigeum haengbokhae | na jigeum haengbokae | mesin = acuan; pembanding melewatkan aturan |
| 그냥 생각해 | geunyang saenggakae | geunyang saenggakhae | geunyang saenggakae | mesin = acuan; pembanding melewatkan aturan |
| 기억해 | gieokae | gieokhae | gieokae | mesin = acuan; pembanding melewatkan aturan |
| 축하해 | chukahae | chukhahae | chukahae | mesin = acuan; pembanding melewatkan aturan |
| 행복했어 | haengbokaesseo | haengbokhaeneo | haengbokaesseo | mesin = acuan; pembanding melewatkan aturan |
| 인터넷에서 봤어 | inteoneseseo bwasseo | inteoneseseo bwaneo | inteonesseo bwasseo | belum pasti; ada di §A |
| 너 없인 못 살아 | neo eopsin mot sara | neo eomin mot sara | neo eopsin mot sara | belum pasti; ada di §A |
| 따뜻한 | ttatteutan | ttatteuthan | ttatteutan | mesin = acuan; pembanding melewatkan aturan |
