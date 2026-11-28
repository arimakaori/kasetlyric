import { useRef, useState } from "react";
import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { PilihanGaya } from "../components/PilihanGaya";
import { StatusKamus } from "../components/StatusKamus";
import type { FaseKamus } from "../components/StatusKamus";
import { TEKS } from "../lib/strings";
import type { OpsiGaya } from "../lib/opsiGaya";
import type { HasilLrclib } from "../lib/lrclib";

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

function formatDurasi(detik: number): string {
  if (!Number.isFinite(detik) || detik <= 0) return "--:--";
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
  const inputBerkas = useRef<HTMLInputElement>(null);
  const [kueri, setKueri] = useState("");

  const cari = () => {
    if (kueri.trim().length === 0) return;
    onCari(kueri);
  };

  return (
    <div className="kolom kolom-kiri">
      <Panel nomor="01" judul={TEKS.seksi.unggah} id="seksi-unggah" bracket>
        <div className="grup">
          <label className="label" htmlFor="cari-lagu">
            {TEKS.unggah.cariJudul}
          </label>
          <div className="baris-kontrol">
            <input
              id="cari-lagu"
              className="k-input"
              type="search"
              placeholder={TEKS.unggah.cariTempat}
              autoComplete="off"
              value={kueri}
              onChange={(e) => setKueri(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") cari();
              }}
            />
            <Tombol aria-label="Cari lagu" onClick={cari} disabled={sedangCari}>
              {sedangCari ? "..." : "CARI"}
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
                      {h.artis || "tanpa artis"} · {formatDurasi(h.durasi)}
                      {h.lirikSinkron ? " · sinkron" : " · polos"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {!sedangCari && !galatCari && hasilCari.length === 0 ? (
            <p className="catatan">Pencarian memakai LRCLIB, tanpa akun.</p>
          ) : null}
        </div>

        <div className="grup">
          <span className="label">{TEKS.unggah.unggahBerkas}</span>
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
            Pilih berkas .lrc
          </Tombol>
          <p className="catatan">Pilih lebih dari satu untuk mengunduh hasil sebagai .zip.</p>
        </div>

        <div className="grup">
          <label className="label" htmlFor="tempel-lrc">
            {TEKS.unggah.tempelTeks}
          </label>
          <textarea
            id="tempel-lrc"
            className="k-input"
            rows={6}
            placeholder={TEKS.unggah.tempelTempat}
            spellCheck={false}
            onChange={(e) => onTempel(e.target.value)}
          />
        </div>

        <Tombol
          varian="utama"
          lebar
          onClick={onRomanisasi}
          disabled={!bisaRomanisasi}
          title={bisaRomanisasi ? undefined : TEKS.kamus.perluKamus}
        >
          {TEKS.unggah.romanisasi}
        </Tombol>
      </Panel>

      <Panel nomor="01.1" judul={TEKS.unggah.opsiGaya} id="seksi-opsi">
        <PilihanGaya opsi={opsi} onUbah={onUbahOpsi} />
      </Panel>

      <Panel nomor="01.2" judul="Kamus" id="seksi-kamus">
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
