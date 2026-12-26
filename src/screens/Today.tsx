import { useMemo, useState } from 'react';
import { LESSONS, CARDS } from '../data/course';
import { TIPS } from '../data/tips';
import { useStore } from '../data/store';
import { dayNo, dueIds } from '../logic/srs';
import { reviewQuestion, type Question } from '../logic/questions';
import { Session } from '../components/Session';
import { Head, useSay } from '../components/ui';
import { Mission, STEPS } from './LessonView';

export function Today({ openLesson, setFull }: { openLesson: (id: string) => void; setFull: (v: boolean) => void }) {
  const { state, setMission } = useStore();
  const { voice } = useSay();
  const [qs, setQs] = useState<Question[] | null>(null);
  const today = dayNo();
  const due = useMemo(() => dueIds(state.cards, today).filter((id) => CARDS.has(id)), [state.cards, today]);
  const next = LESSONS.find((l) => (state.steps[l.id] ?? 0) < 5);
  const last = [...LESSONS].reverse().find((l) => (state.steps[l.id] ?? 0) >= 5);
  const n = Math.min(due.length, state.settings.cap);
  const stat = state.days[today];
  const started = Object.keys(state.steps).length > 0;

  const end = () => { setQs(null); setFull(false); };
  if (qs) return <Session questions={qs} schedule onDone={end} onQuit={end} />;

  const start = () => {
    setQs(due.slice(0, n).map((id) => reviewQuestion(id, state.cards[id], !!voice, state.settings)).filter((q): q is Question => !!q));
    setFull(true);
  };
  const date = new Date().toLocaleDateString('hu-HU', { weekday: 'long', month: 'long', day: 'numeric' });
  const done = next ? (state.steps[next.id] ?? 0) : 0;

  return (
    <div className="screen">
      <Head title={started ? 'Dobar dan!' : 'Dobro došla!'} sub={date[0].toUpperCase() + date.slice(1)} />
      {started && (
        <section className="card">
          <div className="card-title">Ismétlés</div>
          {n > 0 ? (
            <>
              <div className="phase-name">{n} kártya vár</div>
              <p className="muted">Ezzel kezdd, kb. {Math.max(1, Math.round(n / 6))} perc.{due.length > n && ` Összesen ${due.length} esedékes, a többi ráér.`}</p>
              <button className="primary" onClick={start}>Ismétlés indítása</button>
            </>
          ) : (
            <><div className="phase-name">Mára kész</div><p className="muted">{stat ? `Ma ${stat.right + stat.wrong} kérdésre válaszoltál.` : 'Ma nincs esedékes kártya.'}</p></>
          )}
        </section>
      )}
      {next ? (
        <section className="card">
          <div className="card-title">{next.no}. lecke, 24-ből</div>
          <div className="phase-name">{next.title}</div>
          <p className="muted">{next.goal}</p>
          <div className="progress"><div style={{ width: `${done * 20}%` }} /></div>
          <p className="muted small">{done ? `Következik: ${STEPS[done]}` : '5 rövid lépés, kb. 15–20 perc. Bármelyik után abbahagyhatod.'}</p>
          <button className="primary" onClick={() => openLesson(next.id)}>{done ? 'Folytatom a leckét' : 'Lecke megnyitása'}</button>
        </section>
      ) : (
        <section className="card"><div className="phase-name">Mind a 24 lecke kész. Bravo!</div><p className="muted">Innen a napi ismétlés és a beszélgetés visz tovább.</p></section>
      )}
      {last && !state.missions[last.id] && <Mission lesson={last} on={false} set={(v) => setMission(last.id, v)} />}
      <section className="card">
        <div className="card-title">Mai tanulási tipp</div>
        <p className="gp">{TIPS[today % TIPS.length]}</p>
      </section>
    </div>
  );
}
