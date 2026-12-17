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
| `mandarin-tahan.jsonl` | 24 | **sudah dipakai menyetel (bukan independen)** |
| `mandarin-tahan-2.jsonl` | 22 | **sudah dipakai menyetel (bukan independen)** |
| `mandarin-tahan-3.jsonl` | 42 | di-commit sebelum perbaikan (`ade9bd0`), tetapi beberapa aturan Tahap 2 dipicu kegagalannya; bukan independen penuh |
| `mandarin-tahan-4.jsonl` | 56 | **independen**; ditulis dan di-commit sebelum diukur, tidak menyetel aturan |
| `mandarin-modern.jsonl` | 24 | **sudah dipakai menyetel (bukan independen)**; sintetis gaya lirik modern |
| `mandarin-perlu-diperiksa.jsonl` | 8 | bacaan belum terverifikasi; **tidak dihitung** |

Set klasik (11 baris pertama `mandarin-tahan.jsonl`) berasal dari puisi Tang yang
sudah domain publik. Sisanya baris sintetis yang saya tulis sendiri.

**Koreksi status set dan angka sebelum/sesudah.** Pernyataan Tahap 1 bahwa
"angka set lain tidak berubah" tidak benar. Setelah perbaikan aturan Tahap 2
(`e48a63f`), tahan, tahan 2, dan modern ikut naik karena kegagalannya memicu
aturan baru, jadi ketiganya berstatus **sudah dipakai menyetel (bukan
independen)**. Yang independen hanya tahan 4 (`3909ab4`).

| Set (baris) | Status | Metrik | Sebelum perbaikan | Sesudah |
| --- | --- | --- | --- | --- |
| tahan (24) | sudah dipakai menyetel | baris / longgar / suku | 50,0% / 91,7% / 98,5% | 58,3% / 100,0% / 100,0% |
| tahan 2 (22) | sudah dipakai menyetel | baris / longgar / suku | 40,9% / 95,5% / 99,3% | 45,5% / 100,0% / 100,0% |
| modern (24) | sudah dipakai menyetel | baris / longgar / suku | 70,8% / 95,8% / 99,4% | 70,8% / 100,0% / 100,0% |
| tahan 3 (42) | bukan independen penuh | baris / longgar / suku | 26,2% / 66,7% / 94,4% (`ade9bd0`) | 40,5% / 90,5% / 98,8% |
| tahan 4 (56) | **independen** | baris / longgar / suku | — | 58,9% / 92,9% / 98,6% |

Sampel lirik dev: 21 baris / 19 posisi selisih sebelum perbaikan, 16 posisi
sesudah perbaikan. Angka 100% pada tahan, tahan 2, dan modern **bukan** angka
independen. Akurasi bacaan (suku kata) juga bukan akurasi ejaan spasi pinyin
resmi.

## 2. Sumber teks

| Sumber | Penulis / tahun | Halaman | Status domain publik | Baris |
| --- | --- | --- | --- | --- |
| 《靜夜思》 | 李白 (701–762) | zh.wikisource.org, `靜夜思` | Domain publik (penulis wafat > 1000 tahun) | 3 (+1 ragu) |
| 《春曉》 | 孟浩然 (689–740) | zh.wikisource.org, `春曉` | Domain publik | 4 |
| 《登鸛雀樓》 | 王之渙 (688–742) | zh.wikisource.org, `登鸛雀樓` | Domain publik | 4 |
| 《絕句》 (一行白鷺) | 杜甫 (712–770) | zh.wikisource.org, `絕句` | Domain publik | 1 (ragu) |
| 《早發白帝城》 | 李白 | zh.wikisource.org, `早發白帝城` | Domain publik | 4 (set tahan 3) |
| 《絕句》 (兩個黃鸝) | 杜甫 | zh.wikisource.org, `絕句` | Domain publik | 4 (set tahan 3) |
| 《送元二使安西》 | 王維 (699–759) | zh.wikisource.org, `送元二使安西` | Domain publik | 4 (set tahan 3) |
| 《題西林壁》 | 蘇軾 (1037–1101) | zh.wikisource.org, `題西林壁` | Domain publik | 4 (set tahan 3) |
| 《山行》 | 杜牧 (803–852) | zh.wikisource.org, `山行` | Domain publik | 4 (set tahan 3) |
| 《泊船瓜洲》 | 王安石 (1021–1086) | zh.wikisource.org, `泊船瓜洲` | Domain publik | 4 (set tahan 3) |
| 《望廬山瀑布》 | 李白 (701–762) | zh.wikisource.org, `望廬山瀑布` | Domain publik | 4 (set tahan 4, klasik sederhana) |
| 《鹿柴》 | 王維 (699–759) | zh.wikisource.org, `鹿柴` | Domain publik | 4 (set tahan 4, klasik sederhana) |
| 《宿建德江》 | 孟浩然 (689–740) | zh.wikisource.org, `宿建德江` | Domain publik | 4 (set tahan 4, klasik sederhana) |
| 《楓橋夜泊》 | 張繼 (715/712–779) | zh.wikisource.org, `楓橋夜泊` | Domain publik | 4 (set tahan 4, klasik tradisional) |
| 《江雪》 | 柳宗元 (773–819) | zh.wikisource.org, `江雪` | Domain publik | 4 (set tahan 4, klasik tradisional) |
| 《詠柳》 | 賀知章 (659–744) | zh.wikisource.org, `詠柳` | Domain publik | 4 (set tahan 4, klasik tradisional) |
| Baris sintetis | saya sendiri | — | tidak ada hak cipta pihak lain | sisanya (termasuk 32 baris modern set tahan 4) |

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
- **着/过** digabung ke verba hanya bila bacaannya netral (`kànzhe`,
  `chīguo`). 过 aspektual ditulis netral; 过 sebagai verba penuh tetap `guò`
  (`yǐ guò`, `guò de`). **了** digabung bila diikuti komplemen/objek dan terpisah
  bila akhir klausa. Aturan 正词法 lain (mis. pemisahan kata 4 suku kata) hanya
  diterapkan sebagian; lihat `docs/LIMITATIONS.md`.

## 7. Analisis lirik sungguhan (dev-only, tidak di-commit)

Untuk mengukur tingkat selisih mesin pada lirik nyata, 220 baris LRC Mandarin
diambil dari LRCLIB (242 lagu, maksimal 4 baris per lagu) di folder temp,
dijalankan lewat mesin dan `pinyin-pro`, lalu hanya **kategori selisih dan
jumlahnya** yang dilaporkan. Teks liriknya tidak masuk repo, tidak masuk
laporan, dan tidak menjadi acuan akurasi. **Status: sudah dipakai menyetel
(bukan independen)** — kegagalannya memicu beberapa aturan Tahap 2, jadi
kumpulan ini bukan set tahan.

Hasil setelah perbaikan Tahap 2 (2.119 suku kata, rata 9,6 per baris):

| Kategori | Baris | Catatan |
| --- | --- | --- |
| Sama persis dengan `pinyin-pro` | 131 | termasuk pembagian kata |
| Beda nada saja | 71 | kebijakan mesin, bukan kesalahan (lihat bawah) |
| Beda bacaan | 16 | satu posisi per baris, diadjudikasi di bawah |
| Beda jumlah suku kata | 2 | `pinyin-pro` membuang aksara langka 瀰; mesin benar |

Beda nada saja terbagi menjadi 57 posisi 一/不 (mesin menulis nada asli, alat
pembanding menulis sandhi, sesuai GB/T 16159-2012 §6.5.2), 41 posisi nada netral
(mesin menulis netral menurut kamus: 明白 `míngbai`, 月亮 `yuèliang`, 哭過
`kūguo`; alat pembanding menulis nada penuh), dan 9 posisi nada lain. Dari 9
posisi nada lain, enam aksara unik: 只, 卷, 空 (mesin benar), 曲 dan 更 (kata
nama/sastra, ambigu), 転 (aksara Jepang, bukan Mandarin).

### 7.1 Adjudikasi 16 posisi beda bacaan

Sebelum perbaikan Tahap 2, selisih bacaan berjumlah 21 baris / 19 posisi polifon.
Perbaikan di §9 menutup 5 posisi (mis. negasi, kata terpanjang, nama diri CEDICT),
sehingga pengukuran ulang setelah perbaikan menyisakan 16 posisi seperti tabel di
bawah.

Sumber per kasus: Wiktionary (bagian Mandarin), moedict (《重編國語辭典修訂本》,
Taiwan), dan kamus standar daratan. Definisi tidak disalin, hanya bacaan dan
statusnya.

| Kategori | Posisi | Kasus |
| --- | --- | --- |
| Sama-sama sah | 7 | 谁/誰: mesin `shéi`, alat pembanding `shuí`. Keduanya tercatat di kamus; `shéi` bentuk lisan yang dipakai GB/T 16159-2012 |
| Mesin benar, alat pembanding salah | 5 | 重 `chóng` (kata 重聚), 得 `děi` (harus) ×3, 地 `de` (adverbia) |
| Mesin salah | 0 | perbaikan yang ditemukan sudah dijadikan aturan umum (§9) |
| Ambigu | 2 | 仔 (`zǎi`/`zǐ`) pada dialek Taiwan; 了無 sebagai kata sastra vs 了 + 無 |
| Tidak berlaku | 2 | 聴 dan 々 pada baris berbahasa Jepang yang tercampur |

### 7.2 Galat suku kata pada lirik

Asumsi yang dipakai: satu baris lirik Mandarin rata-rata 9,6 aksara Han (diukur
pada 220 baris di atas), satu aksara Han = satu suku kata.

- Sampel dev (2.119 suku kata, **sudah dipakai menyetel, bukan independen**):
  0 posisi bacaan salah, 2 ambigu (0,09%).
- Set tahan 3 (320 suku kata, di-commit sebelum perbaikan, tetapi aturan Tahap 2
  dipicu kegagalannya; bukan independen penuh): 4 salah = **1,25%** galat suku
  kata.
- Set gaya modern sintetis (169 suku kata, **sudah dipakai menyetel, bukan
  independen**): 0 salah.
- **Set tahan 4 (421 suku kata, 56 baris, independen — ditulis dan di-commit di
  `3909ab4` sebelum diukur, tanpa menyetel aturan): 6 salah = 1,4% galat suku
  kata** (415/421). Rincian: klasik 144/144 = 100,0%; modern 271/277 = 97,8%.
  Enam galat itu semuanya di baris modern (dua baris sintetis duplikat
  sederhana/tradisional): 多少 dibaca `duōshǎo` alih-alih `duōshao` dan 都会
  dibaca `dūhuì` alih-alih `dōu huì`. Kegagalan dicatat, mesin tidak disetel
  dari situ.

Angka perkiraan galat suku kata pada lirik modern karena itu **±1–1,4%** pada
set independen; sampel dev dan set gaya modern yang sudah menyetel memberi batas
bawah yang optimistis. Galat terbesar ada pada aksara polifon klasik (朝, 重, 行)
dan pada kata sastra yang jarang dipakai di lirik modern.

**Catatan metrik:** akurasi bacaan (suku kata) bukan akurasi ejaan spasi pinyin
resmi (正词法). Metrik `baris` ikut menghukum pembagian kata; pada set tahan 4
independen metrik baris 58,9% (33/56), longgar 92,9% (52/56), suku 98,6%
(415/421), dan 19 baris hanya berbeda spasi.

`pinyin-pro` **tidak** dipakai sebagai acuan kebenaran. Alat itu terbukti
membuang aksara langka, menghilangkan 么/得/吧/的 pada sebagian baris, menulis
sandhi, dan memakai `0` bukan `5` untuk nada netral. Karena itu ia hanya dipakai
sebagai pendeteksi selisih, sedangkan acuan kebenaran tetap moedict dan
Wiktionary dengan catatan per kasus.

### 7.3 Kebijakan 谁 dan kasus "sama-sama sah"

Bawaan mesin: **`shéi`**, bentuk lisan yang dipakai GB/T 16159-2012 dan kamus
daratan. `shuí` tetap sah dan disediakan sebagai opsi tampilan
(`varianShei: "shui"` di `src/lib/opsiMandarin.ts`), tersimpan di localStorage
seperti opsi lain. Untuk kasus "sama-sama sah" lain (mis. 血 `xuè`/`xiě`) mesin
memilih satu bacaan baku, dan pilihannya dicatat di tabel bukti §4 — tidak ada
opsi per aksara, karena jumlahnya besar dan bukan keputusan gaya.

## 8. Selisih bacaan yang diketahui dan tidak disetel

Setelah perbaikan Tahap 2, sisa salah pada **set tahan 3** (diukur sesudah
perbaikan, tetap terpisah dari set yang dipakai menyetel) ada empat suku kata di
tiga baris, semuanya puisi klasik:

| Baris | Acuan | Mesin | Sebab |
| --- | --- | --- | --- |
| 朝辞白帝彩云间 | zhāo | cháo | 朝 `zhāo` "pagi" hanya muncul di teks klasik; aturan umum akan merusak 朝 `cháo` yang jauh lebih sering di lirik modern |
| 轻舟已过万重山 | chóng | zhòng | 重 `chóng` "lapis" butuh konteks 万重/数重 yang tidak bisa dibedakan dari 重 `zhòng` tanpa semantik |
| 钟山只隔数重山 | chóng | zhòng | sama seperti di atas |
| 一行白鹭上青天 | háng | xíng | 行 `háng` "barisan" hanya muncul pada pola numeral + 行, dan pola itu juga sah sebagai 一行 `yīxíng` "sekumpulan orang" |

Keempatnya **tidak** disetel setelah pengukuran, karena menyetelnya berarti
mengubah aturan berdasarkan hasil set tahan. Ketiganya muncul apa adanya di
tabel "belum cocok" pada `docs/AKURASI-MANDARIN.md`.

Satu acuan diperbaiki, dan itu dicatat di sini karena mengubah angka set yang
sudah pernah dilihat: baris sintetis `风吹过我的头发` di
`mandarin-modern.jsonl` semula ditulis `chuīguò`, padahal `走过那条老街` di set
lain ditulis `zǒuguo` untuk konstruksi yang sama (verba + 过 aspektual). Acuan
diubah menjadi `chuīguo` supaya kedua baris konsisten dengan aturan yang sama;
mesin tidak diubah untuk mengejar baris itu.

Tidak ada baris yang ditandai `ragu` setelah pengukuran; `ragu` hanya dipakai
untuk bacaan yang belum terverifikasi sebelum mesin dijalankan.

## 9. Perbaikan aturan Tahap 2 dan buktinya

Semua perbaikan di bawah berasal dari kesalahan yang terukur. Tiap aturan punya
tes regresi dari **kalimat baru** di `tests/mandarin.test.ts` (blok "perbaikan
aturan Tahap 2" dan "adjudikasi lirik Tahap 2"), kecuali disebut lain. Kolom
**Pemicu** menyebut dari mana kasus yang memicu aturan berasal; bila pemicunya
set tahan, set tahan, tahan 2, atau modern yang bersangkutan **sudah dipakai
menyetel (bukan independen)**, sedangkan tahan 3 dipicu sebagian oleh aturan
Tahap 2 sehingga bukan independen penuh. Tahan 4 tidak dipakai sebagai pemicu
apa pun.

**Angka tahan 3 sebelum `e48a63f`:** pada `ade9bd0` (mesin sebelum aturan
Tahap 2, diukur ulang pada 2026-12-17) hasilnya **26,2% baris · 66,7% longgar ·
94,4% suku** (302/320). Sesudah `e48a63f`: 38,1% baris · 90,5% longgar · 98,8%
suku (316/320); sekarang 40,5% baris · 90,5% longgar · 98,8% suku. Kenaikan
longgar +23,8 poin dan suku +14 suku kata itu datang dari aturan yang sebagian
dipicu kegagalan set tahan 3 sendiri, jadi angka sesudahnya bukan pengukuran
independen.

| Aturan | Pemicu | Bukti | Tes regresi |
| --- | --- | --- | --- |
| 过 aspektual sesudah verba ditulis netral `guo`; verba penuh tetap `guò` | sampel lirik dev + set tahan (`我已經吃過了`) + modern (`风吹过`) + tahan 3 sintetis (`那些话…说过`, `唱过`) | CC-CEDICT memuat entri terpisah `過 [guo5]` "(experienced action marker)"; 《現代漢語詞典》 menandai 过 aspektual sebagai nada netral | ya: `我们去年去过上海`, `时间已过午夜`, `日子过得真快` |
| 数 `shǔ` bila diikuti 过 aspektual | set tahan 3 sintetis (`我们把星星都数过了`) | 过 aspektual hanya bisa mengikuti verba, jadi 数 di depannya verba "menghitung" | ya: `我把星星数过了` |
| 多少 `duōshao` baku, `duōshǎo` sebelum 有 | set tahan (`花落知多少`) | CC-CEDICT memuat dua entri, `[duo1 shao3]` "amount" dan `[duo1 shao5]` "how much?"; Wiktionary menulis `duōshao, duōshǎo` dengan label daratan = `duōshao` | ya: `这本书多少钱`, `他多少有点紧张` |
| 或多或少 `duō shǎo huò shǎo` | pengetahuan standar (audit entri CC-CEDICT) | entri CC-CEDICT menulis urutan suku yang salah (`huo4 duo1 huo4 shao3`) | ya, di blok tes 多少: `事情或多或少会变` |
| 泊 aksara tunggal `bó` "menambatkan"; `pō` hanya pada 湖泊/血泊 | set tahan 2 (`移舟泊煙渚`) + tahan 3 (`门泊东吴万里船`) | kMandarin Unihan hanya memberi `pō`, tetapi CC-CEDICT memberi `bo2` "to moor" lebih dulu dan moedict mencantumkan `bó`/`pò`; 湖泊 dan 血泊 punya entri kamus sendiri | ya: `小船泊在岸边`, `湖泊结冰了`, `现场一片血泊` |
| 个 netral sebagai klasifier sesudah numeral/demonstratif | set tahan 3 sintetis (`两个黄鹂…`, `我一个人…`) + modern (`一个人…`) | 《現代漢語詞典》 menulis 一个人 `yī ge rén`; 整个 tetap `zhěnggè` | ya: `三个朋友一起走`, `我们两个都去了`, `整个下午都在下雨` |
| 还 `huán` di akhir baris dan sebelum pronomina objek | set tahan 3 (`一日还`, `照我还`) | 还 `huán` "kembali/mengembalikan" adalah verba; 还在/还想/还会 tetap `hái` | ya: `我明天还你钱`, `借的书还没还` |
| 尽 aksara tunggal `jìn` | set tahan 3 (`劝君更尽一杯酒`) | jǐn hanya pada 尽管/尽量/尽快, semuanya punya entri kamus | ya: `他用尽了力气` |
| 舍 aksara tunggal `shè` | pengetahuan standar + sampel lirik dev (baris tahan 3 hanya gagal spasi) | shě hanya pada 舍不得/舍弃, semuanya punya entri kamus | ya: `他在客舍住了一夜` |
| 累 aksara tunggal `lèi` | sampel lirik dev + pengetahuan standar | makna "lelah" lazim `lèi`; `lěi` pada 累積/累計 punya entri kamus | tidak ada tes khusus |
| Entri CEDICT bertanda `(slang)` yang dimulai pronomina tidak dipakai sebagai kata | pengetahuan standar (audit CC-CEDICT) | CC-CEDICT memuat `我去 [wo3 qu4]` "what the ...!", yang menyatukan pronomina dengan verba dan merusak `我去过北京` | ya: `我去过北京` |
| Bacaan aksara tunggal: `BACAAAN_BAWAAN` → `kecuali` → Unihan → CEDICT | sampel lirik dev + pengetahuan standar | kMandarin Unihan mendaftar bacaan tersering lebih dulu, sedangkan urutan berkas CEDICT bukan urutan pemakaian (看 dimulai `kān`, 要 dari `yāo`) | ya, lewat tes `aturan konteks` yang sudah ada |
| Negasi dibaca terpisah bila sesudahnya ada kata yang lebih panjang | pengembangan + sampel lirik dev (Tahap 1) | 不快 terdaftar sebagai kata, tetapi 不快樂 adalah 不 + 快乐. Aturan yang sama menangani 沒問題, 不客气, 不错的天气 | ya: `不快乐`, `不错的天气`, `不客气` |
| Kecuali dan kata kamus diperlakukan setara; yang lebih panjang menang | sampel lirik dev (Tahap 1) | urutan lama (kecuali dulu) membuat 蘋 aksara tunggal `pín` menang atas 蘋果 `píngguǒ`, dan 藉 `jí` atas 藉口 `jièkǒu` | ya: `紅蘋果`, `藉口請` |
| Nama diri CEDICT yang berakhir partikel gramatikal tidak dipakai sebagai kata | pengembangan + sampel lirik dev (Tahap 1) | `美的 [Mei3 di2]` (merek Midea) membuat 最美的邂逅 dibaca `měidí`; hanya enam entri seperti ini di CC-CEDICT (mis. 贴吧, 波罗的) | ya: `最美的邂逅`, `无端的被你` |
| Kata berakhir 的 dengan `dì` hanya dipakai bila ada di `KATA_DI` (目的/标的/中的) | pengembangan + pengetahuan standar (Tahap 1) | 的 `dì` "sasaran" hampir selalu muncul di kata baku; entri lain berakhir partikel `de5` | ya: `无端的被你` |
| 结果 `jiéguǒ` (hasil) lewat override | pengembangan + pengetahuan standar (Tahap 1) | CC-CEDICT menaruh 結果 `jié` + `guǒ` "berbuah" lebih dulu; bacaan "hasil/akhirnya" adalah yang lazim di kamus standar dan di lirik | ya: `结果都一样` |
| 迹/跡 aksara tunggal `jì` | pengetahuan standar (Tahap 1) | kMandarin Unihan memberi `jī` (bacaan Taiwan); standar daratan `jì` | ya: `留下的痕跡` |
| 为 aksara tunggal `wèi` "untuk/karena" | sampel lirik dev (Tahap 1) | wéi muncul di kata majemuk berentri sendiri (认为, 成为, 以为, 作为, 行为); aksara tunggal di lirik hampir selalu `wèi` | ya: `为爱痴狂`, `我认为` |
| 谁/誰 bawaan `shéi`, opsi `shuí` lewat `varianShei` | pengetahuan standar (kebijakan) | keduanya sah dan terdaftar; `shéi` bentuk lisan GB/T 16159-2012, `shuí` bentuk kamus. Opsi disimpan di localStorage bersama opsi lain | ya: `谁在唱歌`, `誰會令你流淚` |

Data yang dibangun ulang memuat set `verba` (1989 aksara yang glosa CEDICT-nya
dimulai "to ..."), dipakai mesin untuk memutuskan apakah 过 sesudah aksara
tunggal adalah partikel aspektual. Angka set lengkap ada di
`docs/AKURASI-MANDARIN.md`.

## 10. Lisensi dan regenerasi data

`public/data-mandarin/pinyin.json` adalah **data**, bukan kode, dan lisensinya
berbeda dari kode MIT:

- CC-CEDICT: **Creative Commons Attribution-ShareAlike 4.0 International**
  (CC BY-SA 4.0), snapshot `2026-12-15T05:09:30Z`, SHA-256
  `820C3572AF885355920C52600A320750A3D5CD90C4C4E786EC8EB5C38AD8FE6F`.
- Unihan: **Unicode License V3**, Unicode 18.0.0 (2026-07-31), SHA-256
  `4C93EA9C1F636451729A840978F1667A53886AF37BA854FDCCE109721C63D43E`.

Teks lengkap kedua lisensi ada di `public/data-mandarin/LICENSE`; provenans,
daftar modifikasi, dan kewajiban share-alike ada di
`public/data-mandarin/README.md`, `NOTICE` §7, dan `docs/LIMITATIONS.md` §19.
Tidak ada glosa/definisi yang disalin ke data; yang disimpan hanya bacaan.

Regenerasi tidak pernah otomatis. `scripts/siapkan-data-mandarin.mjs` tidak
dipanggil `npm run build`, `predev`, atau `.github/workflows/pages.yml`, jadi
build produksi tidak menyentuh jaringan dan tidak gagal ketika sumber naik
versi. Data hanya dibangun ulang bila:

1. ada perubahan aturan yang memang butuh data baru, atau
2. sumber diperbarui dengan sengaja (dengan memeriksa golden set lebih dulu).

Sumber di-pin dengan SHA-256; bila hash tidak cocok, skrip berhenti dan meminta
pemeriksaan golden set. Tanggal, hash, dan versi baru wajib dicatat di dokumen
ini dan di `public/data-mandarin/README.md`. Biaya ruang: 3,29 MB di repo dan
artefak Pages (1,27 MB gzip, 0,94 MB brotli); waktu build tidak bertambah.

