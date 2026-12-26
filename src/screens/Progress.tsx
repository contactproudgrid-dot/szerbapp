import { CARDS, LESSONS } from '../data/course';
import { useStore } from '../data/store';
import { dayNo, LEARNED_BOX } from '../logic/srs';
import { EntryRow, Head } from '../components/ui';

const DAY = 86_400_000;
const NAMES = ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'];
const wd = (n: number) => new Date(n * DAY).getUTCDay();

export function Progress() {
  const { state } = useStore();
  const today = dayNo();
  const known = Object.entries(state.cards).filter(([id]) => CARDS.get(id)?.kind === 'word');
  const learned = known.filter(([, c]) => c.box >= LEARNED_BOX).length;
  const lessons = LESSONS.filter((l) => (state.steps[l.id] ?? 0) >= 5).length;
  const monday = today - ((wd(today) + 6) % 7);
  const from = monday - 21;
  const grid = Array.from({ length: 28 }, (_, i) => from + i);
  const active = grid.filter((d) => state.days[d]).length;
  const week = Array.from({ length: 7 }, (_, i) => state.days[today - i]).filter(Boolean);
  const total = week.reduce((s, d) => s + d.right + d.wrong, 0);
  const pct = total ? Math.round((week.reduce((s, d) => s + d.right, 0) / total) * 100) : null;
  const load = Array.from({ length: 7 }, (_, i) => Object.entries(state.cards).filter(([id, c]) => CARDS.has(id) && (i ? c.due === today + i : c.due <= today)).length);
  const max = Math.max(1, ...load);
  const hard = Object.entries(state.cards).filter(([id, c]) => c.missed > 1 && c.box < LEARNED_BOX && CARDS.has(id)).sort((a, b) => b[1].missed - a[1].missed).slice(0, 10);

  return (
    <div className="screen">
      <Head title="Haladás" />
      <section className="card">
        <div className="stats">
          <div><b>{lessons}</b><span>kész lecke</span><em>24-ből</em></div>
          <div><b>{known.length}</b><span>tanult szó</span><em>{learned} már biztos</em></div>
          <div><b>{pct === null ? '–' : pct + '%'}</b><span>elsőre jó</span><em>az elmúlt 7 napban</em></div>
        </div>
      </section>
      <section className="card">
        <div className="card-title">Az elmúlt 4 hét</div>
        <div className="cal">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className="cal-h">{NAMES[d]}</span>)}
          {grid.map((d) => <span key={d} className={'cal-d' + (state.days[d] ? ' on' : '') + (d === today ? ' now' : '') + (d > today ? ' later' : '')}>{new Date(d * DAY).getUTCDate()}</span>)}
        </div>
        <p className="muted small">{active} napon gyakoroltál. Egy kihagyott nap nem gond, a kártyák megvárnak.</p>
      </section>
      <section className="card">
        <div className="card-title">Mennyi ismétlés jön?</div>
        {load.map((n, i) => (
          <div key={i} className="bar-row"><span>{i === 0 ? 'Ma' : i === 1 ? 'Holnap' : NAMES[wd(today + i)]}</span><div className="bar"><div style={{ width: `${(n / max) * 100}%` }} /></div><b>{n}</b></div>
        ))}
      </section>
      {hard.length > 0 && (<><div className="block-title">Ezek mennek nehezebben</div><section className="card list">{hard.map(([id]) => <EntryRow key={id} e={CARDS.get(id)!} />)}</section></>)}
    </div>
  );
}
