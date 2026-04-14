'use client';

import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import { Core } from 'cytoscape';
import { GraphState, SelectedNode, Proficiency } from '@/app/types';
import { buildElements, LayoutMode } from '@/app/lib/graphUtils';

export type FilterMode = 'all' | Proficiency;

interface Tooltip { x: number; y: number; lines: string[] }

interface Props {
  state: GraphState;
  selectedNode: SelectedNode;
  layoutMode: LayoutMode;
  filter: FilterMode;
  isDark: boolean;
  onSelectNode: (node: SelectedNode) => void;
  onCyReady?: (cy: Core) => void;
}

export default function SkillGraph({ state, selectedNode, layoutMode, filter, isDark, onSelectNode, onCyReady }: Props) {
  const cyRef      = useRef<Core | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const elements   = buildElements(state, layoutMode);

  const graphKey = state.connections
    .map((c) => `${c.personId}-${c.skillId}-${c.proficiency}`)
    .sort()
    .join('|') + (isDark ? '-dark' : '-light');

  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  /* ── Theme-aware Cytoscape stylesheet ── */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stylesheet: any[] = useMemo(() => [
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
    {
      selector: 'node[type="person"]',
      style: {
        shape: 'ellipse',
        width: 74, height: 74,
        'background-color': '#4f46e5',
        'border-color': '#6366f1',
        'border-width': 2,
        label: 'data(label)',
        'font-size': 11, 'font-weight': 600,
        'text-max-width': '66px',
        color: isDark ? '#e0e7ff' : '#ffffff',
      },
    },
    {
      selector: 'node[type="skill"]',
      style: {
        shape: 'round-rectangle',
        width: 100, height: 36,
        'background-color': isDark ? '#1e293b' : '#ffffff',
        'border-color':     isDark ? '#64748b' : '#94a3b8',
        'border-width': 1.5,
        label: 'data(label)',
        'font-size': 11, 'font-weight': 500,
        'text-max-width': '90px',
        color: isDark ? '#cbd5e1' : '#1e293b',
      },
    },
    {
      selector: 'node[type="person"]:active, node[type="person"].hovered',
      style: { width: 80, height: 80, 'border-color': '#a5b4fc', 'border-width': 3 },
    },
    {
      selector: 'node[type="skill"]:active, node[type="skill"].hovered',
      style: { width: 106, height: 40, 'border-color': isDark ? '#94a3b8' : '#64748b', 'border-width': 2.5 },
    },
    {
      selector: 'edge',
      style: {
        width: 2,
        'curve-style': 'unbundled-bezier',
        'control-point-distances': 'data(cpd)',
        'control-point-weights': 0.5,
        'target-arrow-shape': 'triangle',
        'target-arrow-color': isDark ? '#475569' : '#94a3b8',
        'line-color':         isDark ? '#475569' : '#94a3b8',
        'line-style': 'solid',
        opacity: 0.75,
        'z-index': 1,
        label: '',
        'font-size': 10, 'font-weight': 500,
        color: isDark ? '#f1f5f9' : '#0f172a',
        'text-background-color':   isDark ? '#0f172a' : '#ffffff',
        'text-background-opacity': 0.9,
        'text-background-padding': '2px',
        'text-background-shape': 'roundrectangle',
        'text-rotation': 'autorotate',
        'text-margin-y': -7,
        'transition-property': 'opacity, line-color, width',
        'transition-duration': 150,
      },
    },
    {
      selector: "edge[proficiency = 'learning']",
      style: {
        width: 1.5,
        'line-style': 'dashed',
        'line-dash-pattern': [5, 3],
        'line-color':        isDark ? '#facc15' : '#ca8a04',
        'target-arrow-color': isDark ? '#facc15' : '#ca8a04',
      },
    },
    {
      selector: "edge[proficiency = 'familiar']",
      style: {
        width: 2.5,
        'line-style': 'solid',
        'line-color':        isDark ? '#3b82f6' : '#2563eb',
        'target-arrow-color': isDark ? '#3b82f6' : '#2563eb',
      },
    },
    {
      selector: "edge[proficiency = 'expert']",
      style: {
        width: 4,
        'line-style': 'solid',
        'line-color':        isDark ? '#10b981' : '#059669',
        'target-arrow-color': isDark ? '#10b981' : '#059669',
      },
    },
    { selector: '.dimmed',      style: { opacity: 0.08 } },
    { selector: '.highlighted', style: { opacity: 1, 'z-index': 10 } },
    {
      selector: 'node.highlighted',
      style: { 'border-color': '#c7d2fe', 'border-width': 3 },
    },
    {
      selector: 'edge.highlighted',
      style: { width: 3, label: 'data(label)' },
    },
    {
      selector: "edge.highlighted[proficiency = 'learning']",
      style: { width: 2 },
    },
    {
      selector: "edge.highlighted[proficiency = 'expert']",
      style: { width: 5 },
    },
    {
      selector: 'node:selected',
      style: { 'border-color': '#c7d2fe', 'border-width': 3 },
    },
  ], [isDark]);

  /* ── Update graph background when theme changes ── */
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const container = cy.container();
    if (container) container.style.background = isDark ? '#0f172a' : '#f1f5f9';
    cy.style(stylesheet).update();
  }, [isDark, stylesheet]);

  /* ── Highlight ── */
  const applyHighlight = useCallback((cy: Core, nodeId: string | null) => {
    cy.elements().removeClass('highlighted dimmed');
    if (!nodeId) return;
    const selected       = cy.getElementById(nodeId);
    const connectedEdges = selected.connectedEdges();
    const connectedNodes = connectedEdges.connectedNodes();
    cy.elements().addClass('dimmed');
    selected.addClass('highlighted').removeClass('dimmed');
    connectedEdges.addClass('highlighted').removeClass('dimmed');
    connectedNodes.addClass('highlighted').removeClass('dimmed');
  }, []);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    if (selectedNode) {
      const id = selectedNode.type === 'person'
        ? `person-${selectedNode.data.id}`
        : `skill-${selectedNode.data.id}`;
      applyHighlight(cy, id);
    } else {
      applyHighlight(cy, null);
    }
  }, [selectedNode, applyHighlight]);

  /* ── Filter ── */
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.edges().forEach((edge) => {
      const prof = edge.data('proficiency') as Proficiency;
      edge.style('display', filter === 'all' || prof === filter ? 'element' : 'none');
    });
  }, [filter]);

  /* ── Layout ── */
  const runLayout = useCallback((cy: Core) => {
    cy.layout({ name: 'preset', padding: 60, fit: true }).run();
  }, []);

  /* ── Init ── */
  const handleCyInit = useCallback((cy: Core) => {
    cyRef.current = cy;
    onCyReady?.(cy);
    const container = cy.container();
    if (container) container.style.background = isDark ? '#0f172a' : '#f1f5f9';

    cy.on('tap', 'node', (evt) => {
      const node  = evt.target;
      const type  = node.data('type') as 'person' | 'skill';
      const rawId = node.data('rawId') as string;
      if (type === 'person') {
        const person = state.people.find((p) => p.id === rawId);
        if (person) onSelectNode({ type: 'person', data: person });
      } else {
        const skill = state.skills.find((s) => s.id === rawId);
        if (skill) onSelectNode({ type: 'skill', data: skill });
      }
    });

    cy.on('tap', (evt) => { if (evt.target === cy) onSelectNode(null); });

    cy.on('mouseover', 'node', (evt) => {
      (cy.container() as HTMLElement).style.cursor = 'pointer';
      evt.target.addClass('hovered');
      const node  = evt.target;
      const type  = node.data('type') as 'person' | 'skill';
      const rawId = node.data('rawId') as string;
      const pos   = evt.renderedPosition ?? { x: 0, y: 0 };
      let lines: string[] = [];
      if (type === 'person') {
        const person     = state.people.find((p) => p.id === rawId);
        const skillCount = state.connections.filter((c) => c.personId === rawId).length;
        if (person) lines = [person.name, person.role, `${skillCount} skill${skillCount !== 1 ? 's' : ''}`];
      } else {
        const skill       = state.skills.find((s) => s.id === rawId);
        const peopleCount = state.connections.filter((c) => c.skillId === rawId).length;
        if (skill) lines = [skill.name, skill.category, `${peopleCount} person${peopleCount !== 1 ? 's' : ''}`];
      }
      setTooltip({ x: pos.x, y: pos.y, lines });
    });

    cy.on('mousemove', 'node', (evt) => {
      const pos = evt.renderedPosition ?? { x: 0, y: 0 };
      setTooltip((prev) => prev ? { ...prev, x: pos.x, y: pos.y } : prev);
    });

    cy.on('mouseout', 'node', (evt) => {
      (cy.container() as HTMLElement).style.cursor = 'default';
      evt.target.removeClass('hovered');
      setTooltip(null);
    });

    runLayout(cy);
  }, [state, isDark, onSelectNode, onCyReady, runLayout]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    runLayout(cy);
  }, [state.people.length, state.skills.length, layoutMode, runLayout]);

  const tooltipBg     = isDark ? 'rgba(15,23,42,0.97)' : 'rgba(255,255,255,0.97)';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipText   = isDark ? '#f1f5f9'  : '#0f172a';
  const tooltipSub    = isDark ? '#94a3b8'  : '#64748b';
  const tooltipMuted  = isDark ? '#64748b'  : '#94a3b8';

  return (
    <div ref={wrapperRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <CytoscapeComponent
        key={graphKey}
        elements={elements}
        stylesheet={stylesheet}
        cy={handleCyInit}
        style={{ width: '100%', height: '100%' }}
        minZoom={0.2}
        maxZoom={3}
        wheelSensitivity={0.3}
      />

      {tooltip && (
        <div
          style={{
            left: tooltip.x + 14,
            top: tooltip.y - 10,
            background: tooltipBg,
            border: `1px solid ${tooltipBorder}`,
          }}
          className="absolute z-20 pointer-events-none px-2.5 py-2 rounded-lg shadow-xl text-xs leading-relaxed"
        >
          <p className="font-semibold" style={{ color: tooltipText }}>{tooltip.lines[0]}</p>
          {tooltip.lines[1] && <p style={{ color: tooltipSub }}>{tooltip.lines[1]}</p>}
          {tooltip.lines[2] && <p className="mt-0.5" style={{ color: tooltipMuted }}>{tooltip.lines[2]}</p>}
        </div>
      )}
    </div>
  );
}
