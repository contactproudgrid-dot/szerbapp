import type { Block, Entry, Fill, Lesson, Line, PhraseGroup, Topic } from '../types';

// A tananyag egyszerű szövegfájl, a jelölések leírása a README-ben van.
const cells = (s: string) => s.split('|').map((x) => x.trim());

function entry(prefix: string, s: string): Entry {
  const [left, hu = '', ...note] = s.split(' = ').map((x) => x.trim());
  const [sr, ...alts] = left.split(' ~ ').map((x) => x.trim());
  return { id: `${prefix}:${sr}`, sr, hu, ...(note.length ? { note: note.join(' = ') } : {}), ...(alts.length ? { alts } : {}) };
}

function addBlock(blocks: Block[], tag: string, rest: string) {
  if (tag === 'p') blocks.push({ kind: 'p', text: rest });
  else if (tag === '!') blocks.push({ kind: 'tip', text: rest });
  else if (tag === 't') blocks.push({ kind: 'table', head: cells(rest), rows: [] });
  else if (tag === 'r') {
    const t = blocks.at(-1);
    if (t?.kind !== 'table') throw new Error('Táblázatsor táblázat nélkül: ' + rest);
    t.rows.push(cells(rest));
  } else return false;
  return true;
}

const lines = (src: string) =>
  src.split('\n').map((l) => l.trimEnd()).filter(Boolean).map((l) => {
    const i = l.indexOf(' ');
    return [l.slice(0, i), l.slice(i + 1)] as const;
  });

export function parseLessons(src: string): Lesson[] {
  const out: Lesson[] = [];
  let unit = '';
  for (const [tag, rest] of lines(src)) {
    if (tag === 'U') { unit = rest; continue; }
    if (tag === '#') {
      const [id, title, goal] = cells(rest);
      out.push({ id, no: out.length + 1, unit, title, goal, words: [], sentences: [], dialog: [], fills: [], grammarTitle: '', grammar: [], mission: '' });
      continue;
    }
    const l = out.at(-1);
    if (!l) throw new Error('Sor lecke előtt: ' + rest);
    if (tag === 'w') l.words.push(entry(l.id, rest));
    else if (tag === 's') l.sentences.push(entry(l.id, rest));
    else if (tag === 'd') {
      const i = rest.indexOf(': ');
      const line: Line = { ...entry(l.id + ':d', rest.slice(i + 2)), who: rest.slice(0, i) };
      l.dialog.push(line);
    } else if (tag === 'f') {
      const [text, answer, wrong, hu, why] = cells(rest);
      const f: Fill = { text, answer, wrong: wrong.split(', '), hu, why };
      l.fills.push(f);
    } else if (tag === 'g') l.grammarTitle = rest;
    else if (tag === 'm') l.mission = rest;
    else if (!addBlock(l.grammar, tag, rest)) throw new Error('Ismeretlen jelölés: ' + tag);
  }
  return out;
}

export function parseTopics(src: string): Topic[] {
  const out: Topic[] = [];
  for (const [tag, rest] of lines(src)) {
    if (tag === '#') {
      const [id, title] = cells(rest);
      out.push({ id, title, blocks: [] });
    } else if (!addBlock(out.at(-1)!.blocks, tag, rest)) throw new Error('Ismeretlen jelölés: ' + tag);
  }
  return out;
}

export function parsePhrases(src: string): PhraseGroup[] {
  const out: PhraseGroup[] = [];
  for (const l of src.split('\n').filter((x) => x.trim())) {
    if (l.startsWith('# ')) out.push({ title: l.slice(2).trim(), items: [] });
    else out.at(-1)!.items.push(entry('kif', l));
  }
  return out;
}
