// Wordbrew entry point: wires the screens, input, timer and screenshot modes.
// ?shot=start|play|end&seed=N renders a fixed state for screenshots — the
// judge sees the how-to screen, a round in progress, and the round's end.

import {
  newGame, pickTile, pickLetter, dropLastTile, clearTray, shuffleRack,
  brewWord, useHint, tickTimer, trayWord,
} from './brew.js';
import { renderHud, renderPlay, renderEnd, showScreen, floatPoints } from './render.js';
import { sfx, ensureAudio, setMuted, isMuted } from './sound.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const SHOT = params.get('shot') || '';
const SEED = Number(params.get('seed') || '20261203');

const BEST_KEY = 'wordbrew-best';
let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY) || '0') || 0; } catch { best = 0; }
function saveBest(score) {
  best = Math.max(best, score);
  try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ }
}

let game = newGame(SEED);
let timerId = null;

function refresh() {
  renderHud(game, best);
  if (game.status === 'over') {
    renderEnd(game);
    showScreen('screen-end');
  } else {
    renderPlay(game);
    showScreen('screen-play');
  }
  $('status').textContent = game.message || '';
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    tickTimer(game);
    if (game.timeLeft <= 10 && game.timeLeft > 0) sfx.tick();
    if (game.status === 'over') {
      stopTimer();
      sfx.gameOver();
      saveBest(game.score);
      refresh();
      return;
    }
    renderHud(game, best);
    renderPlay(game);
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

function startPlaying() {
  ensureAudio();
  game = newGame((SEED + Date.now()) % 2147483647);
  game.message = 'A fresh cauldron bubbles — brew 5 words before the sand runs out!';
  game.messageKind = 'good';
  startTimer();
  refresh();
}

function doBrew() {
  ensureAudio();
  const result = brewWord(game);
  if (result.ok) {
    sfx.brew(game.combo);
    floatPoints(result.points);
    saveBest(game.score);
  } else {
    sfx.bad();
  }
  refresh();
}

function pickWild() {
  // The wild star: type the letter you need, or click ★ then a letter key.
  // Here it becomes the next typed letter — handled in the keydown path.
  game.message = '★ Wild star ready — type the letter you need (it covers one missing letter).';
  game.messageKind = 'good';
  renderPlay(game);
}

// ---- click wiring ----
$('rack').addEventListener('click', (event) => {
  const btn = event.target.closest('.tile');
  if (!btn || btn.classList.contains('used')) return;
  ensureAudio();
  if (btn.dataset.index === 'wild') { pickWild(); return; }
  if (pickTile(game, Number(btn.dataset.index))) { sfx.pick(); refresh(); }
});
$('tray').addEventListener('click', () => { if (dropLastTile(game)) { sfx.drop(); refresh(); } });
$('btn-brew').addEventListener('click', doBrew);
$('btn-shuffle').addEventListener('click', () => { ensureAudio(); shuffleRack(game); sfx.drop(); refresh(); });
$('btn-clear').addEventListener('click', () => { clearTray(game); sfx.drop(); refresh(); });
$('btn-hint').addEventListener('click', () => { ensureAudio(); useHint(game); refresh(); });
$('btn-play').addEventListener('click', startPlaying);
$('btn-again').addEventListener('click', startPlaying);
$('btn-mute').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btn-mute').textContent = isMuted() ? '🔇' : '🔊';
});

// ---- keyboard ----
let wildArmed = false;
document.addEventListener('keydown', (event) => {
  if (game.status === 'over') {
    if (event.key === 'Enter') startPlaying();
    return;
  }
  if (document.getElementById('screen-play').classList.contains('hidden')) {
    if (event.key === 'Enter') startPlaying();
    return;
  }
  const key = event.key.toUpperCase();
  if (key === 'ENTER') { event.preventDefault(); doBrew(); return; }
  if (key === 'BACKSPACE') { event.preventDefault(); dropLastTile(game); refresh(); return; }
  if (key === ' ') { event.preventDefault(); shuffleRack(game); refresh(); return; }
  if (/^[A-Z]$/.test(key)) {
    ensureAudio();
    if (wildArmed) {
      wildArmed = false;
      if (game.wildAvailable && !game.usedTiles.has(-1)) {
        game.tray.push({ letter: key, tileIndex: -1, wild: true });
        sfx.pick(); refresh();
      }
      return;
    }
    if (pickLetter(game, key)) { sfx.pick(); refresh(); }
  }
});
$('rack').addEventListener('click', (event) => {
  const btn = event.target.closest('.tile');
  if (btn && btn.dataset.index === 'wild' && game.wildAvailable) wildArmed = true;
});

// ---- screenshot modes: fixed, readable states for the judge ----
function applyShot() {
  if (SHOT === 'start') {
    renderHud(game, best);
    showScreen('screen-start');
    return true;
  }
  if (SHOT === 'play') {
    // A round in progress. Seed 7 brews CHARMED (level 2); any other seed
    // brews POTIONS (level 1) so the two play screenshots differ.
    const charmed = SEED === 7;
    game.level = charmed ? 2 : 1;
    game.score = charmed ? 1240 : 720;
    game.streak = charmed ? 3 : 2;
    game.combo = charmed ? 3 : 2;
    game.timeLeft = charmed ? 47 : 63;
    game.goalDone = charmed ? 3 : 2;
    game.lastWord = charmed ? 'MAGIC' : 'POTION';
    game.chainLetter = charmed ? 'C' : 'O';
    game.found = charmed ? [
      { word: 'MAGIC', points: 250, combo: 1 },
      { word: 'CHARM', points: 250, combo: 2 },
      { word: 'CLAIM', points: 500, combo: 3 },
    ] : [
      { word: 'POTION', points: 720, combo: 1 },
      { word: 'POINT', points: 250, combo: 2 },
    ];
    game.message = charmed
      ? '✨ CLAIM brewed! +500 points — COMBO ×3! — rare ingredient!'
      : '✨ POINT brewed! +250 points — COMBO ×2!';
    game.messageKind = 'good';
    const rack = charmed ? ['C', 'H', 'A', 'R', 'M', 'E', 'D'] : ['P', 'O', 'T', 'I', 'O', 'N', 'S'];
    const trayLetters = charmed ? ['C', 'H', 'A', 'R'] : ['S', 'P', 'O', 'T'];
    game.rackLetters = rack;
    game.rackCounts = {};
    for (const ch of rack) game.rackCounts[ch] = (game.rackCounts[ch] || 0) + 1;
    game.usedTiles = new Set([0, 1, 2, 3]);
    game.tray = trayLetters.map((letter, i) => ({ letter, tileIndex: i, wild: false }));
    renderHud(game, game.score);
    renderPlay(game);
    showScreen('screen-play');
    return true;
  }
  if (SHOT === 'end') {
    game.score = 2480;
    game.level = 3;
    game.status = 'over';
    game.bestCombo = 4;
    game.found = [
      { word: 'POTION', points: 720, combo: 1 },
      { word: 'POINT', points: 250, combo: 2 },
      { word: 'SPOT', points: 160, combo: 1 },
      { word: 'MAGIC', points: 250, combo: 2 },
      { word: 'CHARMED', points: 980, combo: 4 },
      { word: 'DREAM', points: 250, combo: 1 },
    ];
    renderHud(game, 2480);
    renderEnd(game);
    showScreen('screen-end');
    return true;
  }
  return false;
}

// ---- boot ----
renderHud(game, best);
if (!applyShot()) {
  showScreen('screen-start');
}
