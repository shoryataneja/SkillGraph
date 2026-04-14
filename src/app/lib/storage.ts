import { GraphState } from '@/app/types';
import { seedData } from '@/app/lib/seedData';

const STORAGE_KEY = 'skillgraph_state';

export function loadState(): GraphState {
  if (typeof window === 'undefined') return seedData;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedData;
    return JSON.parse(raw) as GraphState;
  } catch {
    return seedData;
  }
}

export function saveState(state: GraphState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
