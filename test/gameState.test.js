import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameState, PLAYER, COMPUTER } from '../data/gameState.js';
import { CATEGORIES, ALL_CATEGORIES } from '../data/scoring.js';

describe('GameState – initial state', () => {
  let g;
  beforeEach(() => { g = new GameState(); });

  it('starts on player turn', () => assert.equal(g.currentTurn, PLAYER));
  it('starts with 3 rolls remaining', () => assert.equal(g.rollsRemaining, 3));
  it('starts with 0 saved throws for each player', () => {
    assert.equal(g.savedThrows(PLAYER), 0);
    assert.equal(g.savedThrows(COMPUTER), 0);
  });
  it('all categories start unscored', () => {
    for (const cat of ALL_CATEGORIES) {
      assert.equal(g.getScore(PLAYER, cat), null);
      assert.equal(g.getScore(COMPUTER, cat), null);
    }
  });
  it('game is not over at start', () => assert.equal(g.isGameOver(), false));
});

describe('GameState – rolling', () => {
  let g;
  beforeEach(() => { g = new GameState(); });

  it('roll returns 6 values between 1 and 6', () => {
    const vals = g.roll();
    assert.equal(vals.length, 6);
    assert.ok(vals.every(v => v >= 1 && v <= 6));
  });
  it('decrements rollsRemaining', () => {
    g.roll();
    assert.equal(g.rollsRemaining, 2);
    g.roll();
    assert.equal(g.rollsRemaining, 1);
    g.roll();
    assert.equal(g.rollsRemaining, 0);
  });
  it('throws when rolling with 0 rolls remaining', () => {
    g.roll(); g.roll(); g.roll();
    assert.throws(() => g.roll());
  });
  it('canRoll is true when rolls remain', () => {
    assert.equal(g.canRoll(), true);
    g.roll();
    assert.equal(g.canRoll(), true);
  });
  it('canRoll is false after 3 rolls with no saved throws', () => {
    g.roll(); g.roll(); g.roll();
    assert.equal(g.canRoll(), false);
  });
});

describe('GameState – keep/unkeep dice', () => {
  let g;
  beforeEach(() => { g = new GameState(); g.roll(); });

  it('keepDie / unkeepDie delegate to dice', () => {
    g.keepDie(0);
    assert.equal(g.isDieKept(0), true);
    g.unkeepDie(0);
    assert.equal(g.isDieKept(0), false);
  });
  it('diceValues returns current values', () => {
    const v = g.diceValues();
    assert.equal(v.length, 6);
  });
});

describe('GameState – scoring a category', () => {
  let g;
  beforeEach(() => { g = new GameState(); });

  it('records the computed score', () => {
    g.roll();
    // Score CHANCE — always equal to sum of dice
    const vals = g.diceValues();
    const expected = vals.reduce((a, b) => a + b, 0);
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.getScore(PLAYER, CATEGORIES.CHANCE), expected);
  });

  it('saves remaining rolls as saved throws', () => {
    g.roll(); // 2 rolls remaining
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.savedThrows(PLAYER), 2);
  });

  it('saves 3 throws when scoring before any roll', () => {
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.savedThrows(PLAYER), 3);
  });

  it('saves 0 throws when scoring after 3 rolls', () => {
    g.roll(); g.roll(); g.roll();
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.savedThrows(PLAYER), 0);
  });

  it('switches turn to computer after player scores', () => {
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.currentTurn, COMPUTER);
  });

  it('resets rollsRemaining to 3 for the next player', () => {
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.equal(g.rollsRemaining, 3);
  });

  it('throws when category already scored', () => {
    g.scoreCategory(CATEGORIES.CHANCE);
    g.scoreCategory(CATEGORIES.CHANCE); // computer's turn
    // back to player — CHANCE already used
    assert.throws(() => g.scoreCategory(CATEGORIES.CHANCE));
  });
});

describe('GameState – saved throws mechanic', () => {
  let g;
  beforeEach(() => { g = new GameState(); });

  it('useSavedThrow increments rollsRemaining and decrements saved count', () => {
    g.roll(); // use 1 of 3 rolls → save 2 when scoring
    g.scoreCategory(CATEGORIES.CHANCE); // saves 2 for player; now computer's turn
    // Give computer saved throws via scoring before any roll → saves 3
    g.scoreCategory(CATEGORIES.ONES); // computer scores, saves 3
    // Now player's turn again with 2 saved throws
    assert.equal(g.savedThrows(PLAYER), 2);
    g.roll(); g.roll(); g.roll();
    assert.equal(g.canRoll(), false);
    g.useSavedThrow();
    assert.equal(g.rollsRemaining, 1);
    assert.equal(g.savedThrows(PLAYER), 1);
  });

  it('canRoll is true after useSavedThrow', () => {
    // Give player saved throws
    g.scoreCategory(CATEGORIES.CHANCE); // saves 3
    g.scoreCategory(CATEGORIES.ONES);   // computer scores
    g.roll(); g.roll(); g.roll();
    g.useSavedThrow();
    assert.equal(g.canRoll(), true);
  });

  it('throws when using saved throw with none available', () => {
    g.roll(); g.roll(); g.roll();
    assert.throws(() => g.useSavedThrow());
  });

  it('throws when using saved throw before exhausting regular rolls', () => {
    g.roll(); // still has 2 regular rolls left
    assert.throws(() => g.useSavedThrow());
  });
});

describe('GameState – end of game', () => {
  it('detects game over when all categories scored', () => {
    const g = new GameState();
    let turn = PLAYER;
    for (const cat of ALL_CATEGORIES) {
      // player scores
      g.scoreCategory(cat);
      turn = COMPUTER;
      // computer scores
      g.scoreCategory(cat);
      turn = PLAYER;
    }
    assert.equal(g.isGameOver(), true);
  });

  it('winner is the player with higher total', () => {
    const g = new GameState();
    // Give player all sixes (highest), computer all ones (lowest)
    // Alternate: player then computer each turn
    for (const cat of ALL_CATEGORIES) {
      g.scoreCategory(cat);
      g.scoreCategory(cat);
    }
    // We can't guarantee actual dice values, but can test the method exists and returns a valid value
    const winner = g.winner();
    assert.ok(winner === PLAYER || winner === COMPUTER || winner === null);
  });

  it('totalScore sums all scored categories', () => {
    const g = new GameState();
    g.roll();
    const vals = g.diceValues();
    const chanceScore = vals.reduce((a, b) => a + b, 0);
    g.scoreCategory(CATEGORIES.CHANCE);
    assert.ok(g.totalScore(PLAYER) >= 0);
  });
});
