// Estado efímero de la interfaz (no se guarda): hojas abiertas, carta ampliada, paso visible.
import { create } from 'zustand';
import type { DecisionContext } from '../domain/types';

export interface FiveRequest { context: DecisionContext; topic: string; proposal: string; onClosed?: (outcome: string) => void }

export interface ZoomRequest { code: string; flipped?: boolean; actions?: { label: string; onClick: () => void; primary?: boolean; disabled?: boolean }[]; note?: string }

interface UIState {
  viewStep: number | null;
  five: FiveRequest | null;
  pendings: boolean;
  agreements: boolean;
  howTo: false | 'pasos' | 'cinco' | 'mazo';
  menu: boolean;
  zoom: ZoomRequest | null;
  setViewStep: (n: number | null) => void;
  openFive: (r: FiveRequest) => void;
  closeFive: () => void;
  set: (p: Partial<Omit<UIState, 'set' | 'setViewStep' | 'openFive' | 'closeFive'>>) => void;
}

export const useUI = create<UIState>(set => ({
  viewStep: null,
  five: null,
  pendings: false,
  agreements: false,
  howTo: false,
  menu: false,
  zoom: null,
  setViewStep: (n) => set({ viewStep: n }),
  openFive: (r) => set({ five: r }),
  closeFive: () => set({ five: null }),
  set: (p) => set(p)
}));
