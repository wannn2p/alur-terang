import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";
import type { CSSProperties } from "react";
import type { Alur, Langkah } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { arahBerlaku, tujuanDi, type Jenis } from "../../domain/sunting.ts";
import { teksDiagram as t, teksFormulir } from "../../i18n/id.ts";

export const LEBAR_SIMPUL = 240;
export const TINGGI_SIMPUL = 110;

const SEGI_ENAM = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110" preserveAspectRatio="none"><polygon points="24,1 216,1 239,55 216,109 24,109 1,55" fill="white" stroke="#1a192b" vector-effect="non-scaling-stroke"/></svg>',
)}")`;

const BENTUK: Record<Jenis, CSSProperties> = {
  mulai: { borderRadius: 9999, border: "1px solid #1a192b" },
  langkah: { borderRadius: 4, border: "1px solid #1a192b" },
  pertanyaan: { border: "none", background: `${SEGI_ENAM} center / 100% 100% no-repeat` },
  selesai: { borderRadius: 9999, border: "6px double #1a192b" },
};

function tujuanSimpul(langkah: Langkah, nomorDari: Map<string, number>): string {
  if (langkah.jenis === "selesai") return t.akhirAlur;
  if (langkah.jenis === "pertanyaan") {
    const ya = langkah.ya === undefined ? undefined : nomorDari.get(langkah.ya);
    const tidak = langkah.tidak === undefined ? undefined : nomorDari.get(langkah.tidak);
    return t.cabangPertanyaan(t.tujuanCabang(ya), t.tujuanCabang(tidak));
  }
  const lanjut = langkah.lanjut === undefined ? undefined : nomorDari.get(langkah.lanjut);
  return lanjut === undefined ? t.belumLanjut : t.lanjutKe(lanjut);
}

export function susunDiagram(alur: Alur): { nodes: Node[]; edges: Edge[] } {
  const daftar = nomorkan(alur);
  const nomorDari = new Map(daftar.map((b) => [b.langkah.id, b.nomor]));

  const edges: Edge[] = [];
  for (const { nomor, langkah } of daftar) {
    const perTujuan = new Map<string, string[]>();
    for (const arah of arahBerlaku(langkah)) {
      const tujuan = tujuanDi(langkah, arah);
      if (tujuan === undefined || tujuan === langkah.id || !nomorDari.has(tujuan)) continue;
      const label = perTujuan.get(tujuan) ?? [];
      if (arah !== "lanjut") label.push(t[arah]);
      perTujuan.set(tujuan, label);
    }
    for (const [tujuan, daftarLabel] of perTujuan) {
      const label = daftarLabel.join(" / ") || undefined;
      edges.push({
        id: `${langkah.id}-${tujuan}`,
        source: langkah.id,
        target: tujuan,
        label,
        ariaLabel: t.garis(nomor, nomorDari.get(tujuan)!, label),
      });
    }
  }

  const graf = new dagre.graphlib.Graph();
  graf.setGraph({ rankdir: "TB", nodesep: 60, ranksep: 80 });
  graf.setDefaultEdgeLabel(() => ({}));
  for (const { langkah } of daftar) graf.setNode(langkah.id, { width: LEBAR_SIMPUL, height: TINGGI_SIMPUL });
  for (const e of edges) graf.setEdge(e.source, e.target);
  dagre.layout(graf);

  const nodes: Node[] = daftar.map(({ nomor, langkah }) => {
    const { x, y } = graf.node(langkah.id);
    return {
      id: langkah.id,
      type: langkah.jenis === "selesai" ? "output" : "default",
      position: { x: x - LEBAR_SIMPUL / 2, y: y - TINGGI_SIMPUL / 2 },
      style: {
        ...BENTUK[langkah.jenis],
        width: LEBAR_SIMPUL,
        height: TINGGI_SIMPUL,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "4px 24px",
        overflow: "hidden",
        overflowWrap: "anywhere",
        whiteSpace: "pre-line",
      },
      data: { label: `${nomor}. ${t.jenisSingkat[langkah.jenis]}\n${langkah.teks}` },
      ariaLabel: t.simpul(nomor, teksFormulir.namaJenis[langkah.jenis], langkah.teks, tujuanSimpul(langkah, nomorDari)),
    };
  });

  return { nodes, edges };
}
