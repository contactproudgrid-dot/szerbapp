import type { CardState, Entry, Fill, Lesson, Settings } from '../types';
import { CARDS, WORDS } from '../data/course';
import { tokens } from './text';

export type Question = { cardId?: string; entry?: Entry } & (
  | { kind: 'choice'; dir: 'sr-hu' | 'hu-sr' | 'listen'; options: string[]; answer: string }
  | { kind: 'type' }
  | { kind: 'build'; tiles: string[] }
  | { kind: 'fill'; fill: Fill; options: string[] }
);

export function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const meanings = (e: Entry) => e.hu.replace(/\([^)]*\)/g, '').split(/[,;]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
/** Van-e közös jelentésük? Pl. mnogo (sokat, nagyon) és veoma (nagyon) */
export const overlap = (a: Entry, b: Entry) => { const m = meanings(b); return meanings(a).some((x) => m.includes(x)); };
const rawMeanings = (e: Entry) => e.hu.split(/[,;]/).map((x) => x.trim().toLowerCase());
/** Begépelésnél a valódi szinonima is jó (nagyon: veoma, mnogo), de a zárójel számít: reggel (mikor?) nem jutro */
export const answersFor = (e: Entry) => [
  e.sr, ...(e.alts ?? []),
  ...WORDS.filter((w) => w.sr !== e.sr && rawMeanings(w).includes(rawMeanings(e)[0])).map((w) => w.sr),
];

/** Három rossz válasz, lehetőleg ugyanabból a leckéből; azonos jelentésű soha nem lehet köztük */
function choice(e: Entry, dir: 'sr-hu' | 'hu-sr' | 'listen', pool: Entry[]): Question {
  const side = dir === 'hu-sr' ? 'sr' : 'hu';
  const opts = [e[side]];
  for (const o of [...shuffle(pool), ...shuffle(WORDS)]) {
    if (opts.length === 4) break;
    if (!overlap(o, e) && o.sr !== e.sr && !opts.includes(o[side])) opts.push(o[side]);
  }
  return { kind: 'choice', cardId: e.id, entry: e, dir, options: shuffle(opts), answer: e[side] };
}
export const canBuild = (e: Entry) => { const n = tokens(e.sr).length; return n >= 3 && n <= 9; };
function build(e: Entry): Question {
  // Az első szó adott, mert a szerb szórend szabad, és így egyértelmű a megoldás
  const rest = tokens(e.sr).slice(1);
  let tiles = shuffle(rest);
  for (let i = 0; i < 5 && tiles.join(' ') === rest.join(' '); i++) tiles = shuffle(rest);
  return { kind: 'build', cardId: e.id, entry: e, tiles };
}
const canType = (e: Entry) => tokens(e.sr).length <= 2 && !/[–…]/.test(e.sr);

export function wordPractice(l: Lesson, voice: boolean, s: Settings): Question[] {
  const first = shuffle(l.words).map((w, i) => choice(w, voice && i % 3 === 2 ? 'listen' : 'sr-hu', l.words));
  const second = shuffle(l.words).slice(0, 8).map((w, i) =>
    s.typing && i % 2 && canType(w) ? ({ kind: 'type', cardId: w.id, entry: w } as Question) : choice(w, 'hu-sr', l.words));
  return [...first, ...second];
}
export function sentencePractice(l: Lesson): Question[] {
  const fills = l.fills.map((f): Question => ({ kind: 'fill', fill: f, options: shuffle([f.answer, ...f.wrong]) }));
  const sent = shuffle(l.sentences).map((e) => (canBuild(e) ? build(e) : choice(e, 'sr-hu', l.sentences)));
  return [...fills, ...sent];
}
/** Minél jobban tudja, annál nehezebb irányból kérdezzük */
export function reviewQuestion(id: string, c: CardState, voice: boolean, s: Settings): Question | null {
  const e = CARDS.get(id);
  if (!e) return null;
  if (e.kind === 'sentence') {
    if (canBuild(e)) return build(e);
    return choice(e, 'sr-hu', [...CARDS.values()].filter((x) => x.kind === 'sentence'));
  }
  if (c.box <= 1) return choice(e, voice && c.seen % 2 ? 'listen' : 'sr-hu', WORDS);
  if (c.box >= 3 && s.typing && canType(e)) return { kind: 'type', cardId: id, entry: e };
  return choice(e, 'hu-sr', WORDS);
}
