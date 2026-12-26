export interface Entry { id: string; sr: string; hu: string; note?: string; alts?: string[] }
export interface Line extends Entry { who: string }
export interface Fill { text: string; answer: string; wrong: string[]; hu: string; why: string }
export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'tip'; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] };
export interface Lesson {
  id: string; no: number; unit: string; title: string; goal: string;
  words: Entry[]; sentences: Entry[]; dialog: Line[]; fills: Fill[];
  grammarTitle: string; grammar: Block[]; mission: string;
}
export interface Topic { id: string; title: string; blocks: Block[] }
export interface PhraseGroup { title: string; items: Entry[] }

/** Egy kártya tanulási állapota. box: hányadik ismétlési fokon áll, due: nap-sorszám */
export interface CardState { box: number; due: number; seen: number; missed: number }
export interface DayStat { right: number; wrong: number }
export interface Settings { script: 'latin' | 'cyr' | 'both'; cap: number; sound: boolean; rate: number; typing: boolean }
export interface State {
  steps: Record<string, number>; // lecke id → hány lépés van kész (0–5)
  missions: Record<string, boolean>;
  cards: Record<string, CardState>;
  days: Record<string, DayStat>;
  settings: Settings;
}
