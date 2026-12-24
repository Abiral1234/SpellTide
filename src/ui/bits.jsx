import { useEffect, useId, useRef, useState } from 'react';
import { MAX_GUESSES } from '../config.js';
import { SYMBOLS, LABELS, HIT, NEAR, MISS, msUntilNextDay, formatCountdown, weekdayOf } from '../core/index.js';
import { WORD_LENGTH_BY_WEEKDAY } from '../config.js';

export const Icon = {
  help: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8" /><circle cx="12" cy="17.2" r=".6" className="fill" /></svg>
  ),
  stats: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6" /></svg>
  ),
  archive: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
  ),
  backspace: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7Z" /><path d="M12.5 9.5l5 5M17.5 9.5l-5 5" /></svg>
  ),
  bulb: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></svg>
  ),
  share: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>
  ),
  enter: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5v7a3 3 0 0 1-3 3H6" /><path d="M10 11l-4 4 4 4" /></svg>
  ),
  next: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19h14" /></svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
  ),
};

/** Letters with their feedback symbol underneath. Used for guesses and examples. */
export function SymbolWord({ word, evaluation, animate = false }) {
  return (
    <span className="sword" aria-hidden="true">
      {[...word].map((ch, i) => {
        const s = evaluation?.[i];
        return (
          <span key={i} className={`cell ${s ? `is-${s}` : ''} ${animate ? 'pop' : ''}`} style={animate ? { animationDelay: `${i * 70}ms` } : undefined}>
            <span className="ch">{ch.toUpperCase()}</span>
            <span className="sym">{s ? SYMBOLS[s] : ' '}</span>
          </span>
        );
      })}
    </span>
  );
}

export function Legend() {
  return (
    <ul className="legend" aria-label="Symbol key">
      {[HIT, NEAR, MISS].map((s) => (
        <li key={s}><span className={`sym-lg is-${s}`} aria-hidden="true">{SYMBOLS[s]}</span> {LABELS[s]}</li>
      ))}
    </ul>
  );
}

/** Weekly word-length gauge: the "tide" rises from Monday (4) to Sunday (7). */
export function TideGauge({ dateKey }) {
  const today = weekdayOf(dateKey);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const label = `Word length rises through the week, from ${WORD_LENGTH_BY_WEEKDAY[1]} letters on Monday to ${WORD_LENGTH_BY_WEEKDAY[0]} on Sunday. Today, ${full[today]}: ${WORD_LENGTH_BY_WEEKDAY[today]} letters.`;
  return (
    <div className="gauge" role="img" aria-label={label}>
      {order.map((d) => {
        const len = WORD_LENGTH_BY_WEEKDAY[d];
        return (
          <span key={d} className={`gauge-col ${d === today ? 'is-today' : ''}`}>
            <span className="gauge-bar" style={{ '--h': (len - 3) / 4 }}><span className="gauge-n">{len}</span></span>
            <span className="gauge-day">{names[d]}</span>
          </span>
        );
      })}
    </div>
  );
}

export function Countdown({ onRollover }) {
  const [ms, setMs] = useState(() => msUntilNextDay());
  const fired = useRef(false);
  useEffect(() => {
    const id = setInterval(() => {
      const left = msUntilNextDay();
      setMs(left);
      if (left < 1000 && !fired.current) { fired.current = true; onRollover?.(); }
    }, 1000);
    return () => clearInterval(id);
  }, [onRollover]);
  return <span className="countdown" aria-label={`Next puzzle in ${formatCountdown(ms)}`}>{formatCountdown(ms)}</span>;
}

export function StatsBlock({ stats, highlight }) {
  const max = Math.max(1, ...stats.distribution);
  return (
    <div className="stats">
      <dl className="stat-row">
        <div><dt>Played</dt><dd>{stats.played}</dd></div>
        <div><dt>Win %</dt><dd>{stats.winRate}</dd></div>
        <div><dt>Streak</dt><dd>{stats.currentStreak}</dd></div>
        <div><dt>Best</dt><dd>{stats.maxStreak}</dd></div>
      </dl>
      <h3 className="eyebrow">Solved in</h3>
      <ol className="dist" aria-label="Wins by number of guesses">
        {stats.distribution.map((n, i) => (
          <li key={i} className={highlight === i + 1 ? 'is-now' : ''}>
            <span className="dist-k">{i + 1}</span>
            <span className="dist-track"><span className="dist-bar" style={{ '--w': n / max }} /></span>
            <span className="dist-v">{n}</span>
          </li>
        ))}
      </ol>
      <p className="muted small">
        {stats.avgScore == null
          ? `Score = guesses + clues. Lower is better (best possible: 1, worst win: ${MAX_GUESSES + 3}).`
          : `Average score ${stats.avgScore.toFixed(1)} · score = guesses + clues, lower is better.`}
      </p>
    </div>
  );
}

/** An on/off row for the settings popup. The whole row is the tap target. */
export function Switch({ label, hint, on, onToggle }) {
  const id = useId();
  return (
    <button type="button" className="setting switch-row" role="switch" aria-checked={Boolean(on)} aria-labelledby={`${id}-l`} aria-describedby={`${id}-h`} onClick={onToggle}>
      <span>
        <span className="setting-name" id={`${id}-l`}>{label}</span>
        <span className="muted small" id={`${id}-h`}>{hint}</span>
      </span>
      <span className="switch" aria-hidden="true" />
    </button>
  );
}

/** Native <dialog> modal: focus trapping and Esc handling come for free. */
export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="modal-body">
        <header className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close" autoFocus>{Icon.close}</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
