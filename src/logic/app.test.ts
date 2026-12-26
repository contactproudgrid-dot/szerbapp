import { describe, expect, it } from 'vitest';
import { CARDS, LESSONS, PHRASES, TOPICS, WORDS } from '../data/course';
import { clean } from '../data/store';
import { answer, dayNo, dueIds, newCard } from './srs';
import { answersFor, canBuild, reviewQuestion, sentencePractice, wordPractice } from './questions';
import { judge, toCyr, tokens, ALPHABET } from './text';

const S = { script: 'latin', cap: 20, sound: true, rate: 1, typing: true } as const;
const blocks = [...LESSONS.map((l) => ({ id: l.id, b: l.grammar })), ...TOPICS.map((t) => ({ id: t.id, b: t.blocks }))];

describe('tananyag', () => {
  it('24 teljes lecke, 6 egységben', () => {
    expect(LESSONS).toHaveLength(24);
    expect(new Set(LESSONS.map((l) => l.unit)).size).toBe(6);
    for (const l of LESSONS) {
      expect(l.words.length, l.id).toBeGreaterThanOrEqual(15);
      expect(l.sentences.length, l.id).toBeGreaterThanOrEqual(6);
      expect(l.dialog.length, l.id).toBeGreaterThanOrEqual(4);
      expect(l.fills.length, l.id).toBeGreaterThanOrEqual(4);
      expect(l.mission && l.grammarTitle && l.goal, l.id).toBeTruthy();
    }
  });
  it('minden bejegyzésnek van szerb és magyar oldala, és nincs ütköző azonosító', () => {
    const all = [...LESSONS.flatMap((l) => [...l.words, ...l.sentences, ...l.dialog]), ...PHRASES.flatMap((g) => g.items)];
    for (const e of all) expect(e.sr && e.hu, e.id).toBeTruthy();
    expect(CARDS.size).toBe(LESSONS.reduce((n, l) => n + l.words.length + l.sentences.length, 0));
  });
  it('a táblázatok sorai ugyanannyi cellásak, mint a fejléc', () => {
    for (const { id, b } of blocks) for (const x of b) if (x.kind === 'table') for (const r of x.rows) expect(r.length, `${id}: ${r}`).toBe(x.head.length);
  });
  it('a kiegészítős feladatokban a jó válasz nem szerepel a rosszak közt', () => {
    for (const l of LESSONS) for (const f of l.fills) {
      expect(f.why, f.text).toBeTruthy();
      expect(f.wrong, f.text).toHaveLength(2);
      expect(f.wrong).not.toContain(f.answer);
    }
  });
  it('a szerb szavakban csak a szerb ábécé betűi vannak', () => {
    const ok = new Set(ALPHABET.flatMap((a) => [...a.lat]));
    for (const e of [...WORDS, ...LESSONS.flatMap((l) => l.sentences)])
      for (const ch of e.sr.toLowerCase().replace(/[^\p{L}]/gu, '')) expect(ok.has(ch), `${e.sr}: ${ch}`).toBe(true);
  });
});

describe('ismétlés', () => {
  it('egyre ritkábban jön, hiba után másnap', () => {
    let c = newCard(100);
    const gaps: number[] = [];
    let day = c.due;
    for (let i = 0; i < 6; i++) { c = answer(c, true, day); gaps.push(c.due - day); day = c.due; }
    expect(gaps).toEqual([3, 7, 14, 30, 60, 120]);
    c = answer(c, false, day);
    expect(c.due - day).toBe(1);
    expect(dueIds({ a: { ...c, due: day }, b: { ...c, due: day + 1 } }, day)).toEqual(['a']);
  });
  it('a nap helyi idő szerint vált', () => {
    expect(dayNo(new Date(2027, 2, 28, 23, 59)) + 1).toBe(dayNo(new Date(2027, 2, 29, 0, 1)));
  });
});

describe('kérdések', () => {
  it('minden választós kérdésben 4 különböző lehetőség van, köztük a jó', () => {
    for (const l of LESSONS) for (const q of [...wordPractice(l, true, S), ...sentencePractice(l)]) {
      if (q.kind === 'choice') { expect(new Set(q.options).size, q.cardId).toBe(4); expect(q.options).toContain(q.answer); }
      if (q.kind === 'build') expect([...q.tiles].sort()).toEqual(tokens(q.entry!.sr).slice(1).sort());
    }
  });
  it('két helyes válasz nem kerülhet egy kérdésbe', () => {
    const veoma = WORDS.find((w) => w.sr === 'veoma')!;
    expect(answersFor(veoma)).toContain('mnogo');
    expect(answersFor(WORDS.find((w) => w.sr === 'ujutru')!)).toEqual(['ujutru']);
    for (let i = 0; i < 300; i++) {
      const q = reviewQuestion(veoma.id, { box: 2, due: 0, seen: 0, missed: 0 }, true, S);
      expect(q?.kind === 'choice' && q.options.includes('mnogo')).toBe(false);
    }
  });
  it('minden kártyából lehet ismétlő kérdés minden fokon', () => {
    for (const id of CARDS.keys()) for (let box = 1; box < 8; box++) expect(reviewQuestion(id, { box, due: 0, seen: 0, missed: 0 }, true, S), id).toBeTruthy();
  });
  it('a változatok ugyanabból a szókészletből épülnek, ha az első szó azonos', () => {
    for (const e of CARDS.values()) if (canBuild(e)) expect(tokens(e.sr).length).toBeGreaterThan(2);
  });
});

describe('szöveg', () => {
  it('cirill átírás', () => {
    expect(toCyr('Ljubav, džem, đak, konj, Njegoš')).toBe('Љубав, џем, ђак, коњ, Његош');
    expect(toCyr('Kako se kaže „ház”?')).toBe('Како се каже „ház”?');
    expect(ALPHABET).toHaveLength(30);
  });
  it('elfogadja az ékezet nélküli és a cirill választ', () => {
    expect(judge('kuća', ['kuća'])).toBe('right');
    expect(judge('Кућа', ['kuća'])).toBe('right');
    expect(judge('kuca', ['kuća'])).toBe('accent');
    expect(judge('djak', ['đak'])).toBe('accent');
    expect(judge('soba', ['kuća'])).toBe('wrong');
  });
});

it('hibás mentést nem fogad el, a hiányos részeket pótolja', () => {
  expect(() => clean({})).toThrow();
  expect(() => clean([])).toThrow();
  const s = clean({ steps: {}, cards: { x: { box: 99, due: 1, seen: 1, missed: 0 }, y: 'rossz' } });
  expect(s.cards).toEqual({ x: { box: 7, due: 1, seen: 1, missed: 0 } });
  expect(s.settings.cap).toBe(20);
});
