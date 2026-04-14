// eslint-disable-next-line @typescript-eslint/no-explicit-any
const graphStyles: any[] = [
  /* ── Base node ── */
  {
    selector: 'node',
    style: {
      'font-family': 'Inter, system-ui, sans-serif',
      'text-valign': 'center',
      'text-halign': 'center',
      'text-wrap': 'wrap',
      'border-width': 2,
      'transition-property': 'opacity, border-color, border-width, width, height',
      'transition-duration': 150,
      cursor: 'pointer',
    },
  },

  /* ── Person node ── */
  {
    selector: 'node[type="person"]',
    style: {
      shape: 'ellipse',
      width: 74,
      height: 74,
      'background-color': '#4f46e5',
      'border-color': '#6366f1',
      'border-width': 2,
      label: 'data(label)',
      'font-size': 11,
      'font-weight': 600,
      'text-max-width': '66px',
      color: '#e0e7ff',
    },
  },

  /* ── Skill node ── */
  {
    selector: 'node[type="skill"]',
    style: {
      shape: 'round-rectangle',
      width: 100,
      height: 36,
      'background-color': '#1e293b',
      'border-color': '#64748b',   // brighter border for visibility
      'border-width': 1.5,
      label: 'data(label)',
      'font-size': 11,
      'font-weight': 500,
      'text-max-width': '90px',
      color: '#cbd5e1',            // brighter text than before (#94a3b8)
    },
  },

  /* ── Hover: person ── */
  {
    selector: 'node[type="person"]:active, node[type="person"].hovered',
    style: {
      width: 80,
      height: 80,
      'border-color': '#a5b4fc',
      'border-width': 3,
    },
  },

  /* ── Hover: skill ── */
  {
    selector: 'node[type="skill"]:active, node[type="skill"].hovered',
    style: {
      width: 106,
      height: 40,
      'border-color': '#94a3b8',
      'border-width': 2.5,
    },
  },

  /* ── Edges (base) ── */
  {
    selector: 'edge',
    style: {
      width: 2,
      'curve-style': 'unbundled-bezier',
      'control-point-distances': 'data(cpd)',
      'control-point-weights': 0.5,
      'target-arrow-shape': 'triangle',
      'target-arrow-color': '#475569',
      'line-color': '#475569',
      'line-style': 'solid',
      opacity: 0.75,
      'z-index': 1,
      label: '',
      'font-size': 10,
      'font-weight': 500,
      color: '#f1f5f9',
      'text-background-color': '#0f172a',
      'text-background-opacity': 0.9,
      'text-background-padding': '2px',
      'text-background-shape': 'roundrectangle',
      'text-rotation': 'autorotate',
      'text-margin-y': -7,
      'transition-property': 'opacity, line-color, width',
      'transition-duration': 150,
    },
  },

  /* ── Edge proficiency colours ── */
  {
    selector: "edge[proficiency = 'learning']",
    style: {
      width: 1.5,
      'line-style': 'dashed',
      'line-dash-pattern': [5, 3],
      'line-color': '#facc15',
      'target-arrow-color': '#facc15',
    },
  },
  {
    selector: "edge[proficiency = 'familiar']",
    style: {
      width: 2.5,
      'line-style': 'solid',
      'line-color': '#3b82f6',
      'target-arrow-color': '#3b82f6',
    },
  },
  {
    selector: "edge[proficiency = 'expert']",
    style: {
      width: 4,
      'line-style': 'solid',
      'line-color': '#10b981',
      'target-arrow-color': '#10b981',
    },
  },

  /* ── Dimmed ── */
  {
    selector: '.dimmed',
    style: { opacity: 0.08 },
  },

  /* ── Highlighted ── */
  {
    selector: '.highlighted',
    style: { opacity: 1, 'z-index': 10 },
  },
  {
    selector: 'node.highlighted',
    style: {
      'border-color': '#c7d2fe',
      'border-width': 3,
    },
  },
  {
    selector: 'edge.highlighted',
    style: {
      width: 3,
      label: 'data(label)',
    },
  },
  {
    selector: "edge.highlighted[proficiency = 'learning']",
    style: { width: 2 },
  },
  {
    selector: "edge.highlighted[proficiency = 'expert']",
    style: { width: 5 },
  },

  /* ── Selected fallback ── */
  {
    selector: 'node:selected',
    style: {
      'border-color': '#c7d2fe',
      'border-width': 3,
    },
  },
];

export default graphStyles;
