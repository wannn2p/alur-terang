import { Controls, ReactFlow, type AriaLabelConfig } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { Alur } from "../../domain/alur.ts";
import { teksDiagram as t } from "../../i18n/id.ts";
import { susunDiagram } from "./susunDiagram.ts";

const ariaLabelConfig: Partial<AriaLabelConfig> = {
  "node.a11yDescription.default": t.deskripsiSimpul,
  "node.a11yDescription.keyboardDisabled": t.deskripsiSimpul,
  "edge.a11yDescription.default": t.deskripsiGaris,
  "controls.ariaLabel": t.kendali,
  "controls.zoomIn.ariaLabel": t.perbesar,
  "controls.zoomOut.ariaLabel": t.perkecil,
  "controls.fitView.ariaLabel": t.paskan,
};

export function DiagramAlur({ alur }: { alur: Alur }) {
  const { nodes, edges } = susunDiagram(alur);
  if (nodes.length === 0) return null;

  return (
    <div className="h-125 w-full">
      <ReactFlow
        key={JSON.stringify(nodes.map((n) => [n.id, n.position]))}
        nodes={nodes}
        edges={edges}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesFocusable={false}
        zoomOnScroll={false}
        preventScrolling={false}
        ariaLabelConfig={ariaLabelConfig}
        minZoom={0.02}
        fitView
      >
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
