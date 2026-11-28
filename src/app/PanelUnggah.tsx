import { useRef } from "react";
import { Panel } from "../components/Panel";
import { Tombol } from "../components/Tombol";
import { PilihanGaya } from "../components/PilihanGaya";
import { StatusKamus } from "../components/StatusKamus";
import type { FaseKamus } from "../components/StatusKamus";
import { TEKS } from "../lib/strings";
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
  onBerkas: (berkas: File) => void;
  onTempel: (teks: string) => void;
  onRomanisasi: () => void;
  bisaRomanisasi: boolean;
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
}: PanelUnggahProps) {
  const inputBerkas = useRef<HTMLInputElement>(null);
  const areaTempel = useRef<HTMLTextAreaElement>(null);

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
            />
            <Tombol aria-label="Cari lagu">CARI</Tombol>
          </div>
          <p className="catatan">Pencarian memakai LRCLIB. Aktif di tahap berikutnya.</p>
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
              const berkas = e.target.files?.[0];
              if (berkas) onBerkas(berkas);
            }}
          />
          <Tombol lebar onClick={() => inputBerkas.current?.click()}>
            Pilih berkas .lrc
          </Tombol>
        </div>

        <div className="grup">
          <label className="label" htmlFor="tempel-lrc">
            {TEKS.unggah.tempelTeks}
          </label>
          <textarea
            ref={areaTempel}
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
