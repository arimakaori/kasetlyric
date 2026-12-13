import type { StatusBaris } from "../lib/tipe";
import { useTeks } from "../lib/i18n/konteks";

const KELAS: Record<StatusBaris, string> = {
  siap: "lencana-siap",
  lewat: "lencana-lewat",
  diedit: "lencana-diedit",
  gagal: "lencana-gagal",
  menunggu: "lencana-kamus",
};

interface LencanaProps {
  status: StatusBaris;
  /** Teks pengganti; bawaan memakai label status. */
  teks?: string;
}

export function Lencana({ status, teks }: LencanaProps) {
  const { t } = useTeks();
  return <span className={`lencana ${KELAS[status]}`}>{teks ?? t.status[status]}</span>;
}
