'use client';

import { useState, useEffect } from 'react';
import { GraphState, SelectedNode, Connection, Proficiency, Person, Skill } from '@/app/types';
import { PROFICIENCY_COLORS } from '@/app/lib/graphUtils';

interface Props {
  selectedNode: SelectedNode;
  state: GraphState;
  onUpdatePerson: (p: Person) => void;
  onUpdateSkill: (s: Skill) => void;
  onDeleteNode: () => void;
  onAddConnection: (personId: string, skillId: string, proficiency: Proficiency) => void;
  onDeleteConnection: (conn: Connection) => void;
}

const PROFICIENCY_OPTIONS: Proficiency[] = ['learning', 'familiar', 'expert'];

const BADGE: Record<Proficiency, { bg: string; color: string }> = {
  learning: { bg: 'rgba(250,204,21,0.12)',  color: '#facc15' },
  familiar: { bg: 'rgba(59,130,246,0.12)',  color: '#3b82f6' },
  expert:   { bg: 'rgba(16,185,129,0.12)',  color: '#10b981' },
};

export default function DetailPanel({
  selectedNode, state,
  onUpdatePerson, onUpdateSkill, onDeleteNode,
  onAddConnection, onDeleteConnection,
}: Props) {
  const [name, setName]                     = useState('');
  const [secondary, setSecondary]           = useState('');
  const [savedName, setSavedName]           = useState('');
  const [savedSecondary, setSavedSecondary] = useState('');
  const [saveFlash, setSaveFlash]           = useState(false);
  const [addItemId, setAddItemId]           = useState('');
  const [addProficiency, setAddProficiency] = useState<Proficiency>('familiar');

  const isPerson = selectedNode?.type === 'person';

  useEffect(() => {
    if (!selectedNode) return;
    const n = selectedNode.data.name;
    const s = selectedNode.type === 'person' ? selectedNode.data.role : selectedNode.data.category;
    setName(n); setSavedName(n);
    setSecondary(s); setSavedSecondary(s);
    setAddItemId('');
    setAddProficiency('familiar');
    setSaveFlash(false);
  }, [selectedNode]);

  if (!selectedNode) return null;

  const isDirty = name.trim() !== savedName || secondary.trim() !== savedSecondary;

  const handleSave = () => {
    if (!name.trim() || !isDirty) return;
    if (selectedNode.type === 'person') {
      onUpdatePerson({ ...selectedNode.data, name: name.trim(), role: secondary.trim() });
    } else {
      onUpdateSkill({ ...selectedNode.data, name: name.trim(), category: secondary.trim() });
    }
    setSavedName(name.trim());
    setSavedSecondary(secondary.trim());
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 2000);
  };

  const connections: Array<{ conn: Connection; label: string; sub: string }> = isPerson
    ? state.connections
        .filter((c) => c.personId === selectedNode.data.id)
        .map((c) => {
          const sk = state.skills.find((s) => s.id === c.skillId);
          return { conn: c, label: sk?.name ?? c.skillId, sub: sk?.category ?? '' };
        })
    : state.connections
        .filter((c) => c.skillId === selectedNode.data.id)
        .map((c) => {
          const pe = state.people.find((p) => p.id === c.personId);
          return { conn: c, label: pe?.name ?? c.personId, sub: pe?.role ?? '' };
        });

  const order: Record<Proficiency, number> = { expert: 0, familiar: 1, learning: 2 };
  connections.sort((a, b) => order[a.conn.proficiency] - order[b.conn.proficiency]);

  const connectedIds = new Set(
    isPerson ? connections.map((x) => x.conn.skillId) : connections.map((x) => x.conn.personId)
  );
  const availableItems = isPerson
    ? state.skills.filter((s) => !connectedIds.has(s.id))
    : state.people.filter((p) => !connectedIds.has(p.id));

  const handleAdd = () => {
    if (!addItemId) return;
    if (isPerson) {
      onAddConnection(selectedNode.data.id, addItemId, addProficiency);
    } else {
      onAddConnection(addItemId, selectedNode.data.id, addProficiency);
    }
    setAddItemId('');
    setAddProficiency('familiar');
  };

  const inputStyle = {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
  };

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-muted)' }}>
          {isPerson ? 'Person' : 'Skill'}
        </span>
        <button
          onClick={onDeleteNode}
          title="Delete node"
          className="flex items-center gap-1 text-xs text-red-500/50 hover:text-red-400 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
          Delete
        </button>
      </div>

      {/* ── Edit fields ── */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {isPerson ? 'Name' : 'Skill Name'}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder={isPerson ? 'Full name' : 'Skill name'}
            className="w-full rounded-md px-3 py-2 text-sm font-medium focus:outline-none transition-colors"
            style={inputStyle}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {isPerson ? 'Role' : 'Category'}
          </label>
          <input
            type="text"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder={isPerson ? 'e.g. Frontend Engineer' : 'e.g. Frontend'}
            className="w-full rounded-md px-3 py-2 text-sm focus:outline-none transition-colors"
            style={inputStyle}
          />
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-xs transition-opacity duration-300 ${saveFlash ? 'text-emerald-400 opacity-100' : 'opacity-0'}`}>
            Saved
          </span>
          <button
            onClick={handleSave}
            disabled={!isDirty || !name.trim()}
            className="px-4 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>

      <div className="h-px" style={{ background: 'var(--border)' }} />

      {/* ── Connections list ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {isPerson ? 'Skills' : 'People'}
          </h3>
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>{connections.length}</span>
        </div>

        {connections.length === 0 ? (
          <p className="text-xs italic" style={{ color: 'var(--text-faint)' }}>None yet.</p>
        ) : (
          <div className="flex flex-col" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            {connections.map(({ conn, label, sub }) => {
              const badge = BADGE[conn.proficiency];
              return (
                <div
                  key={`${conn.personId}-${conn.skillId}`}
                  className="flex items-center justify-between py-2.5 group"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <div className="min-w-0 mr-3">
                    <p className="text-sm truncate leading-snug" style={{ color: 'var(--text-primary)' }}>{label}</p>
                    {sub && <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded capitalize"
                      style={{ background: badge.bg, color: badge.color }}
                    >
                      {conn.proficiency}
                    </span>
                    <button
                      onClick={() => onDeleteConnection(conn)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400 text-base leading-none"
                      style={{ color: 'var(--text-muted)' }}
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-px" style={{ background: 'var(--border)' }} />

      {/* ── Add connection ── */}
      <div>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
          {isPerson ? 'Add Skill' : 'Add Person'}
        </h3>

        {availableItems.length === 0 ? (
          <p className="text-xs italic" style={{ color: 'var(--text-faint)' }}>
            {isPerson ? 'All skills already connected.' : 'All people already connected.'}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            <select
              value={addItemId}
              onChange={(e) => setAddItemId(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none transition-colors"
              style={inputStyle}
            >
              <option value="">{isPerson ? 'Select skill…' : 'Select person…'}</option>
              {availableItems.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                value={addProficiency}
                onChange={(e) => setAddProficiency(e.target.value as Proficiency)}
                className="flex-1 rounded-md px-3 py-2 text-sm focus:outline-none transition-colors"
                style={{ ...inputStyle, color: PROFICIENCY_COLORS[addProficiency] }}
              >
                {PROFICIENCY_OPTIONS.map((p) => (
                  <option key={p} value={p} style={{ color: PROFICIENCY_COLORS[p] }}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>

              <button
                onClick={handleAdd}
                disabled={!addItemId}
                className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
