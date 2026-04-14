'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Core } from 'cytoscape';
import { GraphState, SelectedNode, ModalType, Person, Skill, Proficiency, Connection } from '@/app/types';
import { loadState, saveState } from '@/app/lib/storage';
import { LayoutMode } from '@/app/lib/graphUtils';
import { FilterMode } from '@/app/components/graph/SkillGraph';
import Sidebar from '@/app/components/ui/Sidebar';
import Controls from '@/app/components/ui/Controls';
import Modal from '@/app/components/ui/Modal';

const SkillGraph = dynamic(() => import('@/app/components/graph/SkillGraph'), { ssr: false });

const PROFICIENCY_LEGEND = [
  { label: 'Learning', color: '#facc15', dashed: true  },
  { label: 'Familiar', color: '#3b82f6', dashed: false },
  { label: 'Expert',   color: '#10b981', dashed: false },
] as const;

const FILTER_META: Record<FilterMode, { border: string; bg: string; color: string }> = {
  all:      { border: '#64748b', bg: 'rgba(100,116,139,0.15)', color: '#94a3b8'  },
  expert:   { border: '#10b981', bg: 'rgba(16,185,129,0.15)',  color: '#10b981'  },
  familiar: { border: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  color: '#3b82f6'  },
  learning: { border: '#facc15', bg: 'rgba(250,204,21,0.15)',  color: '#facc15'  },
};

export default function Home() {
  const [state, setState]               = useState<GraphState>({ people: [], skills: [], connections: [] });
  const [selectedNode, setSelectedNode] = useState<SelectedNode>(null);
  const [modal, setModal]               = useState<ModalType>(null);
  const [layoutMode, setLayoutMode]     = useState<LayoutMode>('horizontal');
  const [filter, setFilter]             = useState<FilterMode>('all');
  const [isDark, setIsDark]             = useState(true);
  const [mounted, setMounted]           = useState(false);
  const cyRef = useRef<Core | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('skillgraph_theme');
    const dark = savedTheme ? savedTheme === 'dark' : true;
    setIsDark(dark);
    document.documentElement.classList.toggle('light', !dark);
    setState(loadState());
    setMounted(true);
  }, []);

  useEffect(() => { if (mounted) saveState(state); }, [state, mounted]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem('skillgraph_theme', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('light', !next);
      return next;
    });
  }, []);

  const addPerson = useCallback((p: Person) =>
    setState((prev) => ({ ...prev, people: [...prev.people, p] })), []);

  const addSkill = useCallback((s: Skill) =>
    setState((prev) => ({ ...prev, skills: [...prev.skills, s] })), []);

  const updatePerson = useCallback((p: Person) => {
    setState((prev) => ({ ...prev, people: prev.people.map((x) => x.id === p.id ? p : x) }));
    setSelectedNode({ type: 'person', data: p });
  }, []);

  const updateSkill = useCallback((s: Skill) => {
    setState((prev) => ({ ...prev, skills: prev.skills.map((x) => x.id === s.id ? s : x) }));
    setSelectedNode({ type: 'skill', data: s });
  }, []);

  const addConnection = useCallback((personId: string, skillId: string, proficiency: Proficiency) =>
    setState((prev) => {
      if (prev.connections.some((c) => c.personId === personId && c.skillId === skillId)) return prev;
      return { ...prev, connections: [...prev.connections, { personId, skillId, proficiency }] };
    }), []);

  const deleteConnection = useCallback((conn: Connection) =>
    setState((prev) => ({
      ...prev,
      connections: prev.connections.filter(
        (c) => !(c.personId === conn.personId && c.skillId === conn.skillId)
      ),
    })), []);

  const deleteNode = useCallback(() => {
    if (!selectedNode) return;
    setState((prev) => selectedNode.type === 'person'
      ? { ...prev,
          people: prev.people.filter((p) => p.id !== selectedNode.data.id),
          connections: prev.connections.filter((c) => c.personId !== selectedNode.data.id) }
      : { ...prev,
          skills: prev.skills.filter((s) => s.id !== selectedNode.data.id),
          connections: prev.connections.filter((c) => c.skillId !== selectedNode.data.id) }
    );
    setSelectedNode(null);
  }, [selectedNode]);

  const handleZoomIn = useCallback(() => {
    const cy = cyRef.current; if (!cy) return;
    cy.zoom({ level: cy.zoom() * 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  }, []);
  const handleZoomOut = useCallback(() => {
    const cy = cyRef.current; if (!cy) return;
    cy.zoom({ level: cy.zoom() / 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  }, []);
  const handleFit = useCallback(() => cyRef.current?.fit(undefined, 48), []);

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</p>
      </div>
    );
  }

  // Shared button style — used for all navbar buttons
  const navBtn: React.CSSProperties = {
    border: '1px solid var(--border)',
    background: 'var(--bg-btn)',
    color: 'var(--text-secondary)',
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden"
      style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* ── Header ── */}
      <header className="flex items-center h-12 flex-shrink-0 px-5"
        style={{ background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }}>

        {/* Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <circle cx="12" cy="5" r="3" /><circle cx="5" cy="19" r="3" /><circle cx="19" cy="19" r="3" />
              <line x1="12" y1="8" x2="5" y2="16" /><line x1="12" y1="8" x2="19" y2="16" />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>SkillGraph</span>
          <span className="text-xs hidden sm:block" style={{ color: 'var(--text-faint)' }}>Team Skill Matrix</span>
        </div>

        {/* Legend */}
        <div className="flex-1 flex items-center justify-center gap-5">
          {PROFICIENCY_LEGEND.map(({ label, color, dashed }) => (
            <div key={label} className="flex items-center gap-2">
              <svg width="20" height="8" className="flex-shrink-0">
                {dashed
                  ? <line x1="0" y1="4" x2="20" y2="4" stroke={color} strokeWidth="2" strokeDasharray="4 2" />
                  : <line x1="0" y1="4" x2="20" y2="4" stroke={color} strokeWidth="2" />
                }
              </svg>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {([
            { label: '+ Person',     m: 'addPerson'     as ModalType },
            { label: '+ Skill',      m: 'addSkill'      as ModalType },
            { label: '+ Connection', m: 'addConnection' as ModalType },
          ]).map(({ label, m }) => (
            <button key={label} onClick={() => setModal(m)}
              className="text-xs px-3 py-1.5 rounded transition-colors hover:opacity-80"
              style={navBtn}>
              {label}
            </button>
          ))}

          <div className="w-px h-4 mx-1" style={{ background: 'var(--border)' }} />

          {/* Layout toggle */}
          <button
            onClick={() => setLayoutMode((prev) => prev === 'horizontal' ? 'vertical' : 'horizontal')}
            title="Toggle layout orientation"
            className="text-xs px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 hover:opacity-80"
            style={navBtn}>
            {layoutMode === 'horizontal' ? (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="3" y1="12" x2="21" y2="12" /><polyline points="8 7 3 12 8 17" /><polyline points="16 7 21 12 16 17" />
                </svg>
                Vertical
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="12" y1="3" x2="12" y2="21" /><polyline points="7 8 12 3 17 8" /><polyline points="7 16 12 21 17 16" />
                </svg>
                Horizontal
              </>
            )}
          </button>

          <div className="w-px h-4 mx-1" style={{ background: 'var(--border)' }} />

          {/* Theme toggle */}
          <button onClick={toggleTheme} title="Toggle theme"
            className="text-xs px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 hover:opacity-80"
            style={navBtn}>
            {isDark ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          state={state}
          selectedNode={selectedNode}
          onUpdatePerson={updatePerson}
          onUpdateSkill={updateSkill}
          onDeleteNode={deleteNode}
          onAddConnection={addConnection}
          onDeleteConnection={deleteConnection}
        />

        <div className="flex-1 overflow-hidden relative">
          <main className="w-full h-full relative overflow-hidden" style={{ background: 'var(--cy-bg)' }}>
            <SkillGraph
              state={state}
              selectedNode={selectedNode}
              layoutMode={layoutMode}
              filter={filter}
              isDark={isDark}
              onSelectNode={setSelectedNode}
              onCyReady={(cy) => { cyRef.current = cy; }}
            />

            {/* Filter pills — float over graph canvas */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
              {(['all', 'expert', 'familiar', 'learning'] as FilterMode[]).map((f) => {
                const meta = FILTER_META[f];
                const isActive = filter === f;
                return (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="text-xs px-3 py-1 rounded-full border transition-colors capitalize"
                    style={{
                      background:  isActive ? meta.bg    : 'var(--bg-btn)',
                      borderColor: isActive ? meta.border : 'var(--border)',
                      color:       isActive ? meta.color  : 'var(--text-muted)',
                    }}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            <div className="absolute bottom-5 right-5 z-10">
              <Controls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onFit={handleFit} />
            </div>

            {state.people.length === 0 && state.skills.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No data yet.</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>Use the buttons above to add people and skills.</p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <Modal
        modal={modal}
        state={state}
        onClose={() => setModal(null)}
        onAddPerson={addPerson}
        onAddSkill={addSkill}
        onAddConnection={addConnection}
      />
    </div>
  );
}
