'use client';

import { GraphState } from '@/app/types';
import { getStats } from '@/app/lib/graphUtils';

interface Props { state: GraphState }

export default function SummaryPanel({ state }: Props) {
  const stats = getStats(state);

  return (
    <div className="flex flex-col gap-7">

      <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Team Overview</h2>

      <table className="w-full">
        <tbody>
          {[
            { label: 'People',      value: stats.teamSize },
            { label: 'Skills',      value: stats.skillsCount },
            { label: 'Connections', value: stats.connectionsCount },
          ].map(({ label, value }) => (
            <tr key={label} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <td className="py-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</td>
              <td className="py-2.5 text-base font-semibold text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {(stats.mostCommonSkill || stats.mostSkilledPerson) && (
        <div className="flex flex-col gap-5">

          {stats.mostCommonSkill && (
            <div>
              <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>Most Common Skill</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{stats.mostCommonSkill.name}</p>
            </div>
          )}

          {stats.mostSkilledPerson && (
            <div>
              <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>Top Contributor</p>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{stats.mostSkilledPerson.name}</p>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
