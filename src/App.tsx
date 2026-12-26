import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useStore } from './data/store';
import { LESSONS } from './data/course';
import { Today } from './screens/Today';
import { Lessons } from './screens/Lessons';
import { LessonView } from './screens/LessonView';
import { Library } from './screens/Library';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';

type Tab = 'today' | 'lessons' | 'library' | 'progress' | 'settings';
const TABS: { id: Tab; label: string; d: string }[] = [
  { id: 'today', label: 'Ma', d: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  { id: 'lessons', label: 'Leckék', d: 'M4 6h16M4 12h16M4 18h10' },
  { id: 'library', label: 'Tudástár', d: 'M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13C17 4 14 4.500 12 6zM12 6v13' },
  { id: 'progress', label: 'Haladás', d: 'M5 20v-6M12 20V9M19 20V4' },
  { id: 'settings', label: 'Beállítások', d: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 5.800v4.400M9 13.800v4.400' },
];

export default function App() {
  const { saveFailed } = useStore();
  const [tab, setTab] = useState<Tab>('today');
  const [lesson, setLesson] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  const [, tick] = useState(0);
  // Ha az app reggelig nyitva marad, a mai nap frissüljön
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [tab, lesson]);
  const current = LESSONS.find((l) => l.id === lesson);

  return (
    <>
      <main>
        {saveFailed && <div className="card msg" role="alert">A haladást most nem sikerült elmenteni ezen a készüléken.</div>}
        {current ? <LessonView key={current.id} lesson={current} back={() => setLesson(null)} />
          : tab === 'today' ? <Today openLesson={setLesson} setFull={setFull} />
          : tab === 'lessons' ? <Lessons open={setLesson} />
          : tab === 'library' ? <Library />
          : tab === 'progress' ? <Progress />
          : <Settings updateApp={needRefresh ? () => updateServiceWorker(true) : undefined} />}
      </main>
      {!current && !full && (
        <nav className="tabbar">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={t.d} /></svg>
              <span>{t.label}</span>
              {t.id === 'settings' && needRefresh && <span className="dot" />}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
