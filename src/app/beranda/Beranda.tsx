import { JudulHalaman } from "../../components/JudulHalaman";
import { useTeks } from "../../lib/i18n/konteks";
import { hashUntuk, KODE_LAGU } from "../../lib/rute";

/**
 * Beranda: penjelasan singkat, empat kartu bahasa, dan cara kerja.
 *
 * Tidak ada Worker, WASM, atau permintaan kamus di sini. Kartu digambar dari
 * `KODE_LAGU`, jadi tautan selalu menuju halaman yang benar-benar ada.
 */
export function Beranda() {
  const { t } = useTeks();
  const langkah = [t.beranda.langkah.pilih, t.beranda.langkah.cari, t.beranda.langkah.unduh];

  return (
    <main className="halaman beranda" id="konten">
      <p className="label">00 // KASETLYRIC</p>
      <JudulHalaman>{t.beranda.judul}</JudulHalaman>
      <p className="beranda-lead">{t.beranda.lead}</p>

      <h2 className="judul-bagian">
        <span className="seksi-nomor">01 /</span> {t.beranda.pilihBahasa}
      </h2>

      <ul className="kartu-bahasa">
        {KODE_LAGU.map((kode) => (
          <li key={kode}>
            <a className="kartu" href={hashUntuk({ halaman: "lagu", kode })}>
              <span className="kartu-aksara" aria-hidden="true">
                {t.bahasa[kode].aksara}
              </span>
              <span className="kartu-nama">{t.bahasa[kode].nama}</span>
              <span className="kartu-teks">{t.bahasa[kode].deskripsi}</span>
              <span className="lencana lencana-netral">{t.bahasa[kode].lencana}</span>
            </a>
          </li>
        ))}
      </ul>

      <h2 className="judul-bagian">
        <span className="seksi-nomor">02 /</span> {t.beranda.caraKerja}
      </h2>

      <ol className="langkah-bahasa">
        {langkah.map((butir, i) => (
          <li key={butir.judul}>
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            <b>{butir.judul}</b>
            <span>{butir.teks}</span>
          </li>
        ))}
      </ol>

      <p className="catatan beranda-privasi">{t.beranda.privasi}</p>
    </main>
  );
}
