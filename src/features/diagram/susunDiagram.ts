import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "@xyflow/react";
import type { Alur } from "../../domain/alur.ts";
import { nomorkan } from "../../domain/nomorkan.ts";
import { arahBerlaku, tujuanDi } from "../../domain/sunting.ts";
import { teksDiagram as t, teksFormulir } from "../../i18n/id.ts";

export const LEBAR_SIMPUL = 240;
export const TINGGI_SIMPUL = 110;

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
      style: { width: LEBAR_SIMPUL, height: TINGGI_SIMPUL, overflowWrap: "anywhere" },
      data: { label: `${nomor}. ${langkah.teks}` },
      ariaLabel: t.simpul(nomor, teksFormulir.namaJenis[langkah.jenis], langkah.teks),
    };
  });

  return { nodes, edges };
}
