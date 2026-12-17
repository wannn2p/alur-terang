import { ReactFlow } from '@xyflow/react'
import type { AriaLabelConfig, Edge, Node } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

const nodes: Node[] = [
  {
    id: '1',
    position: { x: 0, y: 100 },
    data: { label: 'Pasien datang' },
    ariaLabel: 'Langkah 1, mulai: Pasien datang',
  },
  {
    id: '2',
    position: { x: 250, y: 100 },
    data: { label: 'Pasien baru?' },
    ariaLabel: 'Langkah 2, pertanyaan: Pasien baru?',
  },
  {
    id: '3',
    position: { x: 500, y: 100 },
    data: { label: 'Selesai' },
    ariaLabel: 'Langkah 3, selesai: Selesai',
  },
]

const edges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    ariaLabel: 'Dari langkah 1 ke langkah 2',
  },
  {
    id: 'e2-3',
    source: '2',
    target: '3',
    ariaLabel: 'Dari langkah 2 ke langkah 3',
  },
]

const ariaLabelConfig: Partial<AriaLabelConfig> = {
  'node.a11yDescription.default': 'Simpul alur layanan.',
  'node.a11yDescription.keyboardDisabled': 'Simpul alur layanan.',
  'edge.a11yDescription.default': 'Penghubung antar simpul.',
}

export function DiagramAlur() {
  return (
    <div style={{ width: '100%', height: '500px' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodesDraggable={false}
        ariaLabelConfig={ariaLabelConfig}
        fitView
      />
    </div>
  )
}
