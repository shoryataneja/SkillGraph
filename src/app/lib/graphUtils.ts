import { GraphState, Proficiency } from '@/app/types';

export type LayoutMode = 'horizontal' | 'vertical';

export function buildElements(state: GraphState, layoutMode: LayoutMode = 'horizontal') {
  const { people, skills, connections } = state;

  const CANVAS_H   = 1100;
  const CANVAS_W   = 1400;
  const LEFT_X     = 180;
  const RIGHT_X    = 720;
  const MIN_GAP_V  = 140;
  const MIN_GAP    = 90;

  const personConnCount = (id: string) => connections.filter((c) => c.personId === id).length;
  const skillConnCount  = (id: string) => connections.filter((c) => c.skillId  === id).length;

  const sortedPeople = [...people].sort((a, b) => personConnCount(b.id) - personConnCount(a.id));
  const sortedSkills = [...skills].sort((a, b) => skillConnCount(b.id)  - skillConnCount(a.id));

  const personStep = sortedPeople.length > 1
    ? Math.max(MIN_GAP, CANVAS_H / (sortedPeople.length + 1))
    : CANVAS_H / 2;

  const skillStep = sortedSkills.length > 1
    ? Math.max(MIN_GAP, CANVAS_H / (sortedSkills.length + 1))
    : CANVAS_H / 2;

  const personTotalH = personStep * (sortedPeople.length + 1);
  const skillTotalH  = skillStep  * (sortedSkills.length  + 1);
  const personOffset = (CANVAS_H - personTotalH) / 2;
  const skillOffset  = (CANVAS_H - skillTotalH)  / 2;

  // Vertical mode uses CANVAS_W for horizontal spread
  const personStepV = sortedPeople.length > 1
    ? Math.max(MIN_GAP_V, CANVAS_W / (sortedPeople.length + 1))
    : CANVAS_W / 2;

  const skillStepV = sortedSkills.length > 1
    ? Math.max(MIN_GAP_V, CANVAS_W / (sortedSkills.length + 1))
    : CANVAS_W / 2;

  const personTotalW = personStepV * (sortedPeople.length + 1);
  const skillTotalW  = skillStepV  * (sortedSkills.length  + 1);
  const personOffsetV = (CANVAS_W - personTotalW) / 2;
  const skillOffsetV  = (CANVAS_W - skillTotalW)  / 2;

  const nodes = layoutMode === 'horizontal'
    ? [
        ...sortedPeople.map((p, i) => ({
          data: { id: `person-${p.id}`, label: p.name, type: 'person', role: p.role, rawId: p.id },
          position: { x: LEFT_X, y: personOffset + personStep * (i + 1) },
        })),
        ...sortedSkills.map((s, i) => ({
          data: { id: `skill-${s.id}`, label: s.name, type: 'skill', category: s.category, rawId: s.id },
          position: { x: RIGHT_X, y: skillOffset + skillStep * (i + 1) },
        })),
      ]
    : [
        ...sortedPeople.map((p, i) => ({
          data: { id: `person-${p.id}`, label: p.name, type: 'person', role: p.role, rawId: p.id },
          position: { x: personOffsetV + personStepV * (i + 1), y: LEFT_X },
        })),
        ...sortedSkills.map((s, i) => ({
          data: { id: `skill-${s.id}`, label: s.name, type: 'skill', category: s.category, rawId: s.id },
          position: { x: skillOffsetV + skillStepV * (i + 1), y: RIGHT_X },
        })),
      ];

  // Assign a per-source index to each edge so curves fan out and don't stack
  const personEdgeCount: Record<string, number> = {};
  const edges = connections.map((c) => {
    const idx = personEdgeCount[c.personId] ?? 0;
    personEdgeCount[c.personId] = idx + 1;
    // Alternate sign: 0→+30, 1→-30, 2→+60, 3→-60 …
    const sign = idx % 2 === 0 ? 1 : -1;
    const magnitude = Math.ceil((idx + 1) / 2) * 50;
    const cpd = sign * magnitude;
    return {
      data: {
        id: `edge-${c.personId}-${c.skillId}`,
        source: `person-${c.personId}`,
        target: `skill-${c.skillId}`,
        proficiency: c.proficiency.toLowerCase().trim(),
        label: c.proficiency.toLowerCase().trim(),
        cpd,
      },
    };
  });

  return [...nodes, ...edges];
}

export function getStats(state: GraphState) {
  const { people, skills, connections } = state;

  const skillCount: Record<string, number> = {};
  connections.forEach((c) => { skillCount[c.skillId] = (skillCount[c.skillId] ?? 0) + 1; });
  const topSkillId = Object.entries(skillCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  const mostCommonSkill = skills.find((s) => s.id === topSkillId);

  const personScore: Record<string, number> = {};
  connections.forEach((c) => {
    const w = c.proficiency === 'expert' ? 3 : c.proficiency === 'familiar' ? 2 : 1;
    personScore[c.personId] = (personScore[c.personId] ?? 0) + w;
  });
  const topPersonId = Object.entries(personScore).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  const mostSkilledPerson = people.find((p) => p.id === topPersonId);

  return {
    teamSize: people.length,
    skillsCount: skills.length,
    connectionsCount: connections.length,
    mostCommonSkill: mostCommonSkill
      ? { name: mostCommonSkill.name, count: skillCount[topSkillId] }
      : null,
    mostSkilledPerson: mostSkilledPerson
      ? { name: mostSkilledPerson.name, role: mostSkilledPerson.role }
      : null,
  };
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export const PROFICIENCY_COLORS: Record<Proficiency, string> = {
  learning: '#facc15',
  familiar: '#3b82f6',
  expert:   '#10b981',
};
