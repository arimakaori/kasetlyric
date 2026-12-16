# AKURASI MANDARIN — KasetLyric

> Dibuat otomatis oleh `npm run evaluasi`. Jangan disunting tangan.

## Cara membaca angka ini

Romanisasi Mandarin di sini adalah **Hanyu Pinyin** daratan, angka nada asli,
dengan sandhi 一/不 **tidak** ditulis (GB/T 16159-2012 §6.5.2). Sandhi nada
ketiga tidak pernah ditulis.

Lima angka dilaporkan dan artinya berbeda:

- **baris** — keluaran sama setelah normalisasi, spasi kata dihitung.
- **longgar** — sama setelah spasi dibuang. Ini bacaan tanpa hukuman pemisahan kata.
- **suku** — posisi suku kata dibandingkan satu per satu. Metrik bacaan paling ketat.
- **kata** — token per spasi dibandingkan per posisi. Ini yang mengukur pemisahan kata.
- **ketat** — keluaran mentah sama persis, termasuk huruf besar dan apostrof.

Ambang CI memakai **longgar** dan **suku**, bukan baris. Alasannya nyata dan
terukur: acuan golden memakai pembagian kata 正词法 (动宾, 主谓, 数量 dipisah,
mis. 回家 → huí jiā), sedangkan mesin memakai batas entri kamus CC-CEDICT
(回家 satu entri → huíjiā). Keduanya terbaca sama; yang berbeda hanya spasi.
Jumlah baris yang **hanya** berbeda spasi dicatat di tiap ringkasan set.

Pemisahan suku kata memakai daftar suku kata dari data kamus, bukan pola huruf,
jadi `xian` tidak pernah dipecah menjadi `xi`+`an`.

## Ringkasan

| Metrik | Terpisah (20) | Tahan (24) | Tahan 2 (22) | Modern (24) | Pengembangan (24) |
| --- | --- | --- | --- | --- | --- |
| Baris (spasi) | 75.0% | 50.0% | 40.9% |
| Baris (longgar) | 95.0% | 91.7% | 95.5% |
| Suku kata | 99.2% | 98.5% | 99.3% |
| Kata | 84.4% | 68.8% | 58.5% |
| Persis mentah | 75.0% | 50.0% | 40.9% |

Ambang CI (diisi tangan, lihat `tests/golden/mandarin-ambang.json`):
terpisah **70%** baris · **90%** longgar · **97%** suku;
tahan **88%** longgar · **97%** suku;
tahan 2 **88%** longgar · **97%** suku;
modern **88%** longgar · **97%** suku.
Set tahan tidak dipakai menyetel aturan; kegagalannya dilaporkan apa adanya.

## Ukuran dan bentuk data

Data dibangun `scripts/siapkan-data-mandarin.mjs` dari Unihan `kMandarin` +
`kSimplifiedVariant` dan CC-CEDICT, lalu di-commit di
`public/data-mandarin/pinyin.json`. Skrip itu **tidak** dijalankan `build`
maupun `pages.yml`, jadi build produksi tidak bergantung pada jaringan.
Bentuknya: satu daftar suku kata yang diintern, lalu `kata`, `aksara`, `peta`,
dan `kecuali` sebagai teks berindeks. Ukuran dan rincian ada di
`docs/SUMBER-GOLDEN-MANDARIN.md`.

### Set terpisah — 20 baris dihitung

- Baris (spasi dipertahankan): 75.0% (15/20)
- Baris (spasi dibuang): 95.0% (19/20)
- Suku kata: 99.2% (122/123)
- Kata: 84.4% (76/90)
- Persis mentah (kapital, apostrof): 75.0% (15/20)
- Baris yang hanya berbeda pembagian kata: 4

### Set tahan — 24 baris dihitung

- Baris (spasi dipertahankan): 50.0% (12/24)
- Baris (spasi dibuang): 91.7% (22/24)
- Suku kata: 98.5% (131/133)
- Kata: 68.8% (75/109)
- Persis mentah (kapital, apostrof): 50.0% (12/24)
- Baris yang hanya berbeda pembagian kata: 10

### Set tahan 2 — 22 baris dihitung

- Baris (spasi dipertahankan): 40.9% (9/22)
- Baris (spasi dibuang): 95.5% (21/22)
- Suku kata: 99.3% (133/134)
- Kata: 58.5% (72/123)
- Persis mentah (kapital, apostrof): 40.9% (9/22)
- Baris yang hanya berbeda pembagian kata: 12

### Set pengembangan — 24 baris dihitung

- Baris (spasi dipertahankan): 95.8% (23/24)
- Baris (spasi dibuang): 100.0% (24/24)
- Suku kata: 100.0% (115/115)
- Kata: 97.6% (80/82)
- Persis mentah (kapital, apostrof): 91.7% (22/24)
- Baris yang hanya berbeda pembagian kata: 1

### Set gaya modern — 24 baris dihitung

- Baris (spasi dipertahankan): 70.8% (17/24)
- Baris (spasi dibuang): 95.8% (23/24)
- Suku kata: 99.4% (168/169)
- Kata: 80.0% (108/135)
- Persis mentah (kapital, apostrof): 70.8% (17/24)
- Baris yang hanya berbeda pembagian kata: 6

## Baris set terpisah yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 時間過得真快 | shíjiān guò de zhēn kuài | shíjiān guòdé zhēn kuài | 5/6 | tidak |
| 我看著窗外的雨 | wǒ kànzhe chuāngwài de yǔ | wǒ kànzhe chuāng wài de yǔ | 7/7 | ya |
| 這本書很有意思 | zhè běn shū hěn yǒu yìsi | zhè běn shū hěn yǒuyìsi | 7/7 | ya |
| 月亮升起來了 | yuèliang shēng qǐlái le | yuèliang shēngqǐ lái le | 6/6 | ya |
| 我們的夢不會結束 | wǒmen de mèng bù huì jiéshù | wǒmen de mèng bùhuì jiéshù | 8/8 | ya |

## Baris set tahan yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 低頭思故鄉 | dī tóu sī gùxiāng | dītóu sī gùxiāng | 5/5 | ya |
| 春眠不覺曉 | chūn mián bù jué xiǎo | chūn mián bùjué xiǎo | 5/5 | ya |
| 花落知多少 | huā luò zhī duōshao | huā luò zhī duōshǎo | 4/5 | tidak |
| 白日依山盡 | bái rì yī shān jìn | báirì yī shān jìn | 5/5 | ya |
| 更上一層樓 | gèng shàng yī céng lóu | gèngshàngyīcénglóu | 5/5 | ya |
| 他把伞借给我 | tā bǎ sǎn jiè gěi wǒ | tā bǎ sǎn jiègěi wǒ | 6/6 | ya |
| 我不喜欢下雨天 | wǒ bù xǐhuan xià yǔ tiān | wǒ bù xǐhuan xiàyǔ tiān | 7/7 | ya |
| 请你再唱一遍 | qǐng nǐ zài chàng yī biàn | qǐng nǐ zài chàng yībiàn | 6/6 | ya |
| 这条路通向海边 | zhè tiáo lù tōng xiàng hǎibiān | zhè tiáo lù tōngxiàng hǎibiān | 7/7 | ya |
| 他喜歡看書 | tā xǐhuan kàn shū | tā xǐhuan kànshū | 5/5 | ya |
| 我們明天見 | wǒmen míngtiān jiàn | wǒmen míngtiānjiàn | 5/5 | ya |
| 我已經吃過了 | wǒ yǐjīng chīguo le | wǒ yǐjīng chīguò le | 5/6 | tidak |

## Baris set tahan 2 yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 空山不見人 | kōng shān bù jiàn rén | kōng shān bùjiàn rén | 5/5 | ya |
| 但聞人語響 | dàn wén rén yǔ xiǎng | dàn wénrén yǔ xiǎng | 5/5 | ya |
| 移舟泊煙渚 | yí zhōu bó yān zhǔ | yí zhōu pō yān zhǔ | 4/5 | tidak |
| 日暮客愁新 | rì mù kè chóu xīn | rìmù kè chóu xīn | 5/5 | ya |
| 江清月近人 | jiāng qīng yuè jìn rén | jiāng qīng yuè jìnrén | 5/5 | ya |
| 國破山河在 | guó pò shān hé zài | guó pò shānhé zài | 5/5 | ya |
| 城春草木深 | chéng chūn cǎo mù shēn | chéng chūn cǎomù shēn | 5/5 | ya |
| 明月幾時有 | míng yuè jǐ shí yǒu | míngyuè jǐshí yǒu | 5/5 | ya |
| 但願人長久 | dàn yuàn rén cháng jiǔ | dànyuàn rén chángjiǔ | 5/5 | ya |
| 紅豆生南國 | hóng dòu shēng nán guó | hóngdòu shēng nán guó | 5/5 | ya |
| 月落烏啼霜滿天 | yuè luò wū tí shuāng mǎn tiān | yuè luò wū tí shuāng mǎntiān | 7/7 | ya |
| 黃河遠上白雲間 | huáng hé yuǎn shàng bái yún jiān | huánghé yuǎn shàng báiyún jiān | 7/7 | ya |
| 昨夜雨疏風驟 | zuó yè yǔ shū fēng zhòu | zuóyè yǔ shū fēng zhòu | 6/6 | ya |

## Baris gaya modern yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 时间停在你说再见的那天 | shíjiān tíng zài nǐ shuō zàijiàn de nà tiān | shíjiān tíng zài nǐ shuō zàijiàn de nàtiān | 11/11 | ya |
| 一个人走了很久 | yī ge rén zǒule hěn jiǔ | yīgèrén zǒu le hěn jiǔ | 6/7 | tidak |
| 天亮了梦醒了 | tiān liàng le mèng xǐng le | tiānliàng le mèng xǐng le | 6/6 | ya |
| 回家吧 | huí jiā ba | huíjiā ba | 3/3 | ya |
| 我等你到天亮 | wǒ děng nǐ dào tiān liàng | wǒděng nǐ dào tiānliàng | 6/6 | ya |
| 这就是我们的故事 | zhè jiùshì wǒmen de gùshì | zhèjiù shì wǒmen de gùshì | 8/8 | ya |
| 音乐响起来的时候 | yīnyuè xiǎng qǐlái de shíhou | yīnyuè xiǎngqǐ lái de shíhou | 8/8 | ya |

## Baris set pengembangan yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 重新开始 | chóngxīn kāishǐ | chóngxīnkāishǐ | 4/4 | ya |

## Perlu diperiksa manusia (tidak dihitung)

| Baris Han | Bacaan sementara | Sumber | Alasan |
| --- | --- | --- | --- |
| 月光落在水面上 | yuèguāng luò zài shuǐmiàn shang | baris sintetis (perlu diperiksa) | 上 sebagai posposisi lokatif: nada netral (shang) atau nada penuh (shàng)? Kebijakan belum diputuskan. |
| 舍不得说再见 | shěbude shuō zàijiàn | baris sintetis (perlu diperiksa) | 舍不得: 得 netral (de) atau nada netral penuh? Kamus berbeda pada penulisan 不得 di kata ini. |
| 薄雾里的灯光 | bówù lǐ de dēngguāng | baris sintetis (perlu diperiksa) | 薄 bó (sastra) vs báo (percakapan); Wiktionary menandai bó/báo sebagai standar daratan dan Taiwan, báo sebagai varian Taiwan. |
| 血液在燃烧 | xuèyè zài ránshāo | baris sintetis (perlu diperiksa) | 血 xuè (standar daratan) vs xiě (percakapan, standar Taiwan menurut Wiktionary). Mesin memakai daratan. |
| 谁还记得那年 | shéi hái jìde nà nián | baris sintetis (perlu diperiksa) | 谁 shéi vs shuí: keduanya baku; pilihan perlu diputuskan sebagai kebijakan. |
| 他慢慢地闭上眼睛 | tā mànman de bìshang yǎnjing | baris sintetis (perlu diperiksa) | 慢慢 (mànman atau màn màn?), 上 pada 闭上 (shang netral?), 睛 pada 眼睛 (jing netral). Tiga ketidakpastian dalam satu baris. |
| 疑是地上霜 | yí shì dìshàng shuāng | 李白《靜夜思》, zh.wikisource (domain publik) | Deklamasi klasik biasanya memberi 上 nada penuh (shàng); bacaan modern netral (shang). Kebijakan belum diputuskan. |
| 一行白鷺上青天 | yī háng bái lù shàng qīng tiān | 杜甫《絕句》, zh.wikisource (domain publik) | 行 háng 'baris' vs xíng 'berjalan'; 一 ditulis nada asli menurut kebijakan, sandhi yì tidak ditulis. |
