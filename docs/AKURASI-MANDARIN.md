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

**Akurasi bacaan (suku kata) bukan akurasi ejaan spasi pinyin resmi.** Metrik
suku kata dan longgar mengukur bacaan; metrik baris ikut menghukum kebijakan
pemisahan kata. Tidak ada angka 100% dari set yang dipakai menyetel mesin yang
dikutip sebagai akurasi independen.

## Status set

| Set | Status | Catatan |
| --- | --- | --- |
| terpisah | ambang CI | ditulis dari aturan sebelum mesin ada |
| tahan | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu aturan 多少 dan lain-lain |
| tahan 2 | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu 泊 dan lain-lain |
| tahan 3 | bukan independen | di-commit sebelum perbaikan, tetapi beberapa aturan Tahap 2 dipicu kegagalannya |
| tahan 4 | **independen** | ditulis dan di-commit sebelum diukur; tidak menyetel mesin |
| modern | **sudah dipakai menyetel (bukan independen)** | kegagalannya memicu 过/个 dan lain-lain |
| pengembangan | sudah dipakai menyetel | optimistis |
| sampel lirik dev | sudah dipakai menyetel (bukan independen) | 220 baris lirik nyata, hanya kategori yang dilaporkan |

## Sebelum dan sesudah perbaikan aturan

| Set (baris) | Metrik | Sebelum perbaikan | Sesudah |
| --- | --- | --- | --- |
| tahan (24) | baris / longgar / suku | 50,0% / 91,7% / 98,5% | 58.3% / 100.0% / 100.0% |
| tahan 2 (22) | baris / longgar / suku | 40,9% / 95,5% / 99,3% | 45.5% / 100.0% / 100.0% |
| modern (24) | baris / longgar / suku | 70,8% / 95,8% / 99,4% | 70.8% / 100.0% / 100.0% |
| tahan 3 (42) | baris / longgar / suku | 26,2% / 66,7% / 94,4% (ade9bd0) | 40.5% / 90.5% / 98.8% |

Sampel lirik dev: 21 baris / 19 posisi selisih sebelum perbaikan, 16 posisi
sesudah perbaikan. Angka sebelum perbaikan tahan, tahan 2, dan modern berasal
dari catatan ambang Tahap 1; angka tahan 3 sebelum berasal dari pengukuran mesin
di commit ade9bd0 (sebelum e48a63f).

## Ringkasan

| Metrik | Terpisah (20) | Tahan (24) | Tahan 2 (22) | Tahan 3 (42) | Tahan 4 (56) | Modern (24) | Pengembangan (24) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Baris (spasi) | 80.0% | 58.3% | 45.5% | 40.5% | 58.9% | 70.8% | 95.8% |
| Baris (longgar) | 100.0% | 100.0% | 100.0% | 90.5% | 92.9% | 100.0% | 100.0% |
| Suku kata | 100.0% | 100.0% | 100.0% | 98.8% | 98.6% | 100.0% | 100.0% |
| Kata | 88.9% | 70.6% | 59.3% | 62.3% | 72.8% | 80.0% | 97.6% |
| Persis mentah | 80.0% | 58.3% | 45.5% | 40.5% | 58.9% | 70.8% | 91.7% |

Ambang CI (diisi tangan, lihat `tests/golden/mandarin-ambang.json`):
terpisah **70%** baris · **90%** longgar · **97%** suku;
tahan **88%** longgar · **97%** suku;
tahan 2 **88%** longgar · **97%** suku;
tahan 3 **88%** longgar · **97%** suku;
modern **88%** longgar · **97%** suku.
Tahan 4 diukur tanpa ambang CI dan tanpa menyetel aturan: ia pengukuran independen.
Tahan, tahan 2, modern, dan sampel lirik dev **sudah dipakai menyetel (bukan
independen)**; kegagalannya memicu aturan Tahap 2 lalu angkanya naik menjadi
100%. Tahan 3 ditulis dan di-commit sebelum perbaikan (`ade9bd0`), tetapi beberapa
aturan e48a63f dipicu kegagalannya, jadi ia juga bukan pengukuran independen penuh.

## Ukuran dan bentuk data

Data dibangun `scripts/siapkan-data-mandarin.mjs` dari Unihan `kMandarin` +
`kSimplifiedVariant` dan CC-CEDICT, lalu di-commit di
`public/data-mandarin/pinyin.json`. Skrip itu **tidak** dijalankan `build`
maupun `pages.yml`, jadi build produksi tidak bergantung pada jaringan.
Bentuknya: satu daftar suku kata yang diintern, lalu `kata`, `aksara`, `peta`,
dan `kecuali` sebagai teks berindeks. Ukuran dan rincian ada di
`docs/SUMBER-GOLDEN-MANDARIN.md`.

### Set terpisah — 20 baris dihitung

- Baris (spasi dipertahankan): 80.0% (16/20)
- Baris (spasi dibuang): 100.0% (20/20)
- Suku kata: 100.0% (123/123)
- Kata: 88.9% (80/90)
- Persis mentah (kapital, apostrof): 80.0% (16/20)
- Baris yang hanya berbeda pembagian kata: 4

### Set tahan — 24 baris dihitung

- Baris (spasi dipertahankan): 58.3% (14/24)
- Baris (spasi dibuang): 100.0% (24/24)
- Suku kata: 100.0% (133/133)
- Kata: 70.6% (77/109)
- Persis mentah (kapital, apostrof): 58.3% (14/24)
- Baris yang hanya berbeda pembagian kata: 10

### Set tahan 2 — 22 baris dihitung

- Baris (spasi dipertahankan): 45.5% (10/22)
- Baris (spasi dibuang): 100.0% (22/22)
- Suku kata: 100.0% (134/134)
- Kata: 59.3% (73/123)
- Persis mentah (kapital, apostrof): 45.5% (10/22)
- Baris yang hanya berbeda pembagian kata: 12

### Set tahan 3 — 42 baris dihitung

- Baris (spasi dipertahankan): 40.5% (17/42)
- Baris (spasi dibuang): 90.5% (38/42)
- Suku kata: 98.8% (316/320)
- Kata: 62.3% (154/247)
- Persis mentah (kapital, apostrof): 40.5% (17/42)
- Baris yang hanya berbeda pembagian kata: 21

### Set tahan 4 — 56 baris dihitung

- Baris (spasi dipertahankan): 58.9% (33/56)
- Baris (spasi dibuang): 92.9% (52/56)
- Suku kata: 98.6% (415/421)
- Kata: 72.8% (238/327)
- Persis mentah (kapital, apostrof): 58.9% (33/56)
- Baris yang hanya berbeda pembagian kata: 19

### Set tahan 4 — klasik (24 baris)

- Baris (spasi dipertahankan): 33.3% (8/24)
- Baris (spasi dibuang / longgar): 100.0% (24/24)
- Suku kata: 100.0% (144/144)
- Baris yang hanya berbeda pembagian kata: 16

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 日照香炉生紫烟 | rì zhào xiānglú shēng zǐyān | rìzhào xiānglú shēng zǐ yān | 7/7 | ya |
| 遥看瀑布挂前川 | yáo kàn pùbù guà qiánchuān | yáo kàn pùbù guà qián chuān | 7/7 | ya |
| 飞流直下三千尺 | fēiliú zhí xià sānqiān chǐ | fēi liú zhí xià sān qiān chǐ | 7/7 | ya |
| 空山不见人 | kōng shān bù jiàn rén | kōng shān bùjiàn rén | 5/5 | ya |
| 但闻人语响 | dàn wén rén yǔ xiǎng | dàn wénrén yǔ xiǎng | 5/5 | ya |
| 返景入深林 | fǎn jǐng rù shēnlín | fǎn jǐng rù shēn lín | 5/5 | ya |
| 日暮客愁新 | rì mù kè chóu xīn | rìmù kè chóu xīn | 5/5 | ya |
| 江清月近人 | jiāng qīng yuè jìn rén | jiāng qīng yuè jìnrén | 5/5 | ya |
| 月落烏啼霜滿天 | yuè luò wū tí shuāng mǎn tiān | yuè luò wū tí shuāng mǎntiān | 7/7 | ya |
| 江楓漁火對愁眠 | jiāng fēng yúhuǒ duì chóu mián | jiāng fēng yú huǒ duì chóu mián | 7/7 | ya |
| 姑蘇城外寒山寺 | gūsū chéngwài hánshān sì | gūsū chéngwài hán shān sì | 7/7 | ya |
| 夜半鐘聲到客船 | yè bàn zhōngshēng dào kè chuán | yèbàn zhōngshēng dào kèchuán | 7/7 | ya |
| 千山鳥飛絕 | qiān shān niǎo fēi jué | qiānshān niǎo fēi jué | 5/5 | ya |
| 碧玉妝成一樹高 | bìyù zhuāngchéng yī shù gāo | bìyù zhuāng chéng yī shù gāo | 7/7 | ya |
| 不知細葉誰裁出 | bù zhī xì yè shéi cái chū | bùzhī xì yè shéi cái chū | 7/7 | ya |
| 二月春風似剪刀 | èr yuè chūn fēng sì jiǎndāo | èryuè chūnfēng sì jiǎndāo | 7/7 | ya |

### Set tahan 4 — modern (32 baris)

- Baris (spasi dipertahankan): 78.1% (25/32)
- Baris (spasi dibuang / longgar): 87.5% (28/32)
- Suku kata: 97.8% (271/277)
- Baris yang hanya berbeda pembagian kata: 3

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 那首歌你听过多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 别难过一切都会好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我记得那天下着大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |
| 那首歌你聽過多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 別難過一切都會好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我記得那天下著大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |
| 外面下著小雨我們回家吧 | wàimiàn xiàzhe xiǎoyǔ wǒmen huí jiā ba | wàimiàn xiàzhe xiǎoyǔ wǒmen huíjiā ba | 11/11 | ya |

### Set tahan 4 — klasik — sederhana (12 baris)

- Baris (spasi dipertahankan): 33.3% (4/12)
- Baris (spasi dibuang / longgar): 100.0% (12/12)
- Suku kata: 100.0% (68/68)
- Baris yang hanya berbeda pembagian kata: 8

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 日照香炉生紫烟 | rì zhào xiānglú shēng zǐyān | rìzhào xiānglú shēng zǐ yān | 7/7 | ya |
| 遥看瀑布挂前川 | yáo kàn pùbù guà qiánchuān | yáo kàn pùbù guà qián chuān | 7/7 | ya |
| 飞流直下三千尺 | fēiliú zhí xià sānqiān chǐ | fēi liú zhí xià sān qiān chǐ | 7/7 | ya |
| 空山不见人 | kōng shān bù jiàn rén | kōng shān bùjiàn rén | 5/5 | ya |
| 但闻人语响 | dàn wén rén yǔ xiǎng | dàn wénrén yǔ xiǎng | 5/5 | ya |
| 返景入深林 | fǎn jǐng rù shēnlín | fǎn jǐng rù shēn lín | 5/5 | ya |
| 日暮客愁新 | rì mù kè chóu xīn | rìmù kè chóu xīn | 5/5 | ya |
| 江清月近人 | jiāng qīng yuè jìn rén | jiāng qīng yuè jìnrén | 5/5 | ya |

### Set tahan 4 — klasik — tradisional (12 baris)

- Baris (spasi dipertahankan): 33.3% (4/12)
- Baris (spasi dibuang / longgar): 100.0% (12/12)
- Suku kata: 100.0% (76/76)
- Baris yang hanya berbeda pembagian kata: 8

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 月落烏啼霜滿天 | yuè luò wū tí shuāng mǎn tiān | yuè luò wū tí shuāng mǎntiān | 7/7 | ya |
| 江楓漁火對愁眠 | jiāng fēng yúhuǒ duì chóu mián | jiāng fēng yú huǒ duì chóu mián | 7/7 | ya |
| 姑蘇城外寒山寺 | gūsū chéngwài hánshān sì | gūsū chéngwài hán shān sì | 7/7 | ya |
| 夜半鐘聲到客船 | yè bàn zhōngshēng dào kè chuán | yèbàn zhōngshēng dào kèchuán | 7/7 | ya |
| 千山鳥飛絕 | qiān shān niǎo fēi jué | qiānshān niǎo fēi jué | 5/5 | ya |
| 碧玉妝成一樹高 | bìyù zhuāngchéng yī shù gāo | bìyù zhuāng chéng yī shù gāo | 7/7 | ya |
| 不知細葉誰裁出 | bù zhī xì yè shéi cái chū | bùzhī xì yè shéi cái chū | 7/7 | ya |
| 二月春風似剪刀 | èr yuè chūn fēng sì jiǎndāo | èryuè chūnfēng sì jiǎndāo | 7/7 | ya |

### Set tahan 4 — modern — sederhana (16 baris)

- Baris (spasi dipertahankan): 81.3% (13/16)
- Baris (spasi dibuang / longgar): 87.5% (14/16)
- Suku kata: 97.8% (133/136)
- Baris yang hanya berbeda pembagian kata: 1

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 那首歌你听过多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 别难过一切都会好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我记得那天下着大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |

### Set tahan 4 — modern — tradisional (16 baris)

- Baris (spasi dipertahankan): 75.0% (12/16)
- Baris (spasi dibuang / longgar): 87.5% (14/16)
- Suku kata: 97.9% (138/141)
- Baris yang hanya berbeda pembagian kata: 2

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 那首歌你聽過多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 別難過一切都會好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我記得那天下著大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |
| 外面下著小雨我們回家吧 | wàimiàn xiàzhe xiǎoyǔ wǒmen huí jiā ba | wàimiàn xiàzhe xiǎoyǔ wǒmen huíjiā ba | 11/11 | ya |

### Set pengembangan — 24 baris dihitung

- Baris (spasi dipertahankan): 95.8% (23/24)
- Baris (spasi dibuang): 100.0% (24/24)
- Suku kata: 100.0% (115/115)
- Kata: 97.6% (80/82)
- Persis mentah (kapital, apostrof): 91.7% (22/24)
- Baris yang hanya berbeda pembagian kata: 1

### Set gaya modern — 24 baris dihitung

- Baris (spasi dipertahankan): 70.8% (17/24)
- Baris (spasi dibuang): 100.0% (24/24)
- Suku kata: 100.0% (169/169)
- Kata: 80.0% (108/135)
- Persis mentah (kapital, apostrof): 70.8% (17/24)
- Baris yang hanya berbeda pembagian kata: 7

## Baris set terpisah yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 我看著窗外的雨 | wǒ kànzhe chuāngwài de yǔ | wǒ kànzhe chuāng wài de yǔ | 7/7 | ya |
| 這本書很有意思 | zhè běn shū hěn yǒu yìsi | zhè běn shū hěn yǒuyìsi | 7/7 | ya |
| 月亮升起來了 | yuèliang shēng qǐlái le | yuèliang shēngqǐ lái le | 6/6 | ya |
| 我們的夢不會結束 | wǒmen de mèng bù huì jiéshù | wǒmen de mèng bùhuì jiéshù | 8/8 | ya |

## Baris set tahan yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 低頭思故鄉 | dī tóu sī gùxiāng | dītóu sī gùxiāng | 5/5 | ya |
| 春眠不覺曉 | chūn mián bù jué xiǎo | chūn mián bùjué xiǎo | 5/5 | ya |
| 白日依山盡 | bái rì yī shān jìn | báirì yī shān jìn | 5/5 | ya |
| 更上一層樓 | gèng shàng yī céng lóu | gèngshàngyīcénglóu | 5/5 | ya |
| 他把伞借给我 | tā bǎ sǎn jiè gěi wǒ | tā bǎ sǎn jiègěi wǒ | 6/6 | ya |
| 我不喜欢下雨天 | wǒ bù xǐhuan xià yǔ tiān | wǒ bù xǐhuan xiàyǔ tiān | 7/7 | ya |
| 请你再唱一遍 | qǐng nǐ zài chàng yī biàn | qǐng nǐ zài chàng yībiàn | 6/6 | ya |
| 这条路通向海边 | zhè tiáo lù tōng xiàng hǎibiān | zhè tiáo lù tōngxiàng hǎibiān | 7/7 | ya |
| 他喜歡看書 | tā xǐhuan kàn shū | tā xǐhuan kànshū | 5/5 | ya |
| 我們明天見 | wǒmen míngtiān jiàn | wǒmen míngtiānjiàn | 5/5 | ya |

## Baris set tahan 2 yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 空山不見人 | kōng shān bù jiàn rén | kōng shān bùjiàn rén | 5/5 | ya |
| 但聞人語響 | dàn wén rén yǔ xiǎng | dàn wénrén yǔ xiǎng | 5/5 | ya |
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

## Baris set tahan 3 yang belum cocok (diukur terpisah)

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 朝辞白帝彩云间 | zhāo cí bái dì cǎiyún jiān | cháo cí bái dì cǎiyún jiān | 6/7 | tidak |
| 两岸猿声啼不住 | liǎng àn yuánshēng tí bù zhù | liǎng'àn yuán shēng tí bùzhù | 7/7 | ya |
| 轻舟已过万重山 | qīngzhōu yǐ guò wàn chóng shān | qīng zhōu yǐ guò wàn zhòng shān | 6/7 | tidak |
| 两个黄鹂鸣翠柳 | liǎng ge huánglí míng cuìliǔ | liǎng ge huánglí míng cuì liǔ | 7/7 | ya |
| 一行白鹭上青天 | yī háng báilù shàng qīngtiān | yīxíng báilù shàng qīngtiān | 6/7 | tidak |
| 窗含西岭千秋雪 | chuāng hán xīlǐng qiānqiū xuě | chuāng hán xī lǐng qiānqiū xuě | 7/7 | ya |
| 渭城朝雨浥轻尘 | wèichéng zhāoyǔ yì qīngchén | wèichéng zhāoyǔ yì qīng chén | 7/7 | ya |
| 客舍青青柳色新 | kèshè qīngqīng liǔsè xīn | kè shè qīng qīng liǔ sè xīn | 7/7 | ya |
| 横看成岭侧成峰 | héng kàn chéng lǐng cè chéng fēng | héng kànchéng lǐng cè chéng fēng | 7/7 | ya |
| 远近高低各不同 | yuǎnjìn gāodī gè bù tóng | yuǎnjìn gāodī gè bùtóng | 7/7 | ya |
| 不识庐山真面目 | bù shí lúshān zhēn miànmù | bùshílúshānzhēnmiànmù | 7/7 | ya |
| 只缘身在此山中 | zhǐ yuán shēn zài cǐ shān zhōng | zhǐ yuán shēn zàicǐ shān zhōng | 7/7 | ya |
| 远上寒山石径斜 | yuǎn shàng hánshān shíjìng xié | yuǎn shàng hán shān shí jìng xié | 7/7 | ya |
| 白云生处有人家 | báiyún shēng chù yǒu rénjiā | báiyún shēng chù yǒurén jiā | 7/7 | ya |
| 停车坐爱枫林晚 | tíngchē zuò ài fēnglín wǎn | tíngchē zuò ài fēng lín wǎn | 7/7 | ya |
| 霜叶红于二月花 | shuāngyè hóng yú èryuè huā | shuāng yè hóng yú èryuè huā | 7/7 | ya |
| 京口瓜洲一水间 | jīngkǒu guāzhōu yī shuǐ jiān | jīngkǒu guā zhōu yī shuǐ jiān | 7/7 | ya |
| 钟山只隔数重山 | zhōngshān zhǐ gé shù chóng shān | zhōngshān zhǐ gé shù zhòng shān | 6/7 | tidak |
| 我们坐在海边等天亮 | wǒmen zuò zài hǎibiān děng tiān liàng | wǒmen zuò zài hǎibiān děng tiānliàng | 9/9 | ya |
| 那些话我从来没说过 | nàxiē huà wǒ cónglái méi shuōguo | nàxiē huà wǒ cóngláiméi shuōguo | 9/9 | ya |
| 我一个人唱过这首歌 | wǒ yī ge rén chàngguo zhè shǒu gē | wǒ yīgerén chàngguo zhè shǒu gē | 9/9 | ya |
| 他说他不想再回头 | tā shuō tā bù xiǎng zài huítóu | tā shuō tā bùxiǎng zài huítóu | 8/8 | ya |
| 窗外的树叶在动 | chuāngwài de shùyè zài dòng | chuāng wài de shùyè zài dòng | 7/7 | ya |
| 这首歌唱给远方的你 | zhè shǒu gē chàng gěi yuǎnfāng de nǐ | zhè shǒu gēchàng gěi yuǎnfāng de nǐ | 9/9 | ya |
| 天亮以前别说再见 | tiān liàng yǐqián bié shuō zàijiàn | tiānliàng yǐqián biéshuō zàijiàn | 8/8 | ya |

## Baris set tahan 4 yang belum cocok (independen)

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 日照香炉生紫烟 | rì zhào xiānglú shēng zǐyān | rìzhào xiānglú shēng zǐ yān | 7/7 | ya |
| 遥看瀑布挂前川 | yáo kàn pùbù guà qiánchuān | yáo kàn pùbù guà qián chuān | 7/7 | ya |
| 飞流直下三千尺 | fēiliú zhí xià sānqiān chǐ | fēi liú zhí xià sān qiān chǐ | 7/7 | ya |
| 空山不见人 | kōng shān bù jiàn rén | kōng shān bùjiàn rén | 5/5 | ya |
| 但闻人语响 | dàn wén rén yǔ xiǎng | dàn wénrén yǔ xiǎng | 5/5 | ya |
| 返景入深林 | fǎn jǐng rù shēnlín | fǎn jǐng rù shēn lín | 5/5 | ya |
| 日暮客愁新 | rì mù kè chóu xīn | rìmù kè chóu xīn | 5/5 | ya |
| 江清月近人 | jiāng qīng yuè jìn rén | jiāng qīng yuè jìnrén | 5/5 | ya |
| 月落烏啼霜滿天 | yuè luò wū tí shuāng mǎn tiān | yuè luò wū tí shuāng mǎntiān | 7/7 | ya |
| 江楓漁火對愁眠 | jiāng fēng yúhuǒ duì chóu mián | jiāng fēng yú huǒ duì chóu mián | 7/7 | ya |
| 姑蘇城外寒山寺 | gūsū chéngwài hánshān sì | gūsū chéngwài hán shān sì | 7/7 | ya |
| 夜半鐘聲到客船 | yè bàn zhōngshēng dào kè chuán | yèbàn zhōngshēng dào kèchuán | 7/7 | ya |
| 千山鳥飛絕 | qiān shān niǎo fēi jué | qiānshān niǎo fēi jué | 5/5 | ya |
| 碧玉妝成一樹高 | bìyù zhuāngchéng yī shù gāo | bìyù zhuāng chéng yī shù gāo | 7/7 | ya |
| 不知細葉誰裁出 | bù zhī xì yè shéi cái chū | bùzhī xì yè shéi cái chū | 7/7 | ya |
| 二月春風似剪刀 | èr yuè chūn fēng sì jiǎndāo | èryuè chūnfēng sì jiǎndāo | 7/7 | ya |
| 那首歌你听过多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 别难过一切都会好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我记得那天下着大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |
| 那首歌你聽過多少遍 | nà shǒu gē nǐ tīngguo duōshao biàn | nà shǒu gē nǐ tīng guòduō shǎo biàn | 7/9 | tidak |
| 別難過一切都會好的 | bié nánguò yīqiè dōu huì hǎo de | bié nánguò yīqiè dūhuì hǎo de | 9/10 | tidak |
| 我記得那天下著大雪 | wǒ jìde nà tiān xiàzhe dà xuě | wǒ jìde nàtiān xiàzhe dàxuě | 9/9 | ya |
| 外面下著小雨我們回家吧 | wàimiàn xiàzhe xiǎoyǔ wǒmen huí jiā ba | wàimiàn xiàzhe xiǎoyǔ wǒmen huíjiā ba | 11/11 | ya |

## Baris gaya modern yang belum cocok

| Baris Han | Acuan | Hasil | Suku benar | Beda spasi saja |
| --- | --- | --- | --- | --- |
| 时间停在你说再见的那天 | shíjiān tíng zài nǐ shuō zàijiàn de nà tiān | shíjiān tíng zài nǐ shuō zàijiàn de nàtiān | 11/11 | ya |
| 一个人走了很久 | yī ge rén zǒule hěn jiǔ | yīgerén zǒu le hěn jiǔ | 7/7 | ya |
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
