'use client';

import { useState, useEffect } from 'react';
import { GraphState, ModalType, Person, Skill, Proficiency } from '@/app/types';
import { generateId } from '@/app/lib/graphUtils';

interface Props {
  modal: ModalType;
  state: GraphState;
  onClose: () => void;
  onAddPerson: (p: Person) => void;
  onAddSkill: (s: Skill) => void;
  onAddConnection: (personId: string, skillId: string, proficiency: Proficiency) => void;
}

export default function Modal({ modal, state, onClose, onAddPerson, onAddSkill, onAddConnection }: Props) {
  const [name, setName]               = useState('');
  const [role, setRole]               = useState('');
  const [category, setCategory]       = useState('');
  const [personId, setPersonId]       = useState('');
  const [skillId, setSkillId]         = useState('');
  const [proficiency, setProficiency] = useState<Proficiency>('familiar');

  useEffect(() => {
    if (!modal) return;
    setName(''); setRole(''); setCategory('');
    setPersonId(''); setSkillId(''); setProficiency('familiar');
  }, [modal]);

  if (!modal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modal === 'addPerson')     onAddPerson({ id: generateId(), name, role });
    if (modal === 'addSkill')      onAddSkill({ id: generateId(), name, category });
    if (modal === 'addConnection') onAddConnection(personId, skillId, proficiency);
    onClose();
  };

  const titles: Record<NonNullable<ModalType>, string> = {
    addPerson:     'Add Person',
    addSkill:      'Add Skill',
    addConnection: 'Add Connection',
  };

  const selectStyle = {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6"
        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{titles[modal]}</h2>
          <button
            onClick={onClose}
            className="transition-colors text-lg leading-none"
            style={{ color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {modal === 'addPerson' && (
            <>
              <Field label="Name" value={name} onChange={setName} placeholder="e.g. Alice" required />
              <Field label="Role" value={role} onChange={setRole} placeholder="e.g. Frontend Engineer" required />
            </>
          )}

          {modal === 'addSkill' && (
            <>
              <Field label="Skill Name" value={name}     onChange={setName}     placeholder="e.g. React"    required />
              <Field label="Category"   value={category} onChange={setCategory} placeholder="e.g. Frontend" required />
            </>
          )}

          {modal === 'addConnection' && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>Person</label>
                <select value={personId} onChange={(e) => setPersonId(e.target.value)} required
                  className="rounded-lg px-3 py-2 text-sm focus:outline-none" style={selectStyle}>
                  <option value="">Select person…</option>
                  {state.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>Skill</label>
                <select value={skillId} onChange={(e) => setSkillId(e.target.value)} required
                  className="rounded-lg px-3 py-2 text-sm focus:outline-none" style={selectStyle}>
                  <option value="">Select skill…</option>
                  {state.skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>Proficiency</label>
                <select value={proficiency} onChange={(e) => setProficiency(e.target.value as Proficiency)}
                  className="rounded-lg px-3 py-2 text-sm focus:outline-none" style={selectStyle}>
                  <option value="learning">Learning</option>
                  <option value="familiar">Familiar</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </>
          )}

          <div className="flex gap-2 mt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2 rounded-lg text-sm transition-colors"
              style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)' }}>
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors">
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      <input
        type="text" value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} required={required}
        className="rounded-lg px-3 py-2 text-sm focus:outline-none"
        style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
      />
    </div>
  );
}
