import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GAME_NAME, MAX_GUESSES, MAX_CLUES, ARCHIVE, START_DATE, WORD_LENGTH_BY_WEEKDAY, UNLIMITED } from '../config.js';
import {
  computeStats, retentionEvents, isDateKey, daysBetween, formatDateShort, weekdayName,
  evaluateGuess, isFinished, scoreOf, newRecord,
  upcomingDailyWords, pickUnlimited, unlimitedPuzzle, newUnlimitedStats, recordUnlimitedResult, summarizeUnlimited,
} from '../core/index.js';
import { lastPublicDate } from '../core/pastPuzzles.js';
import { book, bank, HAS_GUIDE_PAGE } from '../game-setup.js';
import { store, todayKey, applyTheme } from '../platform/web.js';
import { initAnalytics, track } from '../platform/analytics.js';
import { setCues, playCue, isTouchDevice, canPlaySound, canVibrate } from '../platform/cues.js';
import { hasArchivePass } from '../platform/entitlements.js';
import GameView from './GameView.jsx';
import { markSvg } from './brand.js';
import { Icon, Legend, Modal, StatsBlock, SymbolWord, Switch, TideGauge } from './bits.jsx';

const THEMES = [['light', 'Light'], ['dark', 'Dark'], ['system', 'Match device']];

/** Settings with light as the default theme. Players saved before v2 got the old
 *  'system' default written automatically, so that one value moves to light once;
 *  an explicit light or dark choice is kept. Mirrors the pre-paint script in index.html.
 *  Sound starts on for phones and tablets and off for computers. */
function loadSettings() {
  const saved = store.get('settings', {});
  const s = { theme: 'light', sound: isTouchDevice(), haptics: true, ...saved, themeV: 2 };
  if (!saved.themeV && saved.theme !== 'dark') s.theme = 'light';
  store.set('settings', s);
  return s;
}

/** Unlimited is the home screen when enabled; today's daily puzzle lives at #daily. */
function parseRoute(hash) {
  const h = hash.replace(/^#/, '');
  if (h === 'archive') return { view: 'archive' };
  if ((h === 'unlimited' || h === '') && UNLIMITED.enabled) return { view: 'unlimited' };
  const m = h.match(/^day-(\d{4}-\d{2}-\d{2})$/);
  if (m && isDateKey(m[1])) return { view: 'day', date: m[1] };
  return { view: 'today' };
}

function useHashRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const on = () => { setRoute(parseRoute(window.location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

function useInstallPrompt() {
  const [evt, setEvt] = useState(null);
  useEffect(() => {
    const on = (e) => { e.preventDefault(); setEvt(e); };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);
  if (!evt) return null;
  return async () => { evt.prompt(); await evt.userChoice.catch(() => {}); setEvt(null); };
}

export default function App() {
  const [today, setToday] = useState(todayKey);
  const route = useHashRoute();
  const [records, setRecords] = useState(() => store.get('records', {}));
  const [settings, setSettings] = useState(loadSettings);
  const [modal, setModal] = useState(null);
  const [statsTab, setStatsTab] = useState('daily');
  // Unlimited: {n: games started, current: {id, entry, record}, recent: [words], stats}
  const [unlimited, setUnlimited] = useState(() => store.get('unlimited', null));
  const [toast, setToast] = useState({ id: 0, text: '' });
  const [announcement, setAnnouncement] = useState('');
  const installPrompt = useInstallPrompt();
  const toastTimer = useRef();

  const updateSettings = useCallback((patch) => {
    setSettings((s) => { const next = { ...s, ...patch }; store.set('settings', next); return next; });
  }, []);

  useEffect(() => { applyTheme(settings.theme); }, [settings.theme]);
  useEffect(() => { setCues(settings); }, [settings]);

  // Anonymous retention events, once per load.
  useEffect(() => {
    initAnalytics();
    const { visits, events } = retentionEvents(store.get('visits', null), todayKey());
    store.set('visits', visits);
    events.forEach((e) => track(e));
  }, []);

  // Keep "today" fresh if the tab stays open past midnight or is resumed later.
  const rollover = useCallback(() => setToday(todayKey()), []);
  useEffect(() => {
    const id = setInterval(rollover, 30_000);
    const vis = () => document.visibilityState === 'visible' && rollover();
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, [rollover]);

  const saveRecord = useCallback((rec) => {
    setRecords((prev) => { const next = { ...prev, [rec.date]: rec }; store.set('records', next); return next; });
  }, []);

  const saveUnlimited = useCallback((update) => {
    setUnlimited((prev) => { const next = update(prev); if (next !== prev) store.set('unlimited', next); return next; });
  }, []);

  /** Starts a fresh unlimited puzzle, never one of the upcoming daily answers. */
  const nextUnlimited = useCallback(() => {
    saveUnlimited((prev) => {
      const exclude = upcomingDailyWords(book, todayKey(), UNLIMITED.skipUpcomingDays);
      const e = pickUnlimited(bank, { exclude, recent: prev?.recent ?? [] });
      const n = (prev?.n ?? 0) + 1;
      return {
        n,
        current: { id: n, entry: { word: e.word, theme: e.theme, clues: e.clues, fact: e.fact }, record: newRecord(`unlimited-${n}`) },
        recent: [e.word, ...(prev?.recent ?? [])].slice(0, UNLIMITED.recentMemory),
        stats: prev?.stats ?? newUnlimitedStats(MAX_GUESSES),
      };
    });
  }, [saveUnlimited]);

  const saveUnlimitedRecord = useCallback((rec) => {
    saveUnlimited((prev) => {
      if (!prev?.current || prev.current.record.date !== rec.date) return prev;
      const finishedNow = !isFinished(prev.current.record) && isFinished(rec);
      return {
        ...prev,
        current: { ...prev.current, record: rec },
        stats: finishedNow ? recordUnlimitedResult(prev.stats, rec, MAX_GUESSES) : prev.stats,
      };
    });
  }, [saveUnlimited]);

  // First visit to Unlimited: deal a puzzle.
  useEffect(() => {
    if (route.view === 'unlimited' && !unlimited?.current) nextUnlimited();
  }, [route.view, unlimited, nextUnlimited]);

  const notify = useCallback((text) => {
    clearTimeout(toastTimer.current);
    setToast((t) => ({ id: t.id + 1, text }));
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, text: '' })), 2600);
  }, []);

  const closeModal = () => setModal(null);

  /** Turning sound or vibration on plays a sample of just that one. */
  const toggleCue = (key) => {
    const on = !settings[key];
    updateSettings({ [key]: on });
    if (!on) return;
    setCues({ [key]: true });
    playCue('clue');
    setCues({ ...settings, [key]: true });
  };

  const stats = useMemo(() => computeStats(records, today, MAX_GUESSES), [records, today]);
  const uStats = useMemo(() => summarizeUnlimited(unlimited?.stats, MAX_GUESSES), [unlimited?.stats]);
  const uCurrent = unlimited?.current;
  const uPuzzle = useMemo(() => (uCurrent ? unlimitedPuzzle(uCurrent.entry, uCurrent.id) : null), [uCurrent?.id, uCurrent?.entry]); // eslint-disable-line react-hooks/exhaustive-deps

  const openStats = () => { setStatsTab(route.view === 'unlimited' ? 'unlimited' : 'daily'); setModal('stats'); };

  const shared = { today, notify, announce: setAnnouncement, onRollover: rollover };
  let main;
  let isGame = false;
  if (route.view === 'archive' && ARCHIVE.enabled) {
    main = <ArchiveView today={today} records={records} />;
  } else if (route.view === 'unlimited') {
    isGame = Boolean(uPuzzle);
    main = uPuzzle && (
      <GameView key={`u-${uCurrent.id}`} puzzle={uPuzzle} record={uCurrent.record} saveRecord={saveUnlimitedRecord} stats={uStats} isToday={false} onNext={nextUnlimited} {...shared} />
    );
  } else if (route.view === 'day' && route.date < today && daysBetween(START_DATE, route.date) >= 0 && ARCHIVE.enabled) {
    isGame = canPlayArchive(route.date, today, records);
    main = isGame
      ? <DailyGame key={route.date} date={route.date} records={records} saveRecord={saveRecord} stats={stats} {...shared} />
      : <PastDay date={route.date} />;
  } else {
    isGame = true;
    main = <DailyGame key={today} date={today} records={records} saveRecord={saveRecord} stats={stats} installPrompt={installPrompt} {...shared} />;
  }

  return (
    <>
      <a className="skip" href="#main">Skip to puzzle</a>
      <header className="topbar">
        <div className="topbar-inner is-split">
          <nav className="tools tools-left" aria-label="Help and archive">
            <button type="button" className="icon-btn" onClick={() => setModal('help')} aria-label="How to play" title="How to play">{Icon.help}</button>
            {ARCHIVE.enabled && <a className={`icon-btn ${route.view === 'archive' ? 'is-active' : ''}`} href="#archive" aria-label="Archive" title="Archive">{Icon.archive}</a>}
          </nav>
          <a className="brand" href="#" aria-label={`${GAME_NAME}, home`}>
            <span className="brand-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: markSvg({ size: 30, id: 'st-tile-head' }) }} />
            <span className="brand-name">{GAME_NAME}</span>
          </a>
          <nav className="tools tools-right" aria-label="Stats and settings">
            <button type="button" className="icon-btn" onClick={openStats} aria-label="Statistics" title="Statistics">{Icon.stats}</button>
            <button type="button" className="icon-btn" onClick={() => setModal('settings')} aria-label="Settings" title="Settings">{Icon.settings}</button>
          </nav>
        </div>
      </header>

      <main id="main" className={`wrap ${isGame ? 'is-game' : ''}`}>{main}</main>

      {/* The full site footer and the About text are plain HTML in index.html, after #root. */}
      {!HAS_GUIDE_PAGE && <footer className="wrap footer"><span>New puzzle every midnight, your time</span></footer>}

      <div className={`toast ${toast.text ? 'is-on' : ''}`} role="status" aria-live="polite">{toast.text}</div>
      <div className="sr-only" aria-live="polite">{announcement}</div>

      <Modal open={modal === 'help'} onClose={closeModal} title="How to play">
        <HelpContent today={today} />
      </Modal>
      <Modal open={modal === 'settings'} onClose={closeModal} title="Settings">
        <div className="settings">
          {canPlaySound() && <Switch label="Sound" hint="Key taps, guesses and wins" on={settings.sound} onToggle={() => toggleCue('sound')} />}
          {canVibrate() && <Switch label="Vibration" hint="Small buzzes as you play" on={settings.haptics} onToggle={() => toggleCue('haptics')} />}
          <div className="setting">
            <span className="setting-name" id="theme-label">Theme</span>
            <div className="seg" role="group" aria-labelledby="theme-label">
              {THEMES.map(([id, name]) => (
                <button type="button" key={id} className={settings.theme === id ? 'is-on' : ''} aria-pressed={settings.theme === id} onClick={() => updateSettings({ theme: id })}>{name}</button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
      <Modal open={modal === 'stats'} onClose={closeModal} title="Your statistics">
        {UNLIMITED.enabled && (
          <div className="seg" role="group" aria-label="Which statistics">
            <button type="button" className={statsTab === 'daily' ? 'is-on' : ''} aria-pressed={statsTab === 'daily'} onClick={() => setStatsTab('daily')}>
              <span aria-hidden="true">📅</span> Daily
            </button>
            <button type="button" className={statsTab === 'unlimited' ? 'is-on' : ''} aria-pressed={statsTab === 'unlimited'} onClick={() => setStatsTab('unlimited')}>
              <span aria-hidden="true">♾️</span> Unlimited
            </button>
          </div>
        )}
        <StatsBlock stats={statsTab === 'unlimited' ? uStats : stats} />
        {statsTab === 'unlimited' && <p className="muted small">Streak here means wins in a row. Unlimited games never touch your daily streak.</p>}
        <p className="muted small">Stats live only in this browser. Your stats are never sent anywhere, and no account is needed.</p>
      </Modal>
    </>
  );
}

/** Today's puzzle or an archive day, with its saved record. */
function DailyGame({ date, records, today, ...rest }) {
  const puzzle = useMemo(() => book.get(date), [date]);
  const saved = records[date];
  const record = useMemo(() => saved ?? newRecord(date), [saved, date]);
  return <GameView puzzle={puzzle} record={record} today={today} isToday={date === today} {...rest} />;
}

function HelpContent({ today }) {
  return (
    <div className="help">
      <p>Guess the day's hidden word in <strong>{MAX_GUESSES} tries</strong>. Every guess must be a real word of the right length.</p>
      <ul className="help-points">
        <li><strong>Theme:</strong> each day has a theme, and the answer fits it.</li>
        <li><strong>Clues:</strong> tap <em>Clue</em> above the board to reveal up to {MAX_CLUES} clues, from vague to specific.</li>
        <li><strong>Score</strong> = guesses + clues used. Lower is better.</li>
        {UNLIMITED.enabled && <li><strong>Unlimited:</strong> want more? Switch to <em>Unlimited</em> for random themed puzzles, as many as you like. They have their own stats and never touch your daily streak.</li>}
      </ul>
      <div className="tide-box">
        <TideGauge dateKey={today} />
        <p className="small"><strong>Rising tide:</strong> words grow through the week, from {WORD_LENGTH_BY_WEEKDAY[1]} letters on Monday to {WORD_LENGTH_BY_WEEKDAY[0]} on Sunday. Today is highlighted.</p>
      </div>
      <p className="eyebrow">Each letter gets a symbol</p>
      <Legend />
      <div className="example">
        <p className="small muted">Example: the answer is TIDE</p>
        <SymbolWord word="tied" evaluation={evaluateGuess('tied', 'tide')} />
        <p className="small">T and I are in the <strong>right spot</strong> (●). E and D are in the word but in the <strong>wrong spot</strong> (◐).</p>
        <SymbolWord word="reef" evaluation={evaluateGuess('reef', 'tide')} />
        <p className="small">R and F are <strong>not in the word</strong> (○). Only one E gets a mark, because TIDE has one E.</p>
      </div>
      <p className="small">One puzzle a day, the same for everyone, changing at your local midnight.{HAS_GUIDE_PAGE && <> <a href="/how-to-play/">Full guide and FAQ</a></>}</p>
    </div>
  );
}

function canPlayArchive(date, today, records) {
  if (!ARCHIVE.requiresPass || hasArchivePass()) return true;
  if (records[date]) return true; // you can always revisit a day you started
  return daysBetween(date, today) <= ARCHIVE.freeRecentDays;
}

/** The past-puzzle page for a day, or null until its answer is public (or in the single-file build). */
function puzzlePage(date) {
  return HAS_GUIDE_PAGE && date <= lastPublicDate() ? `/puzzles/${book.get(date).number}/` : null;
}

function ArchiveView({ today, records }) {
  const dates = book.pastDates(today);
  const locked = ARCHIVE.requiresPass && !hasArchivePass();
  return (
    <section className="archive" aria-labelledby="archive-title">
      <a className="btn-ghost back" href="#daily">{Icon.back} Today's puzzle</a>
      <h1 id="archive-title" className="theme-name">Archive</h1>
      {locked && (
        <div className="pass-card">
          <p>Pick a past day to see its theme, clues, answer and a fun fact. Days you've played open your own board.</p>
        </div>
      )}
      {dates.length === 0 ? (
        <p className="muted">Puzzle No. 1 is today. Past puzzles will show up here from tomorrow.</p>
      ) : (
        <ol className="archive-list">
          {dates.map((d) => {
            const p = book.get(d);
            const r = records[d];
            const open = canPlayArchive(d, today, records);
            const result = r && isFinished(r) ? (r.status === 'won' ? `Score ${scoreOf(r)}` : 'Missed') : r ? 'In progress' : '';
            return (
              <li key={d}>
                <a className={`archive-row ${open ? '' : 'is-locked'}`} href={open ? `#day-${d}` : puzzlePage(d) ?? `#day-${d}`}>
                  <span className="a-no tabular">No. {p.number}</span>
                  <span className="a-main">
                    <span className="a-theme">{p.theme}</span>
                    <span className="muted small">{weekdayName(d)}, {formatDateShort(d)} · {p.length} letters</span>
                  </span>
                  <span className="a-result small">{result || (open ? 'Play' : puzzlePage(d) ? 'Answer' : 'Soon')}</span>
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

/** A past day that can't be replayed: points to its public page instead. */
function PastDay({ date }) {
  const p = book.get(date);
  const page = puzzlePage(date);
  return (
    <section className="archive">
      <a className="btn-ghost back" href="#archive">{Icon.back} Archive</a>
      <p className="eyebrow">No. {p.number} · {formatDateShort(date)}</p>
      <h1 className="theme-name">{p.theme}</h1>
      <div className="pass-card">
        {page
          ? <p>This day is over. You can still see its clues, answer and fun fact.</p>
          : <p>This puzzle is still being played in some time zones. Its clues and answer appear here once the day has ended everywhere.</p>}
        {page && <a className="btn-primary" href={page}>See the clues and answer</a>}
        <a className={page ? 'btn-ghost' : 'btn-primary'} href="#daily">Play today's puzzle</a>
      </div>
    </section>
  );
}
