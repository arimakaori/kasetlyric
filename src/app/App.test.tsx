import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { App } from "./App";

describe("App", () => {
  it("merender kerangka tiga panel tanpa error", () => {
    const html = renderToString(<App />);

    expect(html).toContain("KasetLyric");
    expect(html).toContain("Unggah");
    expect(html).toContain("Pratinjau");
    expect(html).toContain("Unduh");
    expect(html).toContain("Romanisasi");
  });

  it("menampilkan empty state dan contoh tata letak saat belum ada lirik", () => {
    const html = renderToString(<App />);

    expect(html).toContain("Tidak ada baris");
    expect(html).toContain("Contoh");
  });

  it("menonaktifkan romanisasi selama kamus belum siap", () => {
    const html = renderToString(<App />);

    expect(html).toMatch(/<button[^>]*disabled[^>]*>Romanisasi<\/button>/);
  });
});
