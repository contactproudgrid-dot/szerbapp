import { useEffect, useState } from 'react';

// Szerb hang ritkán van a telefonokon. A horvát és a bosnyák hang a szerb szavakat is szinte ugyanúgy mondja ki.
const LANGS = ['sr', 'sh', 'hr', 'bs'];
export function findVoice(): SpeechSynthesisVoice | null {
  const all = globalThis.speechSynthesis?.getVoices() ?? [];
  for (const l of LANGS) {
    const v = all.find((x) => x.lang.toLowerCase().startsWith(l));
    if (v) return v;
  }
  return null;
}
export function useVoice(): SpeechSynthesisVoice | null {
  const [v, setV] = useState(findVoice);
  useEffect(() => {
    const s = globalThis.speechSynthesis;
    if (!s) return;
    const upd = () => setV(findVoice());
    s.addEventListener?.('voiceschanged', upd);
    const t = setTimeout(upd, 800);
    return () => { s.removeEventListener?.('voiceschanged', upd); clearTimeout(t); };
  }, []);
  return v;
}
export function speak(text: string, rate = 0.85) {
  const s = globalThis.speechSynthesis;
  const v = findVoice();
  if (!s || !v) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/ – /g, ', '));
  u.voice = v; u.lang = v.lang; u.rate = rate;
  s.speak(u);
}
