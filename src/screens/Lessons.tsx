import { LESSONS } from '../data/course';
import { useStore } from '../data/store';
import { Head } from '../components/ui';

export function Lessons({ open }: { open: (id: string) => void }) {
  const { state } = useStore();
  const units = [...new Set(LESSONS.map((l) => l.unit))];
  const next = LESSONS.find((l) => (state.steps[l.id] ?? 0) < 5)?.id;
  return (
    <div className="screen">
      <Head title="Leckék" sub="Sorban a legjobb, de bármelyiket megnyithatod." />
      {units.map((u) => (
        <div key={u}>
          <div className="block-title">{u}</div>
          <section className="card list">
            {LESSONS.filter((l) => l.unit === u).map((l) => {
              const d = state.steps[l.id] ?? 0;
              return (
                <button key={l.id} className="week-row" onClick={() => open(l.id)}>
                  <span className={'tick' + (d >= 5 ? ' tick-on' : l.id === next ? ' tick-next' : '')}>{d >= 5 ? '✓' : l.no}</span>
                  <span className="week-name"><b>{l.title}</b><span className="muted small">{l.grammarTitle}</span></span>
                  {d > 0 && d < 5 && <span className="week-pct">{d}/5</span>}
                  <span className="chev">›</span>
                </button>
              );
            })}
          </section>
        </div>
      ))}
    </div>
  );
}
