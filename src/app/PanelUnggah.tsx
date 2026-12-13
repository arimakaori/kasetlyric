import { useRef, useState } from "react";
import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { PilihanGaya } from "../components/PilihanGaya";
import { StatusKamus } from "../components/StatusKamus";
import type { FaseKamus } from "../components/StatusKamus";
import { useTeks } from "../lib/i18n/konteks";
import type { HasilLrclib } from "../lib/lrclib";
import type { OpsiGaya } from "../lib/opsiGaya";

interface PanelUnggahProps {
  opsi: OpsiGaya;
  onUbahOpsi: (opsi: OpsiGaya) => void;
  faseKamus: FaseKamus;
  terunduh: number;
  total: number;
  onUnduhKamus: () => void;
  onNantiKamus: () => void;
  onCobaLagiKamus: () => void;
  onBerkas: (berkas: File[]) => void;
  onTempel: (teks: string) => void;
  onRomanisasi: () => void;
  bisaRomanisasi: boolean;
  onCari: (kueri: string) => void;
  sedangCari: boolean;
  hasilCari: HasilLrclib[];
  galatCari: string | null;
  onPilihHasil: (hasil: HasilLrclib) => void;
}

function formatDurasi(detik: number, kosong: string): string {
  if (!Number.isFinite(detik) || detik <= 0) return kosong;
  const menit = Math.floor(detik / 60);
  const sisa = Math.floor(detik % 60);
  return `${menit}:${String(sisa).padStart(2, "0")}`;
}

export function PanelUnggah({
  opsi,
  onUbahOpsi,
  faseKamus,
  terunduh,
  total,
  onUnduhKamus,
  onNantiKamus,
  onCobaLagiKamus,
  onBerkas,
  onTempel,
  onRomanisasi,
  bisaRomanisasi,
  onCari,
  sedangCari,
  hasilCari,
  galatCari,
  onPilihHasil,
}: PanelUnggahProps) {
  const { t } = useTeks();
  const inputBerkas = useRef<HTMLInputElement>(null);
  const [kueri, setKueri] = useState("");

  const cari = () => {
    if (kueri.trim().length === 0) return;
    onCari(kueri);
  };

  return (
    <div className="kolom kolom-kiri">
      <Panel nomor="01" judul={t.seksi.unggah} id="seksi-unggah" bracket>
        <div className="grup">
          <label className="label" htmlFor="cari-lagu">
            {t.unggah.cariJudul}
          </label>
          <div className="baris-kontrol">
            <input
              id="cari-lagu"
              className="k-input"
              type="search"
              placeholder={t.unggah.cariTempat}
              autoComplete="off"
              value={kueri}
              onChange={(e) => setKueri(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") cari();
              }}
            />
            <Tombol aria-label={t.unggah.cariAria} onClick={cari} disabled={sedangCari}>
              {sedangCari ? "..." : t.unggah.cariAksi}
            </Tombol>
          </div>

          {galatCari ? (
            <p className="catatan catatan-galat" role="alert">
              {galatCari}
            </p>
          ) : null}

          {hasilCari.length > 0 ? (
            <ul className="daftar-hasil">
              {hasilCari.map((h) => (
                <li key={h.id}>
                  <button type="button" className="hasil" onClick={() => onPilihHasil(h)}>
                    <span className="hasil-judul">{h.judul}</span>
                    <span className="hasil-meta mono">
                      {h.artis || t.hasil.tanpaArtis} ·{" "}
                      {formatDurasi(h.durasi, t.hasil.tanpaDurasi)}
                      {h.lirikSinkron ? ` · ${t.hasil.sinkron}` : ` · ${t.hasil.polos}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {!sedangCari && !galatCari && hasilCari.length === 0 ? (
            <p className="catatan">{t.unggah.infoCari}</p>
          ) : null}
        </div>

        <div className="grup">
          <span className="label">{t.unggah.unggahBerkas}</span>
          <input
            ref={inputBerkas}
            className="sr-only"
            type="file"
            accept=".lrc,text/plain"
            multiple
            onChange={(e) => {
              const berkas = [...(e.target.files ?? [])];
              if (berkas.length > 0) onBerkas(berkas);
              e.target.value = "";
            }}
          />
          <Tombol lebar onClick={() => inputBerkas.current?.click()}>
            {t.unggah.pilihBerkas}
          </Tombol>
          <p className="catatan">{t.unggah.infoBerkas}</p>
        </div>

        <div className="grup">
          <label className="label" htmlFor="tempel-lrc">
            {t.unggah.tempelTeks}
          </label>
          <textarea
            id="tempel-lrc"
            className="k-input"
            rows={6}
            placeholder={t.unggah.tempelTempat}
            spellCheck={false}
            onChange={(e) => onTempel(e.target.value)}
          />
        </div>

        <Tombol
          varian="utama"
          lebar
          onClick={onRomanisasi}
          disabled={!bisaRomanisasi}
          title={bisaRomanisasi ? undefined : t.kamus.perluKamus}
        >
          {t.unggah.romanisasi}
        </Tombol>
      </Panel>

      <Panel nomor="01.1" judul={t.seksi.opsiGaya} id="seksi-opsi">
        <PilihanGaya opsi={opsi} onUbah={onUbahOpsi} />
      </Panel>

      <Panel nomor="01.2" judul={t.seksi.kamus} id="seksi-kamus">
        <StatusKamus
          fase={faseKamus}
          terunduh={terunduh}
          total={total}
          onUnduh={onUnduhKamus}
          onNanti={onNantiKamus}
          onCobaLagi={onCobaLagiKamus}
        />
      </Panel>
    </div>
  );
}
