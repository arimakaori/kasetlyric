import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { HalamanJepang } from "./jepang/HalamanJepang";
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
