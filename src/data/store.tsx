import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Lesson, Settings, State } from '../types';
import { answer, dayNo, newCard } from '../logic/srs';

const KEY = 'szerbapp-v1';
const EMPTY: State = { steps: {}, missions: {}, cards: {}, days: {}, settings: { script: 'latin', cap: 20, sound: true, rate: 0.85, typing: true } };

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
/** Csak ép adatot enged be, a hiányzó részeket pótolja */
export function clean(x: unknown): State {
  if (!isObj(x) || !isObj(x.cards) || !isObj(x.steps)) throw new Error('Ez nem a Szerbül app mentése.');
  const cards: State['cards'] = {};
  for (const [id, c] of Object.entries(x.cards))
    if (isObj(c) && [c.box, c.due, c.seen, c.missed].every((n) => Number.isFinite(n)))
      cards[id] = { box: Math.min(7, Math.max(1, Number(c.box))), due: Number(c.due), seen: Number(c.seen), missed: Number(c.missed) };
  const obj = (v: unknown) => (isObj(v) ? v : {});
  return {
    steps: x.steps as State['steps'], cards,
    missions: obj(x.missions) as State['missions'], days: obj(x.days) as State['days'],
    settings: { ...EMPTY.settings, ...(obj(x.settings) as Partial<Settings>) },
  };
}
function load(): State {
  try {
    const s = localStorage.getItem(KEY);
    return s ? clean(JSON.parse(s)) : EMPTY;
  } catch { return EMPTY; }
}

interface Store {
  state: State; saveFailed: boolean;
  record: (cardId: string | undefined, right: boolean, schedule: boolean) => void;
  finishStep: (l: Lesson, step: number) => void;
  setMission: (id: string, on: boolean) => void;
  setSettings: (p: Partial<Settings>) => void;
  replace: (json: string) => void;
  wipe: () => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [saveFailed, setFailed] = useState(false);
  const first = useRef(true);
  useEffect(() => { navigator.storage?.persist?.().catch(() => {}); }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    try { localStorage.setItem(KEY, JSON.stringify(state)); setFailed(false); } catch { setFailed(true); }
  }, [state]);

  const record = useCallback((id: string | undefined, right: boolean, schedule: boolean) => setState((s) => {
    const today = dayNo();
    const d = s.days[today] ?? { right: 0, wrong: 0 };
    const days = { ...s.days, [today]: { right: d.right + (right ? 1 : 0), wrong: d.wrong + (right ? 0 : 1) } };
    const c = id ? s.cards[id] : undefined;
    return { ...s, days, cards: schedule && id && c ? { ...s.cards, [id]: answer(c, right, today) } : s.cards };
  }), []);
  const finishStep = useCallback((l: Lesson, step: number) => setState((s) => {
    const today = dayNo();
    const cards = { ...s.cards };
    // A szavak a szógyakorlat után, a mondatok a mondatgyakorlat után kerülnek az ismétlésbe
    const add = step === 2 ? l.words : step === 4 ? l.sentences : [];
    for (const e of add) cards[e.id] ??= newCard(today);
    return { ...s, cards, steps: { ...s.steps, [l.id]: Math.max(s.steps[l.id] ?? 0, step) } };
  }), []);
  const setMission = useCallback((id: string, on: boolean) => setState((s) => ({ ...s, missions: { ...s.missions, [id]: on } })), []);
  const setSettings = useCallback((p: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } })), []);
  const replace = useCallback((json: string) => setState(clean(JSON.parse(json))), []);
  const wipe = useCallback(() => setState((s) => ({ ...EMPTY, settings: s.settings })), []);

  const value = useMemo(() => ({ state, saveFailed, record, finishStep, setMission, setSettings, replace, wipe }),
    [state, saveFailed, record, finishStep, setMission, setSettings, replace, wipe]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider hiányzik');
  return s;
}
