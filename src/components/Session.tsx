import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../data/store';
import { answersFor, type Question } from '../logic/questions';
import { judge, normalize, tokens } from '../logic/text';
import { Sr, SpeakerIcon, useSay } from './ui';

interface Result { ok: boolean; note?: string }

/** Kérdéssor. A hibás kérdés a sor végén újra előjön, de csak az első válasz számít az ismétlésbe. */
export function Session({ questions, schedule, onDone, onQuit }: { questions: Question[]; schedule: boolean; onDone: () => void; onQuit: () => void }) {
  const { state, record } = useStore();
  const { voice, say } = useSay();
  const [queue, setQueue] = useState(() => questions.map((q) => ({ q, retry: false })));
  const [pos, setPos] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const [score, setScore] = useState({ right: 0, first: 0 });
  const nextBtn = useRef<HTMLButtonElement>(null);
  const cur = queue[pos];
  const sound = state.settings.sound;

  const srText = (q: Question) => (q.kind === 'fill' ? (q.fill.text.includes('___') ? q.fill.text.replace('___', q.fill.answer) : '') : q.entry!.sr);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (cur?.q.kind === 'choice' && voice && (cur.q.dir === 'listen' || (cur.q.dir === 'sr-hu' && sound))) say(cur.q.entry!.sr);
    // eslint-disable-next-line
  }, [pos]);
  useEffect(() => { if (res) nextBtn.current?.focus({ preventScroll: true }); }, [res]);

  if (!cur) {
    const pct = score.first ? Math.round((score.right / score.first) * 100) : 100;
    return (
      <div className="screen done-screen">
        <div className="big-number">{score.right}/{score.first}</div>
        <p className="rest-title">{pct >= 85 ? 'Szép munka!' : pct >= 60 ? 'Jól haladsz!' : 'Ez most nehéz volt, és ez rendben van.'}</p>
        <p className="muted">{pct >= 85 ? 'Elsőre ennyi volt jó.' : 'Ami nem ment, hamarabb jön elő újra.'}</p>
        <button className="cta" onClick={onDone}>Kész</button>
      </div>
    );
  }
  const { q, retry } = cur;

  const settle = (ok: boolean, note?: string) => {
    if (res) return;
    setRes({ ok, note });
    if (!retry) {
      record(q.cardId, ok, schedule);
      setScore((s) => ({ right: s.right + (ok ? 1 : 0), first: s.first + 1 }));
    }
    if (!ok) setQueue((x) => [...x, { q, retry: true }]);
    const t = srText(q);
    if (sound && voice && t) say(t);
  };
  const next = () => { setRes(null); setPos((p) => p + 1); };

  return (
    <div className="screen session">
      <div className="s-top">
        <button className="nav text" onClick={onQuit} aria-label="Kilépés a gyakorlásból">✕</button>
        <div className="progress" role="progressbar" aria-valuenow={pos} aria-valuemax={queue.length} aria-label="Haladás"><div style={{ width: `${(pos / queue.length) * 100}%` }} /></div>
        <span className="muted small">{queue.length - pos}</span>
      </div>
      <Ask key={pos} q={q} res={res} settle={settle} say={voice ? say : undefined} />
      {res && (
        <div className={'verdict ' + (res.ok ? 'ok' : 'no')} role="status">
          <div className="verdict-in">
            <b>{res.ok ? 'Helyes!' : 'Majdnem. A megoldás:'}</b>
            <div className="v-sr">{srText(q) ? <Sr>{srText(q)}</Sr> : q.kind === 'fill' ? <Sr>{q.fill.answer}</Sr> : null}</div>
            <div>{q.kind === 'fill' ? q.fill.hu : q.entry!.hu}</div>
            {(res.note || q.kind === 'fill') && <div className="v-note">{res.note ?? (q.kind === 'fill' ? q.fill.why : '')}</div>}
            <button ref={nextBtn} className="cta" onClick={next}>Tovább</button>
          </div>
        </div>
      )}
    </div>
  );
}

type AskProps = { q: Question; res: Result | null; settle: (ok: boolean, note?: string) => void; say?: (t: string) => void };

function Ask({ q, res, settle, say }: AskProps) {
  if (q.kind === 'choice') {
    const listen = q.dir === 'listen' && !!say;
    const srSide = q.dir !== 'hu-sr';
    return (
      <>
        <div className="q-label">{listen ? 'Mit hallasz?' : srSide ? 'Mit jelent?' : 'Hogy van szerbül?'}</div>
        <div className="q-main">
          {listen ? <button className="listen" onClick={() => say!(q.entry!.sr)} aria-label="Lejátszás újra"><SpeakerIcon /></button>
            : srSide ? <><Sr>{q.entry!.sr}</Sr>{say && <button className="mini" onClick={() => say(q.entry!.sr)} aria-label="Meghallgatom"><SpeakerIcon /></button>}</>
            : q.entry!.hu}
        </div>
        <Options options={q.options} answer={q.answer} serbian={!srSide} done={!!res} pick={settle} />
      </>
    );
  }
  if (q.kind === 'fill')
    return (
      <>
        <div className="q-label">Melyik illik ide?</div>
        <div className="q-main q-sent">{q.fill.text.includes('___') ? <Sr>{q.fill.text.replace('___', '____')}</Sr> : q.fill.text}</div>
        <div className="muted center q-hu">{q.fill.hu}</div>
        <Options options={q.options} answer={q.fill.answer} serbian done={!!res} pick={settle} />
      </>
    );
  if (q.kind === 'build') return <Build q={q} res={res} settle={settle} />;
  return <Type q={q} res={res} settle={settle} />;
}

function Options({ options, answer, serbian, done, pick }: { options: string[]; answer: string; serbian: boolean; done: boolean; pick: (ok: boolean) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="opts">
      {options.map((o) => {
        const cls = done ? (o === answer ? ' good-opt' : o === sel ? ' bad-opt' : ' dim') : '';
        return (
          <button key={o} className={'opt' + cls} disabled={done} onClick={() => { setSel(o); pick(o === answer); }}>
            {serbian ? <Sr>{o}</Sr> : o}
          </button>
        );
      })}
    </div>
  );
}

function Build({ q, res, settle }: AskProps & { q: Extract<Question, { kind: 'build' }> }) {
  const first = useMemo(() => tokens(q.entry!.sr)[0], [q]);
  const [picked, setPicked] = useState<number[]>([]);
  const check = () => {
    const built = normalize([first, ...picked.map((i) => q.tiles[i])].join(' '));
    const ok = [q.entry!.sr, ...(q.entry!.alts ?? [])].some((a) => normalize(tokens(a).join(' ')) === built);
    settle(ok, ok ? undefined : 'A szerb szórend elég szabad, de így a legtermészetesebb.');
  };
  return (
    <>
      <div className="q-label">Rakd össze szerbül</div>
      <div className="q-main q-sent">{q.entry!.hu}</div>
      <div className="line" aria-label="A mondatod">
        <span className="tile fixed"><Sr>{first}</Sr></span>
        {picked.map((i) => (
          <button key={i} className="tile" disabled={!!res} onClick={() => setPicked((p) => p.filter((x) => x !== i))}><Sr>{q.tiles[i]}</Sr></button>
        ))}
      </div>
      <div className="tiles">
        {q.tiles.map((t, i) => (
          <button key={i} className={'tile' + (picked.includes(i) ? ' used' : '')} disabled={!!res || picked.includes(i)} onClick={() => setPicked((p) => [...p, i])}><Sr>{t}</Sr></button>
        ))}
      </div>
      {!res && <button className="cta" disabled={picked.length !== q.tiles.length} onClick={check}>Ellenőrzés</button>}
    </>
  );
}

function Type({ q, res, settle }: AskProps & { q: Extract<Question, { kind: 'type' }> }) {
  const [val, setVal] = useState('');
  const e = q.entry!;
  const input = useRef<HTMLInputElement>(null);
  const check = () => {
    const v = judge(val, answersFor(e));
    input.current?.blur();
    settle(v !== 'wrong', v === 'accent' ? 'Az ékezetre figyelj, így írjuk pontosan.' : undefined);
  };
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); if (val.trim() && !res) check(); }}>
      <div className="q-label">Írd le szerbül</div>
      <div className="q-main">{e.hu}</div>
      <input ref={input} id="valasz" className="answer" value={val} disabled={!!res} onChange={(ev) => setVal(ev.target.value)} placeholder="Válaszod"
        aria-label="Válaszod szerbül" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} lang="sr" />
      {!res && (
        <>
          <div className="keys">{['č', 'ć', 'š', 'ž', 'đ'].map((k) => (
            <button type="button" key={k} onClick={() => { setVal((v) => v + k); input.current?.focus(); }}>{k}</button>))}</div>
          <button className="cta" disabled={!val.trim()}>Ellenőrzés</button>
          <button type="button" className="ghost" onClick={() => settle(false)}>Nem tudom</button>
        </>
      )}
    </form>
  );
}
