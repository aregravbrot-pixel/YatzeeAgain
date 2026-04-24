import { DiceSet } from './dice.js';
import { score, ALL_CATEGORIES, UPPER_CATEGORIES, upperBonus } from './scoring.js';

export const PLAYER = 'player';
export const COMPUTER = 'computer';

function otherPlayer(p) {
  return p === PLAYER ? COMPUTER : PLAYER;
}

function emptyScores() {
  const s = {};
  for (const cat of ALL_CATEGORIES) s[cat] = null;
  return s;
}

export class GameState {
  #dice;
  #scores;
  #savedThrows;
  #currentTurn;
  #rollsRemaining;

  constructor() {
    this.#dice = new DiceSet();
    this.#scores = { [PLAYER]: emptyScores(), [COMPUTER]: emptyScores() };
    this.#savedThrows = { [PLAYER]: 0, [COMPUTER]: 0 };
    this.#currentTurn = PLAYER;
    this.#rollsRemaining = 3;
  }

  get currentTurn() { return this.#currentTurn; }
  get rollsRemaining() { return this.#rollsRemaining; }

  savedThrows(player) { return this.#savedThrows[player]; }
  getScore(player, category) { return this.#scores[player][category]; }
  diceValues() { return this.#dice.values(); }
  isDieKept(index) { return this.#dice.isKept(index); }

  keepDie(index) { this.#dice.keep(index); }
  unkeepDie(index) { this.#dice.unkeep(index); }

  canRoll() {
    return this.#rollsRemaining > 0;
  }

  roll() {
    if (this.#rollsRemaining <= 0) throw new Error('No rolls remaining');
    this.#dice.roll();
    this.#rollsRemaining--;
    return this.#dice.values();
  }

  useSavedThrow() {
    if (this.#rollsRemaining > 0) throw new Error('Must exhaust regular rolls first');
    if (this.#savedThrows[this.#currentTurn] <= 0) throw new Error('No saved throws available');
    this.#savedThrows[this.#currentTurn]--;
    this.#rollsRemaining++;
  }

  scoreCategory(category) {
    if (this.#scores[this.#currentTurn][category] !== null) {
      throw new Error(`Category already scored: ${category}`);
    }
    const s = score(category, this.#dice.values());
    this.#scores[this.#currentTurn][category] = s;
    this.#savedThrows[this.#currentTurn] += this.#rollsRemaining;
    this.#currentTurn = otherPlayer(this.#currentTurn);
    this.#dice.reset();
    this.#rollsRemaining = 3;
  }

  isGameOver() {
    return [PLAYER, COMPUTER].every(p =>
      ALL_CATEGORIES.every(cat => this.#scores[p][cat] !== null)
    );
  }

  upperTotal(player) {
    return UPPER_CATEGORIES.reduce((sum, cat) => sum + (this.#scores[player][cat] ?? 0), 0);
  }

  totalScore(player) {
    const upper = this.upperTotal(player);
    const lower = ALL_CATEGORIES.reduce((sum, cat) => {
      if (UPPER_CATEGORIES.includes(cat)) return sum;
      return sum + (this.#scores[player][cat] ?? 0);
    }, 0);
    return upper + upperBonus(upper) + lower;
  }

  winner() {
    const ps = this.totalScore(PLAYER);
    const cs = this.totalScore(COMPUTER);
    if (ps > cs) return PLAYER;
    if (cs > ps) return COMPUTER;
    return null; // tie
  }
}
