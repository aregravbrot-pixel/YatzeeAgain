import { score, CATEGORIES, ALL_CATEGORIES, UPPER_CATEGORIES } from './scoring.js';

const FACE_FOR_UPPER = {
  [CATEGORIES.ONES]: 1, [CATEGORIES.TWOS]: 2, [CATEGORIES.THREES]: 3,
  [CATEGORIES.FOURS]: 4, [CATEGORIES.FIVES]: 5, [CATEGORIES.SIXES]: 6,
};

// Score threshold above which we stop rolling early
const STOP_THRESHOLD = 20;

function freq(values) {
  const f = {};
  for (const v of values) f[v] = (f[v] || 0) + 1;
  return f;
}

// Returns array of 6 booleans indicating which dice to keep
export function decideDiceToKeep(values, openCategories) {
  const best = chooseTarget(values, openCategories);
  return computeKeepMask(values, best);
}

// Returns true when the AI should stop rolling and score now
export function shouldStopRolling(values, openCategories, rollsRemaining) {
  if (rollsRemaining === 0) return true;
  const bestScore = Math.max(...openCategories.map(cat => score(cat, values)));
  return bestScore >= STOP_THRESHOLD;
}

// Returns the category name the AI will score
export function chooseCategory(values, openCategories) {
  let best = openCategories[0];
  let bestScore = -1;
  for (const cat of openCategories) {
    const s = score(cat, values);
    if (s > bestScore) {
      bestScore = s;
      best = cat;
    }
  }
  return best;
}

// Pick the best target category given current dice (may score 0 — used for keep strategy)
function chooseTarget(values, openCategories) {
  // Prefer categories that currently score > 0, otherwise highest potential
  let best = openCategories[0];
  let bestScore = -1;
  for (const cat of openCategories) {
    const s = potentialScore(cat, values);
    if (s > bestScore) {
      bestScore = s;
      best = cat;
    }
  }
  return best;
}

// Estimate value of a category for the current dice (including partial progress)
function potentialScore(category, values) {
  const actual = score(category, values);
  if (actual > 0) return actual;

  // Partial credit for how close we are to each category
  const f = freq(values);
  const counts = Object.entries(f).map(([v, c]) => ({ v: Number(v), c }));
  counts.sort((a, b) => b.v - a.v);

  switch (category) {
    case CATEGORIES.MAXI_YATZY: {
      const max = Math.max(...counts.map(x => x.c));
      return max * counts.find(x => x.c === max).v * 0.5;
    }
    case CATEGORIES.FIVE_OF_A_KIND:
    case CATEGORIES.FOUR_OF_A_KIND:
    case CATEGORIES.THREE_OF_A_KIND:
    case CATEGORIES.ONE_PAIR: {
      const best = counts[0];
      return best.c * best.v * 0.4;
    }
    case CATEGORIES.FULL_STRAIGHT:
      return Object.keys(f).length * 2;
    case CATEGORIES.LARGE_STRAIGHT:
      return [2,3,4,5,6].filter(v => f[v]).length * 2;
    case CATEGORIES.SMALL_STRAIGHT:
      return [1,2,3,4,5].filter(v => f[v]).length * 2;
    default:
      if (UPPER_CATEGORIES.includes(category)) {
        const face = FACE_FOR_UPPER[category];
        return (f[face] || 0) * face * 0.5;
      }
      return 0;
  }
}

function computeKeepMask(values, targetCategory) {
  const f = freq(values);
  const kept = new Array(6).fill(false);

  if (UPPER_CATEGORIES.includes(targetCategory)) {
    const face = FACE_FOR_UPPER[targetCategory];
    for (let i = 0; i < 6; i++) if (values[i] === face) kept[i] = true;
    return kept;
  }

  const counts = Object.entries(f).map(([v, c]) => ({ v: Number(v), c })).sort((a, b) => b.v - a.v);

  switch (targetCategory) {
    case CATEGORIES.MAXI_YATZY: {
      const best = counts[0];
      for (let i = 0; i < 6; i++) if (values[i] === best.v) kept[i] = true;
      return kept;
    }
    case CATEGORIES.FIVE_OF_A_KIND: {
      const best = counts[0];
      let n = 0;
      for (let i = 0; i < 6; i++) if (values[i] === best.v && n < 5) { kept[i] = true; n++; }
      return kept;
    }
    case CATEGORIES.FOUR_OF_A_KIND: {
      const best = counts[0];
      let n = 0;
      for (let i = 0; i < 6; i++) if (values[i] === best.v && n < 4) { kept[i] = true; n++; }
      return kept;
    }
    case CATEGORIES.THREE_OF_A_KIND:
    case CATEGORIES.FULL_HOUSE: {
      const best = counts[0];
      let n = 0;
      for (let i = 0; i < 6; i++) if (values[i] === best.v && n < 3) { kept[i] = true; n++; }
      if (targetCategory === CATEGORIES.FULL_HOUSE && counts.length > 1) {
        const second = counts[1];
        let m = 0;
        for (let i = 0; i < 6; i++) if (values[i] === second.v && m < 2) { kept[i] = true; m++; }
      }
      return kept;
    }
    case CATEGORIES.TWO_PAIRS: {
      const pairs = counts.filter(x => x.c >= 2).slice(0, 2);
      for (const { v } of pairs) {
        let n = 0;
        for (let i = 0; i < 6; i++) if (values[i] === v && n < 2) { kept[i] = true; n++; }
      }
      return kept;
    }
    case CATEGORIES.ONE_PAIR: {
      const best = counts[0];
      let n = 0;
      for (let i = 0; i < 6; i++) if (values[i] === best.v && n < 2) { kept[i] = true; n++; }
      return kept;
    }
    case CATEGORIES.FULL_STRAIGHT:
      for (let i = 0; i < 6; i++) kept[i] = !!f[values[i]];
      return kept;
    case CATEGORIES.LARGE_STRAIGHT: {
      const needed = new Set([2,3,4,5,6]);
      const seen = new Set();
      for (let i = 0; i < 6; i++) {
        if (needed.has(values[i]) && !seen.has(values[i])) {
          kept[i] = true;
          seen.add(values[i]);
        }
      }
      return kept;
    }
    case CATEGORIES.SMALL_STRAIGHT: {
      const needed = new Set([1,2,3,4,5]);
      const seen = new Set();
      for (let i = 0; i < 6; i++) {
        if (needed.has(values[i]) && !seen.has(values[i])) {
          kept[i] = true;
          seen.add(values[i]);
        }
      }
      return kept;
    }
    case CATEGORIES.CHANCE: {
      // Keep dice >= 4
      for (let i = 0; i < 6; i++) if (values[i] >= 4) kept[i] = true;
      return kept;
    }
    default:
      return kept;
  }
}
