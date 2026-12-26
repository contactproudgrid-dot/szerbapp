import type { CardState } from '../types';

/** Hány nap múlva jön újra a kártya az egyes fokokon */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export const LEARNED_BOX = 4; // innentől számít megtanultnak: legalább két hetes szünet után is jön

const DAY = 86_400_000;
/** Helyi naptári nap sorszáma (UTC-ben számolva, így az óraátállítás nem zavar) */
export function dayNo(d = new Date()): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
}
export const newCard = (today: number): CardState => ({ box: 1, due: today + 1, seen: 0, missed: 0 });

export function answer(c: CardState, right: boolean, today: number): CardState {
  const box = right ? Math.min(c.box + 1, INTERVALS.length - 1) : 1;
  return { box, due: today + INTERVALS[box], seen: c.seen + 1, missed: c.missed + (right ? 0 : 1) };
}
export function dueIds(cards: Record<string, CardState>, today: number): string[] {
  return Object.entries(cards).filter(([, c]) => c.due <= today)
    .sort((a, b) => a[1].due - b[1].due || a[1].box - b[1].box).map(([id]) => id);
}
