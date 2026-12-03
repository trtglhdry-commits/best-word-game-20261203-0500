[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/trtglhdry-commits/best-word-game-20261203-0500/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/trtglhdry-commits/best-word-game-20261203-0500/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordbrew — Anagram Alchemy

A complete, original word game for make.fun's **Build a Word Game People Want to Play** bounty. Brew real words from a bubbling cauldron of letters — chain words that share a letter to grow a combo, and level up before the sand timer runs out.

## How to play

1. **Pick letters** — click tiles (or type A–Z) to spell a word of 3+ letters.
2. **BREW it** — a real word bubbles into the potion and scores points. Longer words brew stronger potions (5+ letters score double).
3. **Chain words** — start your next word with a letter from the last one to grow a **COMBO ×2, ×3…**
4. **Level up** — brew **5 words** before the 90-second sand timer runs out to earn a fresh cauldron of letters.
5. **Wild star ★** — once per level it stands in for ANY missing letter.

**Controls:** mouse (click tiles & buttons) · keyboard (type letters, **Enter** brews, **Backspace** clears one tile, **Space** shuffles).

**The twist:** every word you brew changes the potion — its colour, its bubbles and its power. A word that shares a letter with the last brew keeps the chain alive; break the chain and the potion cools.

## Play it

Serve `game/` with any static server and open `index.html` — no install, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

## Structure

- `game/index.html` — the page: start / play / end screens
- `game/styles.css` — warm apothecary look, chunky readable tiles
- `game/src/words.js` — 12 anagram racks and a 235-word dictionary
- `game/src/brew.js` — game logic: levels, scoring, combos, timer, hints
- `game/src/render.js` — DOM rendering from game state
- `game/src/random.js` — seeded PRNG (mulberry32) for replayable racks
- `game/src/sound.js` — synthesized WebAudio blips, no audio files
- `game/src/main.js` — wiring, keyboard input, screenshot modes (`?shot=start|play|end`)
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 real renders: cover (round in progress), how-to, second round, round end

## License

MIT — see [LICENSE](LICENSE).
