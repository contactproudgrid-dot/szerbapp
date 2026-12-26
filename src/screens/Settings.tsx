import { useRef, useState } from 'react';
import { useStore } from '../data/store';
import { Head, useSay } from '../components/ui';
import type { Settings as S } from '../types';

function Pick<T extends string | number | boolean>({ label, value, options, set }: { label: string; value: T; options: [T, string][]; set: (v: T) => void }) {
  return (
    <div className="scale"><div className="scale-label"><span>{label}</span></div>
      <div className="scale-row" role="group" aria-label={label}>{options.map(([v, t]) => <button key={String(v)} aria-pressed={v === value} className={'scale-btn' + (v === value ? ' on' : '')} onClick={() => set(v)}>{t}</button>)}</div>
    </div>
  );
}

export function Settings({ updateApp }: { updateApp?: () => void }) {
  const { state, setSettings, replace, wipe } = useStore();
  const { voice, say } = useSay();
  const [msg, setMsg] = useState('');
  const [paste, setPaste] = useState('');
  const [ask, setAsk] = useState<{ text: string; go: () => void } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const s = state.settings;
  const set = <K extends keyof S>(k: K) => (v: S[K]) => setSettings({ [k]: v });

  const backup = async () => {
    const text = JSON.stringify(state);
    const f = new File([text], 'szerbul-mentes.json', { type: 'application/json' });
    if (navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text); setMsg('A mentés a vágólapra került. Illeszd be egy jegyzetbe.'); }
    catch { setPaste(text); setMsg('Másold ki a mentést az alsó mezőből egy jegyzetbe.'); }
  };
  const restore = (text: string) => setAsk({
    text: 'A visszaállítás lecseréli a mostani haladásodat. Folytatod?',
    go: () => { try { replace(text); setPaste(''); setMsg('Mentés visszaállítva.'); } catch (e) { setMsg('Nem sikerült: ' + (e instanceof SyntaxError ? 'hibás vagy hiányos szöveg.' : (e as Error).message)); } },
  });

  return (
    <div className="screen">
      <Head title="Beállítások" />
      {msg && <div className="card msg" role="status">{msg}</div>}
      {ask && (
        <div className="card msg" role="alertdialog" aria-label="Megerősítés"><p>{ask.text}</p>
          <button className="danger" onClick={() => { ask.go(); setAsk(null); }}>Igen, folytatom</button><button onClick={() => setAsk(null)}>Mégse</button></div>
      )}
      {updateApp && <section className="card"><div className="card-title">Új verzió érhető el</div><button className="primary" onClick={updateApp}>Frissítés most</button></section>}
      <section className="card">
        <div className="card-title">Tanulás</div>
        <Pick label="Írás" value={s.script} options={[['latin', 'Latin'], ['both', 'Mindkettő'], ['cyr', 'Ћирилица']]} set={set('script')} />
        <p className="muted small">A nyelvtani táblázatok mindig latin betűsek.</p>
        <Pick label="Ismétlés egyszerre" value={s.cap} options={[[10, '10'], [20, '20'], [40, '40']]} set={set('cap')} />
        <Pick label="Begépelős kérdések" value={s.typing} options={[[true, 'Igen'], [false, 'Nem']]} set={set('typing')} />
      </section>
      <section className="card">
        <div className="card-title">Kiejtés</div>
        {voice ? (
          <>
            <p className="gp">Hang: <b>{voice.name}</b>{voice.lang.toLowerCase().startsWith('sr') ? '' : '. Nem szerb, de a kiejtése nagyon közeli.'}</p>
            <button className="primary" onClick={() => say('Dobar dan! Kako si danas?')}>Kipróbálom</button>
            <Pick label="Sebesség" value={s.rate} options={[[0.65, 'Lassú'], [0.85, 'Nyugodt'], [1, 'Normál']]} set={set('rate')} />
            <Pick label="Automatikus lejátszás" value={s.sound} options={[[true, 'Igen'], [false, 'Nem']]} set={set('sound')} />
          </>
        ) : (
          <p className="gp">Ezen a készüléken nem találtam szerb vagy horvát hangot, ezért a hallás utáni kérdések kimaradnak. iPhone-on itt keresd: Beállítások → Kisegítő lehetőségek → Felolvasott tartalom → Hangok → horvát. Letöltés után indítsd újra az appot.</p>
        )}
      </section>
      <section className="card">
        <div className="card-title">Biztonsági mentés</div>
        <p className="muted small">A haladásod csak ezen a készüléken van. Időnként érdemes menteni.</p>
        <button className="primary" onClick={backup}>Haladás mentése</button>
        <button onClick={() => file.current?.click()}>Visszaállítás fájlból</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) restore(await f.text()); }} />
        <textarea id="mentes" className="note" placeholder="…vagy illeszd be ide a mentés szövegét" aria-label="Mentés szövege" value={paste} onChange={(e) => setPaste(e.target.value)} />
        {paste.trim() && <button onClick={() => restore(paste)}>Beillesztett mentés visszaállítása</button>}
        <button className="danger" onClick={() => setAsk({ text: 'Minden haladás törlődik ezen a készüléken. Biztosan újrakezded?', go: () => { wipe(); setMsg('Tiszta lappal indulsz.'); } })}>Haladás törlése</button>
      </section>
    </div>
  );
}
