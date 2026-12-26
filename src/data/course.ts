import a from '../../tananyag/leckek1.txt?raw';
import b from '../../tananyag/leckek2.txt?raw';
import c from '../../tananyag/leckek3.txt?raw';
import g from '../../tananyag/nyelvtan.txt?raw';
import k from '../../tananyag/kifejezesek.txt?raw';
import { parseLessons, parsePhrases, parseTopics } from '../logic/parse';
import type { Entry } from '../types';

export const LESSONS = parseLessons([a, b, c].join('\n'));
export const TOPICS = parseTopics(g);
export const PHRASES = parsePhrases(k);

export const WORDS: Entry[] = LESSONS.flatMap((l) => l.words);
export const CARDS = new Map<string, Entry & { kind: 'word' | 'sentence' }>();
for (const l of LESSONS) {
  for (const w of l.words) CARDS.set(w.id, { ...w, kind: 'word' });
  for (const s of l.sentences) CARDS.set(s.id, { ...s, kind: 'sentence' });
}
