import { useEffect, useMemo, useState } from 'react';
import type { Lesson } from '../types';
import { useStore } from '../data/store';
import { sentencePractice, wordPractice } from '../logic/questions';
import { ALPHABET } from '../logic/text';
import { Session } from '../components/Session';
import { Blocks, EntryRow, Head, useSay } from '../components/ui';

export const STEPS = ['Szavak', 'Szógyakorlat', 'Nyelvtan', 'Mondatok', 'Párbeszéd'];

export function LessonView({ lesson, back }: { lesson: Lesson; back: () => void }) {
  const { state, finishStep, setMission } = useStore();
  const { voice } = useSay();
  const done = state.steps[lesson.id] ?? 0;
  const [step, setStep] = useState<number | null>(null);
  const [hide, setHide] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); setHide(false); }, [step]);

  const questions = useMemo(() => step === 1 ? wordPractice(lesson, !!voice, state.settings) : step === 3 ? sentencePractice(lesson) : [],
    // Csak új gyakorlás indításakor készüljön új kérdéssor
    // eslint-disable-next-line
    [step, lesson]);

  const finish = (s: number) => { finishStep(lesson, s + 1); setStep(s + 1 < STEPS.length ? s + 1 : null); };

  if (step === 1 || step === 3)
    return <Session key={step} questions={questions} schedule={false} onDone={() => finish(step)} onQuit={() => setStep(null)} />;

  if (step === null)
    return (
      <div className="screen">
        <Head title={lesson.title} sub={lesson.goal} back={back} />
        <section className="card list">
          {STEPS.map((s, i) => {
            const locked = i > done;
            return (
              <button key={s} className="week-row" onClick={() => setStep(i)} disabled={locked}>
                <span className={'tick' + (i < done ? ' tick-on' : '')}>{i < done ? '✓' : i + 1}</span>
                <span className="week-name"><b>{s}</b>
                  <span className="muted small">{[`${lesson.words.length} új szó, meghallgatás`, 'Felismerés és felidézés', lesson.grammarTitle, 'Kiegészítés és mondatépítés', 'Olvasás és feladat'][i]}</span></span>
                {!locked && <span className="chev">›</span>}
              </button>
            );
          })}
        </section>
        {done < 5
          ? <button className="cta" onClick={() => setStep(done)}>{done ? 'Folytatom' : 'Kezdjük!'}</button>
          : <Mission lesson={lesson} on={!!state.missions[lesson.id]} set={(v) => setMission(lesson.id, v)} />}
      </div>
    );

  return (
    <div className="screen">
      <Head title={step === 2 ? lesson.grammarTitle : STEPS[step]} sub={`${lesson.no}. lecke · ${lesson.title}`} back={() => setStep(null)} />
      {step === 0 && (
        <>
          <p className="hint">{voice ? 'Koppints egy szóra, hallgasd meg, és mondd ki hangosan.' : 'Olvasd fel hangosan mindegyiket.'}</p>
          <section className="card list">{lesson.words.map((w) => <EntryRow key={w.id} e={w} />)}</section>
        </>
      )}
      {step === 2 && (
        <>
          <section className="card"><Blocks blocks={lesson.grammar} /></section>
          {lesson.id === 'betuk' && <Alphabet />}
          <div className="block-title">Példamondatok</div>
          <section className="card list">{lesson.sentences.map((s) => <EntryRow key={s.id} e={s} />)}</section>
        </>
      )}
      {step === 4 && (
        <>
          <p className="hint">Olvasd fel hangosan, aztán takard el a magyart, és próbáld megérteni úgy is.</p>
          <button className="ghost" onClick={() => setHide(!hide)}>{hide ? 'Magyar szöveg mutatása' : 'Magyar szöveg elrejtése'}</button>
          <section className={'card list' + (hide ? ' hide-hu' : '')}>{lesson.dialog.map((d, i) => <EntryRow key={i} e={d} who={d.who} />)}</section>
          <Mission lesson={lesson} on={!!state.missions[lesson.id]} set={(v) => setMission(lesson.id, v)} />
        </>
      )}
      <button className="cta" onClick={() => finish(step)}>{step === 4 ? 'Lecke kész' : 'Tovább'}</button>
    </div>
  );
}

export function Mission({ lesson, on, set }: { lesson: Lesson; on: boolean; set: (v: boolean) => void }) {
  return (
    <section className="card">
      <div className="card-title">Feladat az életben</div>
      <button className={'check-item mission' + (on ? ' on' : '')} aria-pressed={on} onClick={() => set(!on)}>
        <span className="tick">{on ? '✓' : ''}</span><span>{lesson.mission}</span>
      </button>
    </section>
  );
}
export function Alphabet() {
  return (
    <section className="card">
      <div className="card-title">A cirill ábécé</div>
      <p className="gp">Szerbiában mindkét írást használják. A latin betű elég a kezdéshez, de táblákon és hivatalos helyeken cirillt is látsz.</p>
      <div className="abc">{ALPHABET.map((l) => <div key={l.cyr}><b>{l.cyr.toUpperCase()} {l.cyr}</b><span>{l.lat}</span></div>)}</div>
    </section>
  );
}
