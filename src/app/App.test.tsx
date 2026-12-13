import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { App } from "./App";

/** Bahasa ditentukan dari `navigator.languages`, jadi test harus menetapkannya. */
function pakaiBahasa(daftar: string[]) {
  vi.stubGlobal("navigator", { languages: daftar, language: daftar[0] });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("merender kerangka tiga panel tanpa error dalam bahasa Indonesia", () => {
    pakaiBahasa(["id-ID"]);
    const html = renderToString(<App />);

    expect(html).toContain("KasetLyric");
    expect(html).toContain("Unggah");
    expect(html).toContain("Pratinjau");
    expect(html).toContain("Unduh");
    expect(html).toContain("Romanisasi");
  });

  it("memakai English bila peramban tidak meminta Indonesia", () => {
    pakaiBahasa(["en-US"]);
    const html = renderToString(<App />);

    expect(html).toContain("Upload");
    expect(html).toContain("Preview");
    expect(html).toContain("Romanize");
    expect(html).not.toContain("Romanisasi");
  });

  it("menampilkan empty state dan contoh tata letak saat belum ada lirik", () => {
    pakaiBahasa(["id-ID"]);
    const html = renderToString(<App />);

    expect(html).toContain("Tidak ada baris");
    expect(html).toContain("Contoh");
  });

  it("menonaktifkan romanisasi selama kamus belum siap", () => {
    pakaiBahasa(["id-ID"]);
    const html = renderToString(<App />);

    expect(html).toMatch(/<button[^>]*disabled[^>]*>Romanisasi<\/button>/);
  });

  it("menerjemahkan catatan kaki sesuai bahasa aktif", () => {
    pakaiBahasa(["id-ID"]);
    expect(renderToString(<App />)).toContain("berafiliasi dengan Kaset");

    vi.unstubAllGlobals();
    pakaiBahasa(["en-US"]);
    expect(renderToString(<App />)).toContain("Affiliated with Kaset");
  });
});
