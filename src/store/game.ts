// Estado de la app: partidas guardadas en este dispositivo y la partida abierta.
import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { Session } from '../domain/types';
import { createSession, recoverTimer, reduce, type Action, type NewSessionInput } from '../domain/session';
import { createDemo } from '../domain/demo';

export type View = 'inicio' | 'nueva' | 'partida' | 'resultado';

export interface KitAccess { code: string; activatedAt: string; until: string }

interface GameState {
  sessions: Record<string, Session>;
  currentId: string | null;
  view: View;
  prefs: { sound: boolean };
  kit: KitAccess | null;
  storageOk: boolean;
  dispatch: (a: Action) => void;
  startNew: (input: NewSessionInput) => void;
  startDemo: () => void;
  open: (id: string) => void;
  remove: (id: string) => void;
  go: (v: View) => void;
  setSound: (on: boolean) => void;
  setKit: (k: KitAccess | null) => void;
}

// localStorage puede faltar (ventana privada, vista previa): se usa memoria como respaldo.
const memory = new Map<string, string>();
let storageOk = true;
const safeStorage: StateStorage = {
  getItem: (k) => { try { return window.localStorage.getItem(k); } catch { storageOk = false; return memory.get(k) ?? null; } },
  setItem: (k, v) => { try { window.localStorage.setItem(k, v); } catch { storageOk = false; memory.set(k, v); } },
  removeItem: (k) => { try { window.localStorage.removeItem(k); } catch { memory.delete(k); } }
};

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      sessions: {},
      currentId: null,
      view: 'inicio',
      prefs: { sound: false },
      kit: null,
      storageOk: true,
      dispatch: (a) => {
        const { currentId, sessions } = get();
        if (!currentId || !sessions[currentId]) return;
        const next = reduce(sessions[currentId], a);
        set({ sessions: { ...sessions, [currentId]: next }, view: a.type === 'session/finish' ? 'resultado' : get().view });
      },
      startNew: (input) => {
        const s = createSession(input);
        set(st => ({ sessions: { ...st.sessions, [s.id]: s }, currentId: s.id, view: 'partida' }));
      },
      startDemo: () => {
        const prev = Object.values(get().sessions).find(s => s.isDemo);
        const s = createDemo();
        set(st => {
          const sessions = { ...st.sessions };
          if (prev) delete sessions[prev.id];
          sessions[s.id] = s;
          return { sessions, currentId: s.id, view: 'partida' };
        });
      },
      open: (id) => {
        const s = get().sessions[id];
        if (!s) return;
        set({ currentId: id, view: s.finishedAt ? 'resultado' : 'partida' });
      },
      remove: (id) => set(st => {
        const sessions = { ...st.sessions };
        delete sessions[id];
        return { sessions, currentId: st.currentId === id ? null : st.currentId, view: st.currentId === id ? 'inicio' : st.view };
      }),
      go: (v) => set({ view: v }),
      setSound: (on) => set(st => ({ prefs: { ...st.prefs, sound: on } })),
      setKit: (k) => set({ kit: k })
    }),
    {
      name: 'tandem-v7',
      version: 7,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ sessions: s.sessions, currentId: s.currentId, view: s.view, prefs: s.prefs, kit: s.kit }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const now = Date.now();
        const sessions: Record<string, Session> = {};
        for (const [id, s] of Object.entries(state.sessions ?? {})) sessions[id] = recoverTimer(s, now);
        state.sessions = sessions;
        state.storageOk = storageOk;
        if (state.currentId && !sessions[state.currentId]) { state.currentId = null; state.view = 'inicio'; }
        if (!state.currentId && (state.view === 'partida' || state.view === 'resultado')) state.view = 'inicio';
      }
    }
  )
);

export const useSession = () => useGame(s => (s.currentId ? s.sessions[s.currentId] : undefined));
export const isStorageOk = () => storageOk;
