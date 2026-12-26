import type { Block, Entry } from '../types';
import { useStore } from '../data/store';
import { speak, useVoice } from '../data/speech';
import { toCyr } from '../logic/text';

/** Szerb szöveg a beállított írásmóddal */
export function Sr({ children }: { children: string }) {
  const { script } = useStore().state.settings;
  if (script === 'cyr') return <span lang="sr-Cyrl">{toCyr(children)}</span>;
  if (script === 'both') return <span lang="sr-Latn">{children}<small className="cyr" lang="sr-Cyrl">{toCyr(children)}</small></span>;
  return <span lang="sr-Latn">{children}</span>;
}
export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18V6L7.500 9.500z" fill="currentColor" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" />
    </svg>
  );
}
export function useSay() {
  const { rate } = useStore().state.settings;
  const voice = useVoice();
  return { voice, say: (t: string) => speak(t, rate) };
}
export function EntryRow({ e, who }: { e: Entry; who?: string }) {
  const { voice, say } = useSay();
  const body = (
    <>
      <span className="en-main">
        {who && <span className="en-who">{who}</span>}
        <span className="en-sr"><Sr>{e.sr}</Sr></span>
        <span className="en-hu">{e.hu}{e.note && <span className="en-note"> · {e.note}</span>}</span>
      </span>
      {voice && <span className="en-ico"><SpeakerIcon /></span>}
    </>
  );
  return voice
    ? <button className="entry" onClick={() => say(e.sr)} aria-label={`Meghallgatom: ${e.sr}. ${e.hu}`}>{body}</button>
    : <div className="entry">{body}</div>;
}
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.kind === 'p' ? <p key={i} className="gp">{b.text}</p>
        : b.kind === 'tip' ? <div key={i} className="tip"><b>Figyelj!</b> {b.text}</div>
        : (
          <div key={i} className="tbl-wrap" tabIndex={0} role="region" aria-label={b.head.join(', ')}>
            <table className="gt">
              <thead><tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ))}
    </>
  );
}
export function Head({ title, sub, back }: { title: string; sub?: string; back?: () => void }) {
  return (
    <header className="top">
      {back && <div className="top-row"><button className="nav text" onClick={back}>‹ Vissza</button></div>}
      <h1>{title}</h1>
      {sub && <div className="subtitle">{sub}</div>}
    </header>
  );
}
