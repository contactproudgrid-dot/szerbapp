import { useEffect, useState } from 'react';
import { LESSONS, PHRASES, TOPICS, WORDS } from '../data/course';
import { METHODS, SOURCES } from '../data/tips';
import { Blocks, EntryRow, Head } from '../components/ui';
import { normalize } from '../logic/text';
import { Alphabet } from './LessonView';

const TABS = ['Nyelvtan', 'Kifejezések', 'Szótár', 'Így tanulj'] as const;
const fold = (s: string) => normalize(s).replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SORTED = [...WORDS].sort((a, b) => a.sr.localeCompare(b.sr, 'hr'));

export function Library() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Nyelvtan');
  const [topic, setTopic] = useState<string | null>(null);
  const [find, setFind] = useState('');
  useEffect(() => { window.scrollTo(0, 0); }, [tab, topic]);

  if (topic) {
    const back = () => setTopic(null);
    if (topic === 'abc') return <div className="screen"><Head title="A cirill ábécé" back={back} /><Alphabet /></div>;
    const t = TOPICS.find((x) => x.id === topic);
    const l = LESSONS.find((x) => 'l-' + x.id === topic);
    return (
      <div className="screen">
        <Head title={t?.title ?? l!.grammarTitle} sub={l && `${l.no}. lecke · ${l.title}`} back={back} />
        <section className="card"><Blocks blocks={t?.blocks ?? l!.grammar} /></section>
      </div>
    );
  }
  const q = fold(find);
  const hits = q ? SORTED.filter((w) => fold(w.sr).includes(q) || fold(w.hu).includes(q) || (w.note && fold(w.note).includes(q))) : SORTED;
  return (
    <div className="screen">
      <Head title="Tudástár" />
      <div className="seg" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={t === tab} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Nyelvtan' && (
        <>
          <div className="block-title">Összefoglaló táblázatok</div>
          <section className="card list">
            {[{ id: 'abc', title: 'A cirill ábécé' }, ...TOPICS].map((t) => (
              <button key={t.id} className="week-row" onClick={() => setTopic(t.id)}><span className="week-name">{t.title}</span><span className="chev">›</span></button>))}
          </section>
          <div className="block-title">A leckék nyelvtana</div>
          <section className="card list">
            {LESSONS.map((l) => (
              <button key={l.id} className="week-row" onClick={() => setTopic('l-' + l.id)}><span className="week-name">{l.grammarTitle}<span className="muted small">{l.no}. lecke</span></span><span className="chev">›</span></button>))}
          </section>
        </>
      )}
      {tab === 'Kifejezések' && PHRASES.map((g) => (
        <div key={g.title}><div className="block-title">{g.title}</div><section className="card list">{g.items.map((e) => <EntryRow key={e.id} e={e} />)}</section></div>
      ))}
      {tab === 'Szótár' && (
        <>
          <input id="kereso" className="answer search" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Keresés magyarul vagy szerbül" aria-label="Keresés a szótárban" />
          <p className="hint">{hits.length} szó</p>
          {hits.length > 0 && <section className="card list">{hits.map((w) => <EntryRow key={w.id} e={w} />)}</section>}
          {!hits.length && <p className="center muted">Nincs ilyen szó a tananyagban.</p>}
        </>
      )}
      {tab === 'Így tanulj' && (
        <>
          {METHODS.map((m) => <section key={m.title} className="card"><div className="phase-name">{m.title}</div><p className="gp">{m.text}</p></section>)}
          <section className="card"><div className="card-title">Források</div>{SOURCES.map((s) => <p key={s.u} className="gp"><a href={s.u} target="_blank" rel="noreferrer">{s.t}</a></p>)}</section>
        </>
      )}
    </div>
  );
}
