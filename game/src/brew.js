// Wordbrew game logic: levels, scoring, combos, timer, hints. No DOM here —
// render.js draws whatever this state says, so the rules stay testable.

import { DICTIONARY, RACKS, canSpell, letterCounts } from './words.js';
import { mulberry32, shuffleSeeded } from './random.js';

export const LEVEL_TIME = 90;
export const LEVEL_GOAL = 5;
export const HINTS_PER_LEVEL = 3;
export const MIN_WORD = 3;

export function newGame(seed) {
  const rng = mulberry32(seed);
  const game = {
    seed, rng,
    score: 0, level: 1, timeLeft: LEVEL_TIME,
    found: [], // { word, points, combo }
    combo: 1, bestCombo: 1, streak: 0,
    lastWord: '', chainLetter: '',
    hintsLeft: HINTS_PER_LEVEL,
    wildAvailable: true,
    status: 'playing', // playing | levelup | over
    message: '', messageKind: '',
    rack: null, rackLetters: [], rackCounts: {},
    tray: [], // [{ letter, tileIndex, wild }]
    usedTiles: new Set(),
  };
  startLevel(game);
  return game;
}

export function startLevel(game) {
  const rack = RACKS[(game.level - 1) % RACKS.length];
  game.rack = rack;
  game.rackLetters = shuffleSeeded(rack.letters.split(''), game.rng);
  game.rackCounts = letterCounts(rack.letters);
  game.tray = [];
  game.usedTiles = new Set();
  game.timeLeft = LEVEL_TIME;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.wildAvailable = true;
  game.goalDone = 0;
}

export function trayWord(game) {
  return game.tray.map((t) => t.letter).join('');
}

export function pickTile(game, tileIndex) {
  if (game.status !== 'playing' || game.usedTiles.has(tileIndex)) return false;
  game.usedTiles.add(tileIndex);
  game.tray.push({ letter: game.rackLetters[tileIndex], tileIndex, wild: false });
  return true;
}

export function pickLetter(game, letter) {
  // Keyboard: take the first unused rack tile with this letter.
  for (let i = 0; i < game.rackLetters.length; i++) {
    if (!game.usedTiles.has(i) && game.rackLetters[i] === letter) return pickTile(game, i);
  }
  return false;
}

export function dropLastTile(game) {
  const last = game.tray.pop();
  if (last) game.usedTiles.delete(last.tileIndex);
  return last;
}

export function clearTray(game) {
  game.tray = [];
  game.usedTiles = new Set();
}

export function shuffleRack(game) {
  game.rackLetters = shuffleSeeded(game.rackLetters, game.rng);
  game.tray = [];
  game.usedTiles = new Set();
}

/** Score for a word: length squared × 10, ×combo, doubled at 5+ letters. */
export function wordPoints(word, combo) {
  let points = word.length * word.length * 10;
  if (word.length >= 5) points *= 2;
  return points * combo;
}

/**
 * Brew the word in the tray. Returns { ok, points, reason } and updates state:
 * validates dictionary + letters (wild star covers one missing letter),
 * grows the combo when the word shares a letter with the last brew.
 */
export function brewWord(game) {
  const word = trayWord(game);
  if (word.length < MIN_WORD) {
    return fail(game, `“${word || '…'}” is too short — brew words of ${MIN_WORD}+ letters.`);
  }
  if (game.found.some((f) => f.word === word)) {
    return fail(game, `“${word}” is already in the potion — brew a new word.`);
  }
  if (!DICTIONARY.has(word)) {
    return fail(game, `“${word}” is not a known word — try another brew.`);
  }
  const spell = canSpell(word, game.rackCounts, game.wildAvailable);
  if (!spell.ok) {
    return fail(game, `“${word}” needs letters this cauldron does not have.`);
  }
  const sharesLetter = game.lastWord !== '' && [...word].some((ch) => game.lastWord.includes(ch));
  game.combo = sharesLetter ? game.combo + 1 : 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  const points = wordPoints(word, game.combo);
  game.score += points;
  game.streak += 1;
  game.found.push({ word, points, combo: game.combo });
  game.goalDone += 1;
  if (spell.usedWild) game.wildAvailable = false;
  const sharedLetter = game.lastWord === '' ? '' : ([...word].find((ch) => game.lastWord.includes(ch)) || '');
  game.lastWord = word;
  game.chainLetter = sharedLetter;
  game.message = `✨ ${word} brewed! +${points} points${game.combo > 1 ? ` — COMBO ×${game.combo}!` : ''}${word.length >= 5 ? ' — rare ingredient!' : ''}`;
  game.messageKind = 'good';
  clearTray(game);
  if (game.goalDone >= LEVEL_GOAL) {
    game.status = 'levelup';
    game.level += 1;
    game.score += 250; // level bonus
    game.message = `🎉 LEVEL UP! +250 bonus — a fresh cauldron bubbles up…`;
    startLevel(game);
    game.status = 'playing';
  }
  return { ok: true, points, word, usedWild: spell.usedWild };
}

function fail(game, reason) {
  game.message = reason;
  game.messageKind = 'bad';
  game.combo = 1;
  game.streak = 0;
  return { ok: false, points: 0, reason };
}

/** A hint reveals one unbrewed word the rack can spell. Returns the word or ''. */
export function useHint(game) {
  if (game.hintsLeft <= 0 || game.status !== 'playing') return '';
  const brewed = new Set(game.found.map((f) => f.word));
  const candidates = [...DICTIONARY].filter((w) => {
    if (w.length < 4 || brewed.has(w)) return false;
    return canSpell(w, game.rackCounts, false).ok;
  });
  if (candidates.length === 0) return '';
  game.hintsLeft -= 1;
  const hint = candidates[Math.floor(game.rng() * candidates.length)];
  game.message = `💡 Hint: try a word starting with “${hint[0]}” (${hint.length} letters)…`;
  game.messageKind = 'good';
  return hint;
}

export function tickTimer(game) {
  if (game.status !== 'playing') return;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'over';
  }
}

export function bestWord(game) {
  if (game.found.length === 0) return '—';
  return game.found.reduce((best, f) => (f.word.length > best.length ? f.word : best), '').toUpperCase();
}

/** Potion fill 0..1 from words brewed this level, and its label. */
export function potionState(game) {
  const fill = Math.min(1, game.goalDone / LEVEL_GOAL);
  const label = game.goalDone === 0 ? 'EMPTY CAULDRON'
    : game.goalDone < 2 ? `${game.rack.theme.toUpperCase()} SIMMERING…`
    : game.goalDone < 4 ? `${game.rack.theme.toUpperCase()} BUBBLING!`
    : game.goalDone < LEVEL_GOAL ? 'ALMOST READY…'
    : 'MASTER POTION!';
  return { fill, label };
}
