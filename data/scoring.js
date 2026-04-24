export const CATEGORIES = Object.freeze({
  ONES: 'ones',
  TWOS: 'twos',
  THREES: 'threes',
  FOURS: 'fours',
  FIVES: 'fives',
  SIXES: 'sixes',
  ONE_PAIR: 'one_pair',
  TWO_PAIRS: 'two_pairs',
  THREE_OF_A_KIND: 'three_of_a_kind',
  FOUR_OF_A_KIND: 'four_of_a_kind',
  FIVE_OF_A_KIND: 'five_of_a_kind',
  SMALL_STRAIGHT: 'small_straight',
  LARGE_STRAIGHT: 'large_straight',
  FULL_STRAIGHT: 'full_straight',
  FULL_HOUSE: 'full_house',
  CHANCE: 'chance',
  MAXI_YATZY: 'maxi_yatzy',
});

export const UPPER_CATEGORIES = [
  CATEGORIES.ONES, CATEGORIES.TWOS, CATEGORIES.THREES,
  CATEGORIES.FOURS, CATEGORIES.FIVES, CATEGORIES.SIXES,
];

export const LOWER_CATEGORIES = [
  CATEGORIES.ONE_PAIR, CATEGORIES.TWO_PAIRS,
  CATEGORIES.THREE_OF_A_KIND, CATEGORIES.FOUR_OF_A_KIND, CATEGORIES.FIVE_OF_A_KIND,
  CATEGORIES.SMALL_STRAIGHT, CATEGORIES.LARGE_STRAIGHT, CATEGORIES.FULL_STRAIGHT,
  CATEGORIES.FULL_HOUSE, CATEGORIES.CHANCE, CATEGORIES.MAXI_YATZY,
];

export const ALL_CATEGORIES = [...UPPER_CATEGORIES, ...LOWER_CATEGORIES];

// Returns frequency map: face value → count
function freq(dice) {
  const f = {};
  for (const v of dice) f[v] = (f[v] || 0) + 1;
  return f;
}

export function score(category, dice) {
  const f = freq(dice);
  const sum = (...vals) => vals.reduce((a, b) => a + b, 0);
  const total = sum(...dice);

  switch (category) {
    case CATEGORIES.ONES:   return sum(...dice.filter(v => v === 1));
    case CATEGORIES.TWOS:   return sum(...dice.filter(v => v === 2));
    case CATEGORIES.THREES: return sum(...dice.filter(v => v === 3));
    case CATEGORIES.FOURS:  return sum(...dice.filter(v => v === 4));
    case CATEGORIES.FIVES:  return sum(...dice.filter(v => v === 5));
    case CATEGORIES.SIXES:  return sum(...dice.filter(v => v === 6));

    case CATEGORIES.ONE_PAIR: {
      const pairs = Object.entries(f)
        .filter(([, c]) => c >= 2)
        .map(([v]) => Number(v))
        .sort((a, b) => b - a);
      return pairs.length ? pairs[0] * 2 : 0;
    }

    case CATEGORIES.TWO_PAIRS: {
      const pairs = Object.entries(f)
        .filter(([, c]) => c >= 2)
        .map(([v]) => Number(v))
        .sort((a, b) => b - a);
      return pairs.length >= 2 ? (pairs[0] + pairs[1]) * 2 : 0;
    }

    case CATEGORIES.THREE_OF_A_KIND: {
      const trips = Object.entries(f)
        .filter(([, c]) => c >= 3)
        .map(([v]) => Number(v))
        .sort((a, b) => b - a);
      return trips.length ? trips[0] * 3 : 0;
    }

    case CATEGORIES.FOUR_OF_A_KIND: {
      const quads = Object.entries(f)
        .filter(([, c]) => c >= 4)
        .map(([v]) => Number(v))
        .sort((a, b) => b - a);
      return quads.length ? quads[0] * 4 : 0;
    }

    case CATEGORIES.FIVE_OF_A_KIND: {
      const fives = Object.entries(f)
        .filter(([, c]) => c >= 5)
        .map(([v]) => Number(v))
        .sort((a, b) => b - a);
      return fives.length ? fives[0] * 5 : 0;
    }

    case CATEGORIES.SMALL_STRAIGHT:
      return [1,2,3,4,5].every(v => f[v]) ? 15 : 0;

    case CATEGORIES.LARGE_STRAIGHT:
      return [2,3,4,5,6].every(v => f[v]) ? 20 : 0;

    case CATEGORIES.FULL_STRAIGHT:
      return [1,2,3,4,5,6].every(v => f[v]) ? 21 : 0;

    case CATEGORIES.FULL_HOUSE: {
      // All 6 dice must be covered in groups of ≥2, with at least one group of ≥3
      const counts = Object.values(f);
      const validGroups = counts.filter(c => c >= 2);
      const coveredByGroups = validGroups.reduce((a, b) => a + b, 0);
      const hasTriple = validGroups.some(c => c >= 3);
      return coveredByGroups === 6 && hasTriple ? total : 0;
    }

    case CATEGORIES.CHANCE:
      return total;

    case CATEGORIES.MAXI_YATZY:
      return Object.values(f).length === 1 ? 100 : 0;

    default:
      throw new Error(`Unknown category: ${category}`);
  }
}

export function upperBonus(upperTotal) {
  return upperTotal >= 63 ? 50 : 0;
}
