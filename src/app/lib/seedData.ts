import { GraphState } from '@/app/types';

export const seedData: GraphState = {
  people: [
    { id: 'p1', name: 'Alice', role: 'Frontend Engineer'   },
    { id: 'p2', name: 'Bob',   role: 'Full-Stack Engineer' },
    { id: 'p3', name: 'Carol', role: 'Backend Engineer'    },
    { id: 'p4', name: 'Dan',   role: 'Designer'            },
    { id: 'p5', name: 'Eva',   role: 'DevOps Engineer'     },
  ],
  skills: [
    { id: 's1',  name: 'React',      category: 'Frontend' },
    { id: 's2',  name: 'TypeScript', category: 'Frontend' },
    { id: 's3',  name: 'Node.js',    category: 'Backend'  },
    { id: 's4',  name: 'PostgreSQL', category: 'Backend'  },
    { id: 's5',  name: 'Docker',     category: 'DevOps'   },
    { id: 's6',  name: 'Figma',      category: 'Design'   },
    { id: 's7',  name: 'CSS',        category: 'Frontend' },
    { id: 's8',  name: 'GraphQL',    category: 'Backend'  },
    { id: 's9',  name: 'CI/CD',      category: 'DevOps'   },
    { id: 's10', name: 'Next.js',    category: 'Frontend' },
  ],
  connections: [
    { personId: 'p1', skillId: 's1',  proficiency: 'expert'   },
    { personId: 'p1', skillId: 's2',  proficiency: 'expert'   },
    { personId: 'p1', skillId: 's10', proficiency: 'familiar' },
    { personId: 'p1', skillId: 's7',  proficiency: 'familiar' },
    { personId: 'p1', skillId: 's6',  proficiency: 'learning' },

    { personId: 'p2', skillId: 's1',  proficiency: 'familiar' },
    { personId: 'p2', skillId: 's3',  proficiency: 'expert'   },
    { personId: 'p2', skillId: 's2',  proficiency: 'familiar' },
    { personId: 'p2', skillId: 's4',  proficiency: 'learning' },
    { personId: 'p2', skillId: 's10', proficiency: 'expert'   },

    { personId: 'p3', skillId: 's3',  proficiency: 'expert'   },
    { personId: 'p3', skillId: 's4',  proficiency: 'expert'   },
    { personId: 'p3', skillId: 's8',  proficiency: 'expert'   },
    { personId: 'p3', skillId: 's5',  proficiency: 'familiar' },
    { personId: 'p3', skillId: 's2',  proficiency: 'learning' },

    { personId: 'p4', skillId: 's6',  proficiency: 'expert'   },
    { personId: 'p4', skillId: 's7',  proficiency: 'familiar' },
    { personId: 'p4', skillId: 's1',  proficiency: 'learning' },

    { personId: 'p5', skillId: 's5',  proficiency: 'expert'   },
    { personId: 'p5', skillId: 's9',  proficiency: 'expert'   },
    { personId: 'p5', skillId: 's3',  proficiency: 'familiar' },
    { personId: 'p5', skillId: 's4',  proficiency: 'familiar' },
  ],
};
