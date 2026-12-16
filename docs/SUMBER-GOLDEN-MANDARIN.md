# Sumber Golden Set Mandarin

Catatan ini menjawab dua pertanyaan: **dari mana teks uji Mandarin berasal**, dan
**dari mana bacaan acuannya berasal**. Tanpa ini, angka akurasi tidak bisa
diperiksa orang lain.

Berkas uji: `tests/golden/mandarin-*.jsonl`. Angka: `docs/AKURASI-MANDARIN.md`
(dibuat `npm run evaluasi`).

## 1. Berkas dan perannya

| Berkas | Baris | Peran |
| --- | --- | --- |
| `mandarin-pengembangan.jsonl` | 24 | dipakai menyetel aturan; angkanya optimistis |
| `mandarin-terpisah.jsonl` | 20 | ditulis dari aturan sebelum mesin ada; **ambang CI** |
| `mandarin-tahan.jsonl` | 24 | ditulis dan di-commit **sebelum** kode mesin; tidak dipakai menyetel |
| `mandarin-tahan-2.jsonl` | 22 | dibuat setelah penyetelan pertama, dari baris yang belum pernah dilihat mesin |
| `mandarin-modern.jsonl` | 24 | baris sintetis bergaya lirik modern, diukur terpisah dari set klasik |
| `mandarin-perlu-diperiksa.jsonl` | 8 | bacaan belum terverifikasi; **tidak dihitung** |

Set klasik (11 baris pertama `mandarin-tahan.jsonl`) berasal dari puisi Tang yang
sudah domain publik. Sisanya baris sintetis yang saya tulis sendiri.

## 2. Sumber teks

| Sumber | Penulis / tahun | Halaman | Status domain publik | Baris |
| --- | --- | --- | --- | --- |
| 《靜夜思》 | 李白 (701–762) | zh.wikisource.org, `靜夜思` | Domain publik (penulis wafat > 1000 tahun) | 3 (+1 ragu) |
| 《春曉》 | 孟浩然 (689–740) | zh.wikisource.org, `春曉` | Domain publik | 4 |
| 《登鸛雀樓》 | 王之渙 (688–742) | zh.wikisource.org, `登鸛雀樓` | Domain publik | 4 |
| 《絕句》 (一行白鷺) | 杜甫 (712–770) | zh.wikisource.org, `絕句` | Domain publik | 1 (ragu) |
| Baris sintetis | saya sendiri | — | tidak ada hak cipta pihak lain | sisanya |

Tidak ada lirik berhak cipta di repo ini. Baris lirik sungguhan yang dipakai
untuk analisis penyetelan (lihat `docs/SUMBER-GOLDEN-MANDARIN.md` §7) **tidak
disimpan** di repo, tidak di-commit, dan tidak dikutip di laporan.

## 3. Sumber bacaan: dua kamus independen

Aturan yang dipakai: sebuah bacaan dianggap **terverifikasi** hanya bila dua
kamus independen sepakat, atau bila ada dokumen standar. CC-CEDICT dan Unihan
adalah **sumber data mesin**, jadi keduanya tidak boleh menjadi juri untuk mesin
yang dibangun dari keduanya.

Dua sumber yang dipakai:

1. **Wiktionary bahasa Inggris** (`en.wiktionary.org`), bagian Mandarin pada
   templat `{{zh-pron|m=...}}`. Diakses lewat API `action=query&prop=revisions`
   untuk 50 aksara dalam satu permintaan.
2. **moedict** (`www.moedict.tw/<aksara>.json`), cermin 《重編國語辭典修訂本》
   milik Kementerian Pendidikan Taiwan (MOE). Memberi `pinyin` per `heteronym`.

Wiktionary condong ke standar daratan, moedict ke standar Taiwan. Bila keduanya
berbeda, dipakai bacaan daratan (keputusan pengguna) dan perbedaannya dicatat.

## 4. Tabel bukti aksara polifon

Kolom "dipakai" adalah bacaan yang muncul di acuan golden. Semua baris di tabel
ini saya ambil apa adanya dari kedua sumber, bukan dari ingatan.

| Aksara | Wiktionary (daratan) | moedict (Taiwan) | Dipakai di acuan |
| --- | --- | --- | --- |
| 長 / 长 | cháng; zhǎng; zhàng | cháng/zhǎng/zhàng | cháng (adjektiva), zhǎng (長大) |
| 得 | dé; de; děi | dé/děi/de/dǎi | de (partikel), dé (得到), děi (harus) |
| 著 / 着 | zhuó, zháo, zhāo; zhe; zhù | zhù/zhuó/zháo/zhāo/zhe | zhe, zháo |
| 數 / 数 | shǔ; shù | shù/shǔ | shǔ (数一数), shù (数学) |
| 行 | xíng; háng | xíng/xìng/háng/hàng | xíng (行走), háng (银行) |
| 為 / 为 | wéi; wèi | wéi/wèi | wéi (认为), wèi (为了) |
| 好 | hǎo; hào | hǎo/hào | hǎo, hào (爱好) |
| 還 / 还 | huán; hái | huán/xuán/hái | hái, huán (归还) |
| 都 | dū; dōu | dū/dōu | dōu, dū (首都) |
| 的 | dì, dí; de (tanpa tekanan) | dì/dí/de | de, dí (的确), dì (目的) |
| 覺 / 觉 | jué; jiào | jué/jiào | jué (觉得), jiào (睡觉) |
| 重 | zhòng; chóng | zhòng/chóng | zhòng (重要), chóng (重新) |
| 了 | le; liǎo | liǎo/le | le (partikel), liǎo (了解) |
| 地 | dì; de | dì/de | dì (地上 di baris ragu), de (adverbia) |
| 樂 / 乐 | yuè; lè | yuè/lè/lào/yào | yuè (音乐) |
| 空 | kōng; kòng | kōng/kòng | kōng |
| 間 / 间 | jiān; jiàn | jiān/jiàn | jiān (时间, 之间) |
| 處 / 处 | chǔ; chù | chù/chǔ | chù (处处) |
| 落 | luò; là | luò/lào/là | luò |
| 更 | gēng; gèng | gēng/jīng/gèng | gèng |
| 與 / 与 | yǔ; yù | yǔ/yù/yú | tidak dipakai |
| 相 | xiāng; xiàng | xiāng/xiàng | tidak dipakai |
| 將 / 将 | jiāng; jiàng | jiāng/jiàng/qiāng | tidak dipakai |
| 髮 | fǎ (entri langka) | fǎ | fa pada 头发 (netral) |
| 後 / 后 | hòu | hòu | hòu |
| 裡 / 里 | lǐ | lǐ | lǐ |
| 乾 / 干 | gān; qián | qián/gān | tidak dipakai |
| 幹 / 干 | gàn | gàn/hán | tidak dipakai |
| 臺 / 台 | tái | tái | tidak dipakai |
| 隻 / 只 | zhī | zhī | tidak dipakai |
| 麵 / 面 | miàn | miàn | tidak dipakai |
| 雲 / 云 | yún | yún | tidak dipakai |
| 萬 / 万 | wàn | wàn | tidak dipakai |
| 兒 / 儿 | ér; ní | ér/ní | tidak dipakai |
| 頭 / 头 | tóu; tou | tóu/tou | tóu, tou (头发) |
| 子 | zǐ; zi | zǐ/zi | zǐ, zi (孩子, 样子) |
| 上 | shàng; shǎng | shàng/shǎng | shàng (acuan klasik), sisanya ragu |
| 們 / 们 | men | mén/men | men |
| 過 / 过 | guò; guo | guò/guō | guò, guo (走过) |
| 嗎 / 吗 | ma; mǎ | ma/mǎ | ma |
| 吧 | ba; bā | bā/ba | ba |
| 呢 | ne; ní | ní/ne | ne |
| 這 / 这 | zhè | zhè/zhèi | zhè |
| 那 | nà | nà/nèi/nǎ/něi/nā/nuó | nà |
| 什 | shén; shí | shí/shén/shé | shén |
| 麼 / 么 | me; má | mó/ma/má/me | me |
| 誰 / 谁 | shéi; shuí | shéi/shuí | shéi (baris ragu) |
| 說 / 说 | shuō | shuō/shuì/yuè | shuō |
| 會 / 会 | huì | huì/huǐ/kuài/guì | huì |
| 給 / 给 | gěi; jǐ | jǐ/gěi | gěi |
| 少 | shǎo; shào | (duōshao, netral) | shao pada 多少 |
| 種 / 种 | zhǒng; zhòng | zhǒng/zhòng | tidak dipakai |
| 從 / 从 | cóng | cóng/zòng | tidak dipakai |
| 差 | chā; chà | chā/chà/chāi/chài/cī/cuō | tidak dipakai |
| 朝 | zhāo; cháo | zhāo/cháo | tidak dipakai |
| 供 | gōng; gòng | gōng/gòng | tidak dipakai |
| 卷 | juàn; juǎn | juàn/juǎn/quán | tidak dipakai |
| 傳 / 传 | chuán; zhuàn | chuán/zhuàn | tidak dipakai |
| 便 | biàn; pián | biàn/pián | tidak dipakai |
| 假 | jiǎ; jià | jiǎ/jià | tidak dipakai |
| 衝 / 冲 | chōng; chòng | chōng/chòng | tidak dipakai |
| 參 / 参 | cān; shēn | cān/shēn/cēn/sān | tidak dipakai |
| 塞 | sāi; sè | sè/seī/sài/sāi | tidak dipakai |
| 曾 | céng; zēng | zēng/céng | tidak dipakai |
| 強 / 强 | qiáng; qiǎng; jiàng | qiáng/qiǎng/jiàng | tidak dipakai |
| 薄 | bó; báo | bó/báo/bò | bó (baris ragu) |
| 觀 / 观 | guān; guàn | guān/guàn | tidak dipakai |
| 中 | zhōng; zhòng | zhōng/zhòng | zhōng |
| 稱 / 称 | chēng; chèn | chēng/chèng/chèn | tidak dipakai |
| 應 / 应 | yīng; yìng | yīng/yìng | tidak dipakai |
| 系 | xì | xì | tidak dipakai |
| 血 | xuè; xiě | xiě/xuè | xuè (baris ragu) |
| 角 | jiǎo; jué | jiǎo/jué/lù | tidak dipakai |
| 曲 | qū; qǔ | qū/qǔ | tidak dipakai |
| 色 | sè; shǎi | sè/shǎi/shè | tidak dipakai |
| 睡 | shuì | shuì | shuì |

Untuk aksara di luar tabel ini (mis. 路, 孩, 長 di luar konteks, 風, 雨, 星),
keduanya tidak memberi bacaan alternatif yang dipakai baris mana pun; moedict
memuat satu bacaan saja untuk semuanya. Karena itu barisnya tidak bergantung pada
pilihan kamus dan bisa diperiksa ulang dengan satu permintaan ke moedict.

## 5. Perbedaan Taiwan dan daratan yang tercatat

| Aksara | Daratan | Taiwan (moedict) | Kebijakan |
| --- | --- | --- | --- |
| 血 | xuè | xiě (percakapan), xuè | dipakai xuè |
| 薄 | bó/báo | bó/báo | dipakai bó, baris tetap `ragu` |
| 樂 | lè | lè (yuè untuk musik) | yuè untuk 音乐 |
| 應 | yīng | yīng | tidak dipakai |
| 誰 | shéi | shéi/shuí | baris `ragu` |

Mesin memakai bacaan daratan. Baris yang hasilnya berubah karena pilihan ini
masuk `mandarin-perlu-diperiksa.jsonl`, bukan dihitung.

## 6. Kebijakan penulisan yang memengaruhi acuan

- **一/不** ditulis dengan nada asli: `yīqǐ`, `bù duì` (GB/T 16159-2012 §6.5.2).
  Sandhi (`yì`, `bú`) hanya opsi tampilan, tidak dipakai di acuan.
- **Sandhi nada 3** tidak ditulis.
- **Nada netral** mengikuti kamus: `yìsi`, `zhīdào`, `xǐhuan`, `māma`,
  `yuèliang`, `shíhou`, `tóufa`, `duōshao`.
- **着/过** digabung ke verba (`kànzhe`, `zǒuguò`); **了** digabung bila diikuti
  komplemen/objek dan terpisah bila akhir klausa. Aturan 正词法 lain (mis.
  pemisahan kata 4 suku kata) hanya diterapkan sebagian; lihat
  `docs/LIMITATIONS.md`.

## 7. Analisis lirik sungguhan (dev-only, tidak di-commit)

Untuk mengukur tingkat selisih mesin pada lirik nyata, ±200 baris LRC Mandarin
diambil dari LRCLIB di folder temp, dijalankan lewat mesin dan `pinyin-pro`, lalu
hanya **kategori selisih dan jumlahnya** yang dilaporkan. Teks liriknya tidak
masuk repo, tidak masuk laporan, dan tidak menjadi acuan akurasi. Karena dipakai
menyetel aturan, kumpulan itu tidak berstatus set tahan; set tahan tetap
`mandarin-tahan.jsonl` dan `mandarin-tahan-2.jsonl` dari sumber lain.

Hasil pengukuran (220 baris dari 242 lagu, satu lagu maksimal 4 baris):

- 130 baris (59,1%) sama persis dengan `pinyin-pro`, termasuk pembagian kata.
- 67 baris hanya berbeda nada.
- 21 baris berbeda bacaan (bukan hanya nada).
- 2 baris berbeda jumlah suku kata.

Pada 21 baris yang berbeda bacaan, posisi yang terlibat terbagi begini:
sandhi 一/不 51 posisi (mesin menulis nada asli, `pinyin-pro` menulis sandhi),
nada netral 40 posisi, nada lain 9 posisi, dan polifon 19 posisi. Polifon yang
paling sering muncul: 谁 `shéi`/`shuí`, 重 `chóng`/`zhòng`, 地 `dì`/`de`.

`pinyin-pro` **tidak** dipakai sebagai acuan kebenaran. Alat itu terbukti
menghilangkan 么/得/吧/的 pada sebagian baris, menulis sandhi, dan memakai `0`,
bukan `5`, untuk nada netral. Karena itu ia hanya dipakai sebagai pendeteksi
selisih, sedangkan acuan kebenaran tetap moedict dan Wiktionary dengan catatan
per baris.

## 8. Selisih bacaan yang diketahui dan tidak disetel

Tiga bacaan ini tetap salah setelah pengukuran dan **tidak** disetel ulang,
karena menyetelnya setelah melihat hasil akan membuat angka set tahan tidak lagi
bersih:

- 泊 `bó` pada `移舟泊煙渚` (set tahan 2). Mesin memilih `pō`; kedua bacaan sah
  menurut moedict, `bó` yang dipakai di baris itu.
- 多少 `duōshao` (set tahan): mesin menulis `duōshǎo` karena CC-CEDICT memuat
  `duo1 shao3` sebagai entri utama. Bentuk netral adalah bacaan yang lazim di
  lirik.
- 吃過 `chīguo` (set terpisah): mesin menulis `chīguò` karena aspektual 过
  diambil dari entri kamus, bukan ditebak dari konteks.

Baris-baris itu muncul apa adanya di tabel "belum cocok" pada
`docs/AKURASI-MANDARIN.md`. Tidak ada baris yang ditandai `ragu` setelah
pengukuran; `ragu` hanya dipakai untuk bacaan yang belum terverifikasi sebelum
mesin dijalankan.

