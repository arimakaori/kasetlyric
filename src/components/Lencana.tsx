import type { StatusBaris } from "../lib/tipe";
import { TEKS } from "../lib/strings";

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
  return <span className={`lencana ${KELAS[status]}`}>{teks ?? TEKS.status[status]}</span>;
}
