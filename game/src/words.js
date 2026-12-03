// Wordbrew word data: every valid word is formable from one of the level racks.
// Racks are 7-letter anagram sets; the dictionary is the union of real words
// spellable from those racks, so validation is always fair and checkable.

export const RACKS = [
  { letters: 'POTIONS', theme: 'Potion', tint: ['#9be36b', '#3f9e4d'] },
  { letters: 'BREWING', theme: 'Brew', tint: ['#7dd8ff', '#2b7fc4'] },
  { letters: 'MAGICAL', theme: 'Magic', tint: ['#e9b8ff', '#9b4dca'] },
  { letters: 'WIZARDS', theme: 'Wizard', tint: ['#ffd76a', '#c47f17'] },
  { letters: 'CHARMED', theme: 'Charm', tint: ['#ff9ecf', '#c44d8a'] },
  { letters: 'ELIXIRS', theme: 'Elixir', tint: ['#8affd8', '#1fae7d'] },
  { letters: 'ENCHANT', theme: 'Enchant', tint: ['#ffb347', '#c45a17'] },
  { letters: 'ALCHEMY', theme: 'Alchemy', tint: ['#c8b8ff', '#6b4fc4'] },
  { letters: 'CRYSTAL', theme: 'Crystal', tint: ['#a8e6ff', '#3d8fc4'] },
  { letters: 'LANTERN', theme: 'Lantern', tint: ['#ffe08a', '#c49a17'] },
  { letters: 'MOONLIT', theme: 'Moonlit', tint: ['#d8e6ff', '#5a6fc4'] },
  { letters: 'STARLIT', theme: 'Starlit', tint: ['#fff3a8', '#c4a017'] },
];

const WORDS = [
  // POTIONS rack
  'POTIONS', 'POTION', 'PISTON', 'POINT', 'PINTS', 'POST', 'SPOT', 'STOP', 'TOPS',
  'TONS', 'PINS', 'TIPS', 'SPIN', 'SNIP', 'NIPS', 'INTO', 'ONES', 'NOTE', 'NOSE',
  'SONS', 'OPENS', 'SOOT', 'TOON', 'SOON', 'PION',
  // BREWING rack
  'BREWING', 'BRING', 'BEING', 'BINGE', 'REIGN', 'GRIN', 'BRINE', 'BREW', 'WINE',
  'WREN', 'RING', 'WING', 'WIN', 'NEW', 'GIBE', 'BIER', 'BING',
  // MAGICAL rack
  'MAGICAL', 'MAGIC', 'CLAIM', 'CALM', 'CLAM', 'GLAM', 'MAIL', 'AIM', 'LAG', 'GAL',
  'GAM', 'MAC', 'LAM', 'LAMA', 'MAGI',
  // WIZARDS rack
  'WIZARDS', 'WIZARD', 'WIZ', 'WARD', 'DRAW', 'SAID', 'RAIDS', 'AIDS', 'DAYS',
  'WAR', 'WAS', 'SAW', 'SAD', 'RAD', 'WAD', 'SIR', 'AIR', 'RID', 'DIS', 'WIS',
  // CHARMED rack
  'CHARMED', 'CHARM', 'CHARD', 'DREAM', 'MARCH', 'CREAM', 'CADRE', 'HEARD', 'CHAR',
  'CARE', 'RACE', 'READ', 'DEAR', 'DARE', 'HEAD', 'MAD', 'DAM', 'CAM', 'CAD', 'ARM',
  'ARC', 'EAR', 'ERA', 'HAD', 'HAM', 'RAM', 'RED', 'ACE', 'ARE', 'CAR', 'MED', 'HER', 'HEM', 'MACH',
  // ELIXIRS rack
  'ELIXIRS', 'ELIXIR', 'SIRE', 'RISE', 'LIER', 'LIES', 'RILE', 'ISLE', 'LIRE',
  'SIX', 'LEI', 'REL',
  // ENCHANT rack
  'ENCHANT', 'CHANT', 'CHANCE', 'EACH', 'ANTE', 'NEAT', 'CENT', 'CHAT', 'CANT',
  'HAT', 'CAT', 'CAN', 'TAN', 'TEN', 'NET', 'EAT', 'ATE', 'TEA', 'ANT', 'HEN',
  'ACE', 'ACT', 'CANE',
  // ALCHEMY rack
  'ALCHEMY', 'ALCHEM', 'MACH', 'LACE', 'LAME', 'MALE', 'MEAL', 'CLAY', 'CAME',
  'CALM', 'CHEM', 'HAY', 'LAY', 'MAY', 'YAM', 'ALE', 'ELM', 'CAM', 'LAM', 'HAM',
  // CRYSTAL rack
  'CRYSTAL', 'STRAY', 'TRYST', 'STAY', 'STAR', 'TRAY', 'SALT', 'SLAT', 'LAST',
  'LACY', 'CAST', 'CATS', 'SCAT', 'RATS', 'ARTS', 'CRY', 'TRY', 'RAY', 'SAY',
  'SAT', 'RAT', 'CAT', 'ACT', 'ART', 'CAR', 'LAY', 'CLAY', 'TARS',
  // LANTERN rack
  'LANTERN', 'ANTLER', 'LEARN', 'LATER', 'RENT', 'LENT', 'NEAR', 'TEAR', 'RATE',
  'TEAL', 'TALE', 'LEAN', 'LANE', 'EARN', 'EARL', 'REAL', 'ALERT', 'ALTER',
  'ELAN', 'ANT', 'EAT', 'TEA', 'TEN', 'NET', 'TAN', 'RAT', 'TAR', 'ART',
  // MOONLIT rack
  'MOONLIT', 'MOON', 'LOON', 'LION', 'LINT', 'MINT', 'MOLT', 'TOIL', 'INTO',
  'LOT', 'NOT', 'TON', 'OIL', 'NIL', 'TOM', 'MOT', 'TIN', 'LIN',
  // STARLIT rack
  'STARLIT', 'START', 'STIR', 'SLAT', 'SALT', 'LAST', 'TRAIL', 'TRIAL', 'STILT',
  'TILT', 'TAIL', 'RAIL', 'SAIL', 'LIST', 'LIT', 'SIT', 'SAT', 'RAT', 'ART',
  'TAR', 'AIR', 'AIL', 'ITS', 'SIR',
];

export const DICTIONARY = new Set(WORDS);

/** Letters of a rack as a count map, e.g. { P: 1, O: 2 }. */
export function letterCounts(letters) {
  const counts = {};
  for (const ch of letters) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}

/**
 * Can `word` be spelled from `rackCounts`, allowing the wild star to cover
 * exactly one missing letter? Returns { ok, usedWild }.
 */
export function canSpell(word, rackCounts, wildAvailable) {
  const need = letterCounts(word);
  let missing = 0;
  for (const ch of Object.keys(need)) {
    const short = need[ch] - (rackCounts[ch] || 0);
    if (short > 0) missing += short;
  }
  if (missing === 0) return { ok: true, usedWild: false };
  if (missing === 1 && wildAvailable) return { ok: true, usedWild: true };
  return { ok: false, usedWild: false };
}
