import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAME_NAME, MAX_CLUES, MAX_GUESSES, SITE_URL, UNLIMITED } from '../config.js';
import {
  KEYBOARD_ROWS, SYMBOLS, LABELS, HIT, NEAR, MISS, submitGuess, revealClue, isFinished, isDaily, scoreOf,
  evaluateGuess, letterStates, describeGuess, buildShareText, clueLabel, cheerFor,
  weekdayName, formatDateShort,
} from '../core/index.js';
import { dictionary } from '../game-setup.js';
import { loadWordList } from '@words';
import { copyText } from '../platform/web.js';
import { track } from '../platform/analytics.js';
import { playCue, playReveal } from '../platform/cues.js';
import { drawShareCard, shareImage, downloadBlob } from '../platform/shareCard.js';
import { Countdown, StatsBlock, AdSlot, Icon, Modal } from './bits.jsx';

const ERRORS = {
  length: (n) => `Use all ${n} letters`,
  'not-word': () => 'Not in the word list',
  repeat: () => 'You already tried that word',
};

const FLIP_MS = 90; // stagger between tiles when a guess is revealed
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');

/**
 * One puzzle on screen: daily (today or an archive day) or unlimited.
 * The parent owns the puzzle and its saved record; this view owns input and effects.
 * @param {{puzzle, record, saveRecord, stats, today, isToday, onNext?}} props
 *   stats: computeStats()/summarizeUnlimited() shape for this mode. onNext starts a new unlimited game.
 */
export default function GameView({ puzzle, record, saveRecord, stats, today, isToday, notify, announce, onRollover, installPrompt, onNext }) {
  const unlimited = Boolean(puzzle.unlimited);
  const finished = isFinished(record);
  const [input, setInput] = useState('');
  const [wordsReady, setWordsReady] = useState(() => dictionary.hasLength(puzzle.length));
  const [shakeKey, setShakeKey] = useState(0);
  const [freshRow, setFreshRow] = useState(-1);
  const [showResult, setShowResult] = useState(false);
  const [party, setParty] = useState(false);

  useEffect(() => {
    const len = puzzle.length;
    if (dictionary.hasLength(len)) { setWordsReady(true); return undefined; }
    let alive = true;
    setWordsReady(false);
    loadWordList(len)
      .then((text) => { dictionary.add(len, text); if (alive) setWordsReady(true); })
      .catch(() => notify('The word list did not load. Check your connection, then reload the page.'));
    return () => { alive = false; };
  }, [puzzle.length, notify]);

  const keyStates = useMemo(() => letterStates(record.guesses, puzzle.word), [record.guesses, puzzle.word]);

  const submit = useCallback(() => {
    if (finished) return;
    if (input.length === puzzle.length && !wordsReady) { notify('Still loading the word list. Try again in a moment.'); return; }
    const { record: next, error, evaluation } = submitGuess(record, puzzle, input, {
      isWord: dictionary.has, today, maxGuesses: MAX_GUESSES,
    });
    if (error) {
      notify(ERRORS[error]?.(puzzle.length) ?? 'Try another word');
      playCue('error');
      setShakeKey((k) => k + 1);
      return;
    }
    saveRecord(next);
    playReveal(evaluation, FLIP_MS);
    if (isFinished(next)) notify('');
    setInput('');
    setFreshRow(next.guesses.length - 1);
    const left = MAX_GUESSES - next.guesses.length;
    let msg = `Guess ${next.guesses.length}: ${describeGuess(next.guesses.at(-1), evaluation)}.`;
    if (next.status === 'won') msg += ` Solved! Score ${scoreOf(next)}.`;
    else if (next.status === 'lost') msg += ` Out of guesses. The word was ${puzzle.word.toUpperCase()}.`;
    else msg += ` ${left} ${left === 1 ? 'guess' : 'guesses'} left.`;
    announce(msg);
    if (isFinished(next)) {
      const cheer = cheerFor(next);
      const text = next.status === 'won'
        ? `${cheer.text} ${cheer.emoji}`
        : `${cheer.text}. ${unlimited ? 'Try another!' : 'Better luck tomorrow!'}`;
      setTimeout(() => {
        notify(text);
        playCue(next.status);
        if (next.status === 'won') setParty(true);
      }, puzzle.length * FLIP_MS + 350);
      if (isDaily(next)) track(next.status === 'won' ? 'puzzle_won' : 'puzzle_lost', { score: scoreOf(next), clues: next.clues });
      else if (unlimited) track(next.status === 'won' ? 'unlimited_won' : 'unlimited_lost', { score: scoreOf(next), clues: next.clues });
    }
  }, [finished, input, puzzle, wordsReady, record, today, saveRecord, notify, announce, unlimited]);

  const onKey = useCallback((key) => {
    if (finished) return;
    if (key === 'enter') submit();
    else if (key === 'back') {
      if (input.length > 0) playCue('back');
      setInput((s) => s.slice(0, -1));
    } else if (/^[a-z]$/.test(key)) {
      if (input.length < puzzle.length) playCue('key');
      setInput((s) => (s.length < puzzle.length ? s + key : s));
    }
  }, [finished, submit, input.length, puzzle.length]);

  // Physical keyboard. In unlimited, Enter after a finished game starts the next one.
  useEffect(() => {
    const handler = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (tag === 'BUTTON' && e.key === 'Enter') return; // let buttons activate normally
      const k = e.key.toLowerCase();
      if (finished) {
        if (k === 'enter' && onNext) { e.preventDefault(); onNext(); }
        return;
      }
      if (k === 'enter') { e.preventDefault(); onKey('enter'); return; }
      if (k !== 'backspace' && !/^[a-z]$/.test(k)) return;
      // Typing moves on from the last button used (a clue, Settings), so Enter submits the guess instead of pressing it again.
      if (tag === 'BUTTON') e.target.blur();
      if (k === 'backspace') { e.preventDefault(); onKey('back'); } else onKey(k);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onKey, finished, onNext]);

  // Pop the result card open once the final row has finished flipping.
  useEffect(() => {
    if (!finished || freshRow < 0) return undefined;
    const id = setTimeout(() => setShowResult(true), puzzle.length * FLIP_MS + 1900);
    return () => clearTimeout(id);
  }, [finished, freshRow, puzzle.length]);

  // Bubbles float up for a few seconds after a win.
  useEffect(() => {
    if (!party) return undefined;
    const id = setTimeout(() => setParty(false), 3600);
    return () => clearTimeout(id);
  }, [party]);

  const onReveal = () => {
    const next = revealClue(record, { today, maxClues: MAX_CLUES });
    if (next === record) return;
    saveRecord(next);
    playCue('clue');
    announce(`Clue ${next.clues}: ${puzzle.clues[next.clues - 1]}`);
    if (isDaily(next)) track('clue_revealed', { n: next.clues });
  };

  const left = MAX_GUESSES - record.guesses.length;
  const won = record.status === 'won';

  return (
    <div className="game">
      <section className="puzzle-head" aria-labelledby="theme-title">
        {UNLIMITED.enabled && (
          <nav className="mode-switch" aria-label="Game mode">
            <a href="#daily" className={unlimited ? '' : 'is-on'} aria-current={unlimited ? undefined : 'page'}>
              <span aria-hidden="true">📅</span> Daily
            </a>
            <a href="#unlimited" className={unlimited ? 'is-on' : ''} aria-current={unlimited ? 'page' : undefined}>
              <span aria-hidden="true">♾️</span> Unlimited
            </a>
          </nav>
        )}
        <h1 id="theme-title" className="theme-name"><span className="sr-only">Theme: </span>{puzzle.theme}</h1>
        <div className="puzzle-bar">
          {unlimited ? (
            <span className="chip tabular">Game {puzzle.number}</span>
          ) : (
            <span className="chip tabular">
              No. {puzzle.number}{isToday ? ' · Today' : ` · ${weekdayName(puzzle.date).slice(0, 3)}, ${formatDateShort(puzzle.date).replace(/, \d{4}$/, '')}`}
            </span>
          )}
          <span className="chip tabular"><span aria-hidden="true">🔤</span> {puzzle.length} letters</span>
          <span className="chip tabular" aria-label={`Score ${scoreOf(record)}, ${finished ? `${record.guesses.length} guesses used` : `${left} of ${MAX_GUESSES} guesses left`}`}>
            <span aria-hidden="true">⭐</span> {scoreOf(record)}
          </span>
        </div>
      </section>

      <ClueStrip clues={puzzle.clues} used={record.clues} finished={finished} won={won} onReveal={onReveal} />

      <section className="board-wrap" aria-label="Guesses">
        {party && <Bubbles />}
        <ol className="board" style={{ '--len': puzzle.length, '--rows': MAX_GUESSES }}>
          {Array.from({ length: MAX_GUESSES }, (_, r) => {
            const g = record.guesses[r];
            if (g) {
              const ev = evaluateGuess(g, puzzle.word);
              return (
                <li key={r} className="board-row">
                  <TileRow word={g} evaluation={ev} animate={r === freshRow} celebrate={r === freshRow && g === puzzle.word} />
                  <span className="sr-only">{`Guess ${r + 1}: ${describeGuess(g, ev)}`}</span>
                </li>
              );
            }
            const isInput = !finished && r === record.guesses.length;
            if (isInput) {
              return (
                <li key={`input-${shakeKey}`} className="board-row is-input" data-shake={shakeKey > 0 ? '1' : undefined}>
                  <span className="tiles" aria-hidden="true">
                    {Array.from({ length: puzzle.length }, (_, i) => (
                      <span key={i} className={`tile ${input[i] ? 'is-filled' : ''} ${i === input.length ? 'is-next' : ''}`}>
                        <span className="ch">{input[i]?.toUpperCase() ?? ''}</span>
                      </span>
                    ))}
                  </span>
                  <span className="sr-only">
                    {input ? `Typing: ${input.toUpperCase().split('').join(' ')}` : `Type a ${puzzle.length}-letter word. ${left} ${left === 1 ? 'guess' : 'guesses'} left.`}
                  </span>
                </li>
              );
            }
            return (
              <li key={r} className="board-row is-empty" aria-hidden="true">
                <span className="tiles">
                  {Array.from({ length: puzzle.length }, (_, i) => <span key={i} className="tile" />)}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <ul className="legend legend-mini" aria-label="Symbol key">
        {[HIT, NEAR, MISS].map((s) => (
          <li key={s}><span className={`sym-lg is-${s}`} aria-hidden="true">{SYMBOLS[s]}</span> {LABELS[s]}</li>
        ))}
      </ul>

      <div className="dock">
        {finished ? (
          <section className={`result-bar ${won ? 'is-won' : 'is-lost'} ${unlimited ? 'is-unlimited' : ''}`} aria-label="Result">
            <div className="result-main">
              <span className="eyebrow">{won ? `Solved · score ${scoreOf(record)}` : 'The word was'}</span>
              <span className="result-word">{puzzle.word.toUpperCase()}</span>
              {!unlimited && (
                <span className="result-next"><span className="eyebrow">Next puzzle</span> <Countdown onRollover={onRollover} /></span>
              )}
            </div>
            <div className="result-actions">
              {unlimited ? (
                <>
                  <button type="button" className="btn-ghost" onClick={() => setShowResult(true)}>{Icon.share} Results</button>
                  <button type="button" className="btn-primary" onClick={onNext}>Next word {Icon.next}</button>
                </>
              ) : (
                <button type="button" className="btn-primary" onClick={() => setShowResult(true)}>{Icon.share} Results</button>
              )}
            </div>
            {!unlimited && !isToday && <a className="btn-ghost result-today" href="#daily">Play today's puzzle</a>}
          </section>
        ) : (
          <Keyboard states={keyStates} onKey={onKey} ready={input.length === puzzle.length} />
        )}
      </div>

      <Modal open={showResult && finished} onClose={() => setShowResult(false)} title={won ? <><span aria-hidden="true">🌊 </span>High tide</> : <><span aria-hidden="true">🏝️ </span>Low tide</>}>
        {finished && (
          <EndPanel
            puzzle={puzzle} record={record} stats={stats} isToday={isToday} notify={notify} onRollover={onRollover} installPrompt={installPrompt}
            onNext={onNext && (() => { setShowResult(false); onNext(); })}
          />
        )}
      </Modal>
    </div>
  );
}

/** Fixed-height clue bar: revealing a clue never changes the board size. */
function ClueStrip({ clues, used, finished, won, onReveal }) {
  const [view, setView] = useState(used - 1);
  useEffect(() => { setView(used - 1); }, [used]); // jump to the newest clue
  const idx = Math.min(Math.max(view, 0), used - 1);
  const canReveal = !finished && used < clues.length;

  if (used === 0) {
    return (
      <section className="clue-strip is-empty" aria-label="Clues">
        {finished ? (
          <p className="clue-none">{won ? <><span aria-hidden="true">🎉 </span>No clues needed!</> : 'No clues used'}</p>
        ) : (
          <button type="button" className="clue-cta" onClick={onReveal}>
            {Icon.bulb} Stuck? Reveal a clue <span className="clue-cost">+1 score</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="clue-strip" aria-label="Clues">
      <span className="clue-n" aria-hidden="true">{idx + 1}</span>
      <p className="clue-text"><span className="sr-only">Clue {idx + 1} of {clues.length}: </span>{clues[idx]}</p>
      <div className="clue-side">
        <div className="clue-dots">
          {clues.map((_, i) => (i < used ? (
            <button key={i} type="button" className={`clue-dot is-on ${i === idx ? 'is-current' : ''}`} onClick={() => setView(i)} aria-label={`Show clue ${i + 1}`} aria-pressed={i === idx} />
          ) : (
            <span key={i} className="clue-dot" aria-hidden="true" />
          )))}
        </div>
        {canReveal && (
          <button type="button" className="clue-more" onClick={onReveal} aria-label={`Reveal clue ${used + 1}, adds 1 to your score`}>
            {Icon.bulb} +1
          </button>
        )}
      </div>
    </section>
  );
}

function Bubbles() {
  const bubbles = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    left: Math.random() * 100,
    size: 8 + Math.random() * 22,
    delay: Math.random() * 900,
    dur: 1800 + Math.random() * 1400,
    hue: i % 3,
  })), []);
  return (
    <span className="bubbles" aria-hidden="true">
      {bubbles.map((b, i) => (
        <span
          key={i}
          className={`bubble hue-${b.hue}`}
          style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDelay: `${b.delay}ms`, animationDuration: `${b.dur}ms` }}
        />
      ))}
    </span>
  );
}

function TileRow({ word, evaluation, animate, celebrate }) {
  const len = word.length;
  return (
    <span className="tiles" aria-hidden="true">
      {[...word].map((ch, i) => {
        const s = evaluation[i];
        const delay = celebrate ? `${i * FLIP_MS}ms, ${len * FLIP_MS + 250 + i * 90}ms` : `${i * FLIP_MS}ms`;
        return (
          <span key={i} className={`tile is-${s} ${animate ? 'flip' : ''} ${celebrate ? 'hop' : ''}`} style={animate ? { animationDelay: delay } : undefined}>
            <span className="ch">{ch.toUpperCase()}</span>
            <span className="sym">{SYMBOLS[s]}</span>
          </span>
        );
      })}
    </span>
  );
}

/** ready: every letter is typed, so Enter will submit (it pulses to say so). */
function Keyboard({ states, onKey, ready }) {
  return (
    // Clicks don't take focus, so Enter on a real keyboard submits instead of repeating the last letter clicked.
    <div className="keyboard" role="group" aria-label="Keyboard" onMouseDown={(e) => e.preventDefault()}>
      {KEYBOARD_ROWS.map((row, r) => (
        <div className="kb-row" key={r}>
          {row.map((k) => {
            if (k === 'enter') {
              return (
                <button type="button" key={k} className={`key key-wide key-enter ${ready ? 'is-ready' : ''}`} onClick={() => onKey('enter')} aria-label={ready ? 'Enter, submit guess' : 'Enter'}>
                  <span>Enter</span>{Icon.enter}
                </button>
              );
            }
            if (k === 'back') return <button type="button" key={k} className="key key-wide" onClick={() => onKey('back')} aria-label="Delete letter">{Icon.backspace}</button>;
            const s = states[k];
            return (
              <button type="button" key={k} className={`key ${s ? `is-${s}` : ''}`} onClick={() => onKey(k)} aria-label={s ? `${k.toUpperCase()}, ${LABELS[s]}` : k.toUpperCase()}>
                <span className="key-ch">{k.toUpperCase()}</span>
                <span className="key-sym" aria-hidden="true">{s ? SYMBOLS[s] : ''}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Builds the personalised result image once, and shares, saves or previews it. */
function useShareCard({ puzzle, record, stats }) {
  const [card, setCard] = useState({ blob: null, url: '' });
  const daily = isDaily(record);
  const unlimited = Boolean(puzzle.unlimited);
  const streakCounts = daily || unlimited;
  useEffect(() => {
    let alive = true;
    let url = '';
    drawShareCard({
      gameName: GAME_NAME, url: SITE_HOST, puzzle, record, maxGuesses: MAX_GUESSES, maxClues: MAX_CLUES,
      streak: stats.currentStreak, maxStreak: stats.maxStreak, streakCounts,
    })
      .then((blob) => { if (!alive) return; url = URL.createObjectURL(blob); setCard({ blob, url }); })
      .catch(() => { /* the text share still works */ });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [puzzle, record, stats.currentStreak, stats.maxStreak, streakCounts]);
  return card;
}

function EndPanel({ puzzle, record, stats, isToday, notify, onRollover, installPrompt, onNext }) {
  const won = record.status === 'won';
  const daily = isDaily(record);
  const unlimited = Boolean(puzzle.unlimited);
  const [fallbackText, setFallbackText] = useState('');
  const shareText = buildShareText({ gameName: GAME_NAME, puzzle, record, maxGuesses: MAX_GUESSES, url: SITE_HOST });
  const card = useShareCard({ puzzle, record, stats });
  const filename = `${GAME_NAME.toLowerCase()}-${unlimited ? `unlimited-${puzzle.number}` : puzzle.number}.png`;

  const onShareText = async () => {
    track('share_click');
    const ok = await copyText(shareText);
    if (ok) { notify('Result copied. Paste it anywhere.'); setFallbackText(''); }
    else setFallbackText(shareText);
  };

  const onShareImage = async () => {
    if (!card.blob) return;
    track('share_image');
    const how = await shareImage(card.blob, { filename, title: `${GAME_NAME} result`, text: shareText });
    if (how === 'copied') notify('Image copied. Paste it anywhere.');
    else if (how === 'downloaded') notify('Image saved.');
  };

  const onSaveImage = () => {
    if (!card.blob) return;
    track('share_image');
    downloadBlob(card.blob, filename);
    notify('Image saved.');
  };

  return (
    <div className={`end ${won ? 'is-won' : 'is-lost'}`}>
      <p className="end-title">
        {won
          ? `Solved in ${record.guesses.length} ${record.guesses.length === 1 ? 'guess' : 'guesses'} with ${clueLabel(record.clues)}`
          : 'Out of guesses this time'}
      </p>
      <div className="answer" aria-label={`The word was ${puzzle.word.toUpperCase()}`}>
        {[...puzzle.word].map((ch, i) => <span key={i} style={{ animationDelay: `${i * 60}ms` }}>{ch.toUpperCase()}</span>)}
      </div>
      <p className="score-line tabular">
        {won ? <>Score <strong>{scoreOf(record)}</strong> · {record.guesses.length} {record.guesses.length === 1 ? 'guess' : 'guesses'} + {clueLabel(record.clues).replace('no clues', '0 clues')}</> : <>Score X · the word was {puzzle.word.toUpperCase()}</>}
      </p>

      {onNext && (
        <button type="button" className="btn-primary btn-next" onClick={onNext}>Play another word {Icon.next}</button>
      )}

      <section className="share" aria-labelledby="share-title">
        <h3 id="share-title" className="eyebrow">Share your result</h3>
        <div className="card-preview">
          {card.url
            ? <img src={card.url} alt={`Your ${GAME_NAME} result card: ${puzzle.theme}, ${won ? `solved in ${record.guesses.length} of ${MAX_GUESSES}, score ${scoreOf(record)}` : 'not solved'}`} />
            : <span className="card-loading" aria-hidden="true" />}
        </div>
        <div className="share-actions">
          <button type="button" className="btn-primary" onClick={onShareImage} disabled={!card.blob}>{Icon.share} Share image</button>
          <button type="button" className="btn-ghost" onClick={onSaveImage} disabled={!card.blob}>{Icon.download} Save image</button>
          <button type="button" className="btn-ghost" onClick={onShareText}>{Icon.copy} Copy text</button>
        </div>
        <details className="share-text">
          <summary>Text version</summary>
          <pre className="share-preview" aria-label="Share preview">{shareText}</pre>
        </details>
        {fallbackText && (
          <label className="share-fallback">
            <span className="small">Copying isn't available here. Select the text and copy it:</span>
            <textarea id="share-fallback" readOnly value={fallbackText} rows={4} onFocus={(e) => e.target.select()} autoFocus />
          </label>
        )}
      </section>

      <figure className="fact">
        <figcaption className="eyebrow">Did you know?</figcaption>
        <p>{puzzle.fact}</p>
      </figure>

      <section className="end-clues" aria-labelledby="end-clues-title">
        <h3 id="end-clues-title" className="eyebrow">{unlimited ? 'Clues' : "Today's clues"}</h3>
        <ol className="clue-list">
          {puzzle.clues.map((clue, i) => {
            const unused = i >= record.clues;
            return (
              <li key={i} className={`clue ${unused ? 'is-unused' : ''}`}>
                <span className="clue-n" aria-hidden="true">{i + 1}</span>
                <span className="clue-text">{clue}{unused && <span className="sr-only"> (not used)</span>}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {unlimited ? (
        <p className="muted small">Unlimited games have their own stats and never affect your daily streak.</p>
      ) : !daily && (
        <p className="muted small">Archive puzzles don't count toward your stats or streak.</p>
      )}

      {!unlimited && (
        <div className="next">
          <span className="eyebrow">Next puzzle in</span>
          <Countdown onRollover={onRollover} />
          {!isToday && <a className="btn-ghost" href="#daily">Play today's puzzle</a>}
        </div>
      )}
      {!unlimited && UNLIMITED.enabled && <a className="btn-ghost try-unlimited" href="#unlimited"><span aria-hidden="true">♾️</span> Can't wait? Play Unlimited</a>}

      <section className="end-stats" aria-labelledby="end-stats-title">
        <h3 id="end-stats-title" className="eyebrow">{unlimited ? 'Your unlimited statistics' : 'Your daily statistics'}</h3>
        <StatsBlock stats={stats} highlight={won && (daily || unlimited) ? record.guesses.length : null} />
      </section>

      {installPrompt && (
        <button type="button" className="btn-ghost install" onClick={installPrompt}>Install {GAME_NAME} on this device</button>
      )}

      {/* Last, below everything you can tap, so it's never mistaken for a game button. */}
      <AdSlot slot="endScreen" />
    </div>
  );
}
