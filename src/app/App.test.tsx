import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { HalamanJepang } from "./jepang/HalamanJepang";
import { HalamanKorea } from "./korea/HalamanKorea";
import { kosongkanGudang } from "./gudang";
import { PenyediaTeks } from "../lib/i18n/konteks";
import type { Bahasa } from "../lib/i18n";

/** Bahasa ditentukan dari `navigator.languages`, jadi test harus menetapkannya. */
function pakaiBahasa(daftar: string[]) {
  vi.stubGlobal("navigator", { languages: daftar, language: daftar[0] });
}

/** Halaman Jepang butuh penyedia teks; `App` sudah punya sendiri. */
function halamanJepang(bahasa: Bahasa): string {
  return renderToString(
    <PenyediaTeks bahasa={bahasa}>
      <HalamanJepang onFaseKamus={() => {}} />
    </PenyediaTeks>,
  );
}

/** Halaman Korea juga butuh penyedia teks. */
function halamanKorea(bahasa: Bahasa): string {
  return renderToString(
    <PenyediaTeks bahasa={bahasa}>
      <HalamanKorea />
    </PenyediaTeks>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  kosongkanGudang();
});

describe("beranda", () => {
  it("merender penjelasan, kartu bahasa, dan cara kerja", () => {
    pakaiBahasa(["id-ID"]);
    const html = renderToString(<App />);

    expect(html).toContain("Unduh lirik .lrc, siap dipakai di pemutar musikmu.");
    expect(html).toContain("Pilih bahasa lagu");
    expect(html).toContain("Cara kerjanya");
    expect(html).toContain('href="#/ja"');
    expect(html).toContain("Jepang");
  });

  it("memakai English bila peramban tidak meminta Indonesia", () => {
    pakaiBahasa(["en-US"]);
    const html = renderToString(<App />);

    expect(html).toContain("Download .lrc lyrics, ready for your music player.");
    expect(html).toContain("How it works");
    expect(html).not.toContain("Cara kerjanya");
  });

  it("tidak merender panel halaman Jepang", () => {
    pakaiBahasa(["id-ID"]);
    const html = renderToString(<App />);

    expect(html).not.toContain('id="tempel-lrc"');
    expect(html).not.toContain('id="seksi-unduh"');
  });

  it("menerjemahkan catatan kaki sesuai bahasa aktif", () => {
    pakaiBahasa(["id-ID"]);
    expect(renderToString(<App />)).toContain("berafiliasi dengan Kaset");

    vi.unstubAllGlobals();
    pakaiBahasa(["en-US"]);
    expect(renderToString(<App />)).toContain("Affiliated with Kaset");
  });
});

describe("halaman Jepang", () => {
  it("merender kerangka tiga panel dalam bahasa Indonesia", () => {
    const html = halamanJepang("id");

    expect(html).toContain("KasetLyric");
    expect(html).toContain("Unggah");
    expect(html).toContain("Pratinjau");
    expect(html).toContain("Unduh");
    expect(html).toContain("Romanisasi");
  });

  it("memakai English pada antarmuka English", () => {
    const html = halamanJepang("en");

    expect(html).toContain("Upload");
    expect(html).toContain("Preview");
    expect(html).toContain("Romanize");
    expect(html).not.toContain("Romanisasi");
  });

  it("menampilkan empty state dan contoh tata letak saat belum ada lirik", () => {
    const html = halamanJepang("id");

    expect(html).toContain("Tidak ada baris");
    expect(html).toContain("Contoh");
  });

  it("menonaktifkan romanisasi selama kamus belum siap", () => {
    const html = halamanJepang("id");

    expect(html).toMatch(/<button[^>]*disabled[^>]*>Romanisasi<\/button>/);
  });

  it("menyediakan jalan kembali ke beranda", () => {
    const html = halamanJepang("id");

    expect(html).toContain('href="#/"');
    expect(html).toContain("Beranda");
  });
});

describe("halaman Korea", () => {
  it("merender alur romanisasi tanpa panel kamus", () => {
    const html = halamanKorea("id");

    expect(html).toContain("Korea");
    expect(html).toContain("Romanisasi");
    expect(html).toContain("Opsi gaya");
    expect(html).toContain("Aturan melintasi spasi");
    expect(html).not.toContain("Kamus UniDic");
  });

  it("memakai English pada antarmuka English", () => {
    const html = halamanKorea("en");

    expect(html).toContain("Rules across spaces");
    expect(html).toContain("Romanize");
    expect(html).not.toContain("Romanisasi");
  });

  it("menonaktifkan tombol selama belum ada baris", () => {
    const html = halamanKorea("id");

    expect(html).toMatch(/<button[^>]*disabled[^>]*>Romanisasi<\/button>/);
  });

  it("menampilkan contoh hasil mesin Korea, bukan teks statis", () => {
    const html = halamanKorea("id");

    expect(html).toContain("hanguk eo");
    expect(html).toContain("hangu geo");
  });

  it("memakai contoh tata letak Korea, bukan Jepang", () => {
    const html = halamanKorea("id");

    expect(html).toContain("밤하늘에 별이 빛나");
    expect(html).toContain("bamhaneure byeori binna");
    expect(html).not.toContain("夜が明けるまで");
  });
});
