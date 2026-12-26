const PAIRS: [string, string][] = [
  ['dž', 'џ'], ['lj', 'љ'], ['nj', 'њ'],
  ['a', 'а'], ['b', 'б'], ['v', 'в'], ['g', 'г'], ['d', 'д'], ['đ', 'ђ'], ['e', 'е'], ['ž', 'ж'], ['z', 'з'], ['i', 'и'],
  ['j', 'ј'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['r', 'р'], ['s', 'с'], ['t', 'т'],
  ['ć', 'ћ'], ['u', 'у'], ['f', 'ф'], ['h', 'х'], ['c', 'ц'], ['č', 'ч'], ['š', 'ш'],
];
const TO_CYR = new Map(PAIRS);
const TO_LAT = new Map(PAIRS.map(([l, c]) => [c, l]));
/** Cirill ábécé sorrendben, latin megfelelővel */
export const ALPHABET = 'абвгдђежзијклљмнњопрстћуфхцчџш'.split('').map((c) => ({ cyr: c, lat: TO_LAT.get(c)! }));

export function toCyr(s: string): string {
  // Az „idézőjeles” rész magyar szó, az marad latin betűs
  return s.split(/(„[^”]*”)/).map((part) => {
    if (part.startsWith('„')) return part;
    return part.replace(/dž|lj|nj|\p{L}/giu, (m) => {
      const c = TO_CYR.get(m.toLowerCase());
      if (!c) return m;
      return m[0] === m[0].toLowerCase() ? c : c.toUpperCase();
    });
  }).join('');
}

/** Válasz-összehasonlításhoz: kisbetű, írásjelek nélkül, cirillből latinra */
export function normalize(s: string): string {
  return [...s.toLowerCase()].map((c) => TO_LAT.get(c) ?? c).join('')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}
const plain = (s: string) => normalize(s).replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export type Verdict = 'right' | 'accent' | 'wrong';
/** accent: a szó jó, csak az ékezet hiányzik vagy téves. Ezt elfogadjuk, de megmutatjuk. */
export function judge(input: string, answers: string[]): Verdict {
  if (answers.some((a) => normalize(a) === normalize(input))) return 'right';
  if (answers.some((a) => plain(a) === plain(input))) return 'accent';
  return 'wrong';
}
export const tokens = (s: string) => s.split(/\s+/).map((t) => t.replace(/[.,!?;:…]/g, '')).filter((t) => /[\p{L}\p{N}]/u.test(t));
