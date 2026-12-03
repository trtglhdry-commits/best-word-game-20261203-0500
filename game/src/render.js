// Wordbrew rendering: pure DOM updates from the game state in brew.js.
// Every screen (start / play / end) is drawn from state, so screenshots of
// a fixed state always look the same.

import { LEVEL_GOAL, potionState, trayWord } from './brew.js';

const $ = (id) => document.getElementById(id);

const SCREENS = ['screen-start', 'screen-play', 'screen-end'];

export function showScreen(name) {
  for (const id of SCREENS) $(id).classList.toggle('hidden', id !== name);
}

export function renderHud(game, best) {
  $('hud-score').textContent = String(game.score);
  $('hud-level').textContent = String(game.level);
  $('hud-best').textContent = String(Math.max(best, game.score));
}

export function renderPlay(game) {
  // Potion + goal + timer
  const potion = potionState(game);
  const fill = $('potion-fill');
  fill.style.height = `${Math.max(8, potion.fill * 100)}%`;
  const tint = game.rack.tint;
  fill.style.background = `linear-gradient(${tint[0]}, ${tint[1]})`;
  $('potion-label').textContent = potion.label;
  $('goal-done').textContent = String(game.goalDone);
  $('goal-need').textContent = String(LEVEL_GOAL);
  $('timer-bar').style.width = `${(game.timeLeft / 90) * 100}%`;
  $('timer-bar').style.background = game.timeLeft <= 15
    ? 'linear-gradient(90deg,#ff5e5e,#c41717)'
    : 'linear-gradient(90deg,#ffb347,#ff7a3d)';
  $('timer-text').textContent = `⏳ ${game.timeLeft}s`;

  // Combo + streak + chain hint
  const badge = $('combo-badge');
  badge.textContent = `COMBO ×${game.combo}`;
  badge.classList.toggle('hot', game.combo >= 3);
  $('streak-text').textContent = `Streak ${game.streak} · ${game.rack.theme} cauldron`;
  $('chain-hint').textContent = game.chainLetter
    ? `Chain it! Next word with “${game.chainLetter}” keeps the combo.`
    : 'Start a word — then chain the next one with a shared letter.';

  // Tray
  const tray = $('tray');
  tray.innerHTML = '';
  if (game.tray.length === 0) {
    const ph = document.createElement('span');
    ph.className = 'placeholder';
    ph.textContent = 'Your word appears here — click tiles or type letters';
    tray.appendChild(ph);
  } else {
    for (const tile of game.tray) {
      const slot = document.createElement('span');
      slot.className = 'slot' + (tile.wild ? ' wild' : '');
      slot.textContent = tile.letter;
      tray.appendChild(slot);
    }
  }

  // Rack tiles
  const rack = $('rack');
  rack.innerHTML = '';
  game.rackLetters.forEach((letter, i) => {
    const btn = document.createElement('button');
    btn.className = 'tile';
    btn.textContent = letter;
    btn.dataset.index = String(i);
    if (game.usedTiles.has(i)) btn.classList.add('used');
    btn.setAttribute('aria-label', `Letter ${letter}`);
    rack.appendChild(btn);
  });
  // Wild star tile
  const wild = document.createElement('button');
  wild.className = 'tile wild';
  wild.dataset.index = 'wild';
  wild.innerHTML = '★<small>WILD</small>';
  wild.title = game.wildAvailable ? 'Wild star: stands in for any one letter' : 'Wild star already spent';
  if (!game.wildAvailable) wild.classList.add('used');
  rack.appendChild(wild);

  // Found words
  const list = $('found-list');
  list.innerHTML = '';
  for (const f of game.found.slice().reverse()) {
    const li = document.createElement('li');
    const word = document.createElement('b');
    word.textContent = f.word;
    const pts = document.createElement('span');
    pts.textContent = `+${f.points}${f.combo > 1 ? ` ×${f.combo}` : ''}`;
    li.appendChild(word); li.appendChild(pts);
    list.appendChild(li);
  }
  $('found-empty').style.display = game.found.length === 0 ? '' : 'none';
  $('hint-count').textContent = `(${game.hintsLeft})`;

  // Feedback
  const fb = $('feedback');
  fb.textContent = game.message || 'Pick letters to spell a word…';
  fb.className = 'feedback' + (game.messageKind ? ` ${game.messageKind}` : '');
}

/** Floating “+points” pop over the tray. */
export function floatPoints(points) {
  const layer = $('float-layer');
  const pop = document.createElement('span');
  pop.className = 'float-pop';
  pop.textContent = `+${points}`;
  layer.appendChild(pop);
  setTimeout(() => pop.remove(), 1500);
}

export function renderEnd(game) {
  $('end-score').textContent = String(game.score);
  $('end-level').textContent = String(game.level);
  $('end-words').textContent = String(game.found.length);
  const best = game.found.reduce((b, f) => (f.word.length > (b?.length || 0) ? f.word : b), '');
  $('end-bestword').textContent = best || '—';
  $('end-combo').textContent = `×${game.bestCombo}`;
  $('end-title').textContent = game.found.length >= 5 ? 'THE POTION IS COMPLETE!' : 'THE SAND RAN OUT…';
  $('end-sub').textContent = game.found.length >= 5
    ? 'You brewed a master potion — the cauldron sings your name.'
    : 'The cauldron cools… but every great alchemist brews again.';
  $('end-list').textContent = game.found.length === 0
    ? 'No words brewed this time.'
    : game.found.map((f) => f.word).join('  ·  ');
  return trayWord;
}
