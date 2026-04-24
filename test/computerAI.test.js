import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { decideDiceToKeep, shouldStopRolling, chooseCategory } from '../data/computerAI.js';
import { CATEGORIES, ALL_CATEGORIES } from '../data/scoring.js';

// All categories open unless otherwise specified
const ALL_OPEN = ALL_CATEGORIES.slice();

describe('decideDiceToKeep', () => {
  it('keeps all dice for maxi yatzy', () => {
    const kept = decideDiceToKeep([5,5,5,5,5,5], ALL_OPEN);
    assert.ok(kept.every(Boolean));
  });

  it('keeps the five matching dice for five of a kind', () => {
    const kept = decideDiceToKeep([6,6,6,6,6,1], ALL_OPEN);
    assert.ok(kept[0] && kept[1] && kept[2] && kept[3] && kept[4]);
    assert.equal(kept[5], false); // the 1
  });

  it('keeps four matching dice', () => {
    const kept = decideDiceToKeep([4,4,4,4,1,2], ALL_OPEN);
    const keptIndices = kept.map((k, i) => k ? i : -1).filter(i => i >= 0);
    assert.equal(keptIndices.length, 4);
  });

  it('keeps dice forming a full straight', () => {
    const kept = decideDiceToKeep([1,2,3,4,5,6], ALL_OPEN);
    assert.ok(kept.every(Boolean));
  });

  it('keeps high-value dice for large straight', () => {
    const kept = decideDiceToKeep([2,3,4,5,6,1], ALL_OPEN);
    // Should keep 2,3,4,5,6 (indices 0-4) and not the 1 (index 5)
    const keptVals = [2,3,4,5,6,1].filter((_, i) => kept[i]);
    assert.ok(keptVals.includes(2));
    assert.ok(keptVals.includes(3));
    assert.ok(keptVals.includes(4));
    assert.ok(keptVals.includes(5));
    assert.ok(keptVals.includes(6));
  });

  it('keeps triplet for three of a kind target', () => {
    // Remove CHANCE so three-of-a-kind (9 pts) is the best scoring category
    const open = ALL_OPEN.filter(c => c !== CATEGORIES.CHANCE);
    const kept = decideDiceToKeep([3,3,3,1,2,4], open);
    const keptVals = [3,3,3,1,2,4].filter((_, i) => kept[i]);
    assert.equal(keptVals.filter(v => v === 3).length, 3);
  });

  it('never returns more than 6 kept dice', () => {
    const kept = decideDiceToKeep([1,2,3,4,5,6], ALL_OPEN);
    assert.equal(kept.length, 6);
  });
});

describe('shouldStopRolling', () => {
  it('stops for maxi yatzy', () => {
    assert.equal(shouldStopRolling([5,5,5,5,5,5], ALL_OPEN, 2), true);
  });

  it('stops for full straight', () => {
    assert.equal(shouldStopRolling([1,2,3,4,5,6], ALL_OPEN, 1), true);
  });

  it('stops for five of a kind with high face', () => {
    assert.equal(shouldStopRolling([6,6,6,6,6,1], ALL_OPEN, 2), true);
  });

  it('does not stop on weak dice with rolls remaining', () => {
    assert.equal(shouldStopRolling([1,2,3,4,5,1], ALL_OPEN, 2), false);
  });

  it('always stops when 0 rolls remaining', () => {
    assert.equal(shouldStopRolling([1,1,2,3,4,5], ALL_OPEN, 0), true);
  });
});

describe('chooseCategory', () => {
  it('picks the highest-scoring open category', () => {
    const cat = chooseCategory([6,6,6,6,6,6], ALL_OPEN);
    assert.equal(cat, CATEGORIES.MAXI_YATZY); // 100 points
  });

  it('picks sixes when upper categories are all that score', () => {
    const lowerOnly = ALL_CATEGORIES.filter(c =>
      ![CATEGORIES.ONES, CATEGORIES.TWOS, CATEGORIES.THREES,
        CATEGORIES.FOURS, CATEGORIES.FIVES].includes(c)
    );
    const cat = chooseCategory([6,6,6,6,6,6], lowerOnly);
    // Maxi yatzy 100 > five of kind 30 > sixes 36
    assert.equal(cat, CATEGORIES.MAXI_YATZY);
  });

  it('does not choose an already-scored category (not in openCategories)', () => {
    const open = ALL_CATEGORIES.filter(c => c !== CATEGORIES.MAXI_YATZY);
    const cat = chooseCategory([6,6,6,6,6,6], open);
    assert.notEqual(cat, CATEGORIES.MAXI_YATZY);
  });

  it('returns a category even when dice score 0 everywhere', () => {
    // Dice are all 1s, and ones is already scored — must scratch something
    const open = ALL_CATEGORIES.filter(c => c !== CATEGORIES.ONES);
    const cat = chooseCategory([1,1,1,1,1,1], open);
    assert.ok(open.includes(cat));
  });

  it('prefers a non-zero score over a scratch', () => {
    // Only ONES and MAXI_YATZY open; dice are [1,1,1,1,2,3]
    const open = [CATEGORIES.ONES, CATEGORIES.MAXI_YATZY];
    const cat = chooseCategory([1,1,1,1,2,3], open);
    assert.equal(cat, CATEGORIES.ONES); // 4 points vs scratching maxi yatzy
  });
});
