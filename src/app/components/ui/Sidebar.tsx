'use client';

import { GraphState, SelectedNode, Connection, Proficiency, Person, Skill } from '@/app/types';
import SummaryPanel from '@/app/components/ui/SummaryPanel';
import DetailPanel from '@/app/components/panel/DetailPanel';

interface Props {
  state: GraphState;
  selectedNode: SelectedNode;
  onUpdatePerson: (p: Person) => void;
  onUpdateSkill: (s: Skill) => void;
  onDeleteNode: () => void;
  onAddConnection: (personId: string, skillId: string, proficiency: Proficiency) => void;
  onDeleteConnection: (conn: Connection) => void;
}

export default function Sidebar({
  state, selectedNode,
  onUpdatePerson, onUpdateSkill, onDeleteNode,
  onAddConnection, onDeleteConnection,
}: Props) {
  return (
    <aside
      className="w-64 flex-shrink-0 flex flex-col overflow-hidden"
      style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}
    >

      <div className="flex-1 overflow-y-auto px-5 py-5">
        {selectedNode ? (
          <DetailPanel
            selectedNode={selectedNode}
            state={state}
            onUpdatePerson={onUpdatePerson}
            onUpdateSkill={onUpdateSkill}
            onDeleteNode={onDeleteNode}
            onAddConnection={onAddConnection}
            onDeleteConnection={onDeleteConnection}
          />
        ) : (
          <SummaryPanel state={state} />
        )}
      </div>

      <div
        className="flex-shrink-0 px-5 py-3"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {selectedNode ? 'Click canvas to deselect' : 'Click a node to inspect'}
        </p>
      </div>
    </aside>
  );
}
