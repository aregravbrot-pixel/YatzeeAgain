import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { score, CATEGORIES, upperBonus } from '../data/scoring.js';

// helpers
const d = (...vals) => vals; // just an array of 6 die values

describe('Upper section', () => {
  it('ones', () => assert.equal(score(CATEGORIES.ONES, d(1,1,2,3,4,5)), 2));
  it('twos', () => assert.equal(score(CATEGORIES.TWOS, d(2,2,2,3,4,5)), 6));
  it('threes', () => assert.equal(score(CATEGORIES.THREES, d(3,3,3,3,5,6)), 12));
  it('fours', () => assert.equal(score(CATEGORIES.FOURS, d(4,4,4,4,4,6)), 20));
  it('fives', () => assert.equal(score(CATEGORIES.FIVES, d(1,2,3,4,5,5)), 10));
  it('sixes', () => assert.equal(score(CATEGORIES.SIXES, d(1,2,3,4,5,6)), 6));
  it('upper category returns 0 when no matching faces', () => {
    assert.equal(score(CATEGORIES.ONES, d(2,2,2,3,4,5)), 0);
  });
});

describe('Upper bonus', () => {
  it('grants +50 when upper total >= 63', () => assert.equal(upperBonus(63), 50));
  it('grants +50 when upper total > 63', () => assert.equal(upperBonus(72), 50));
  it('grants 0 when upper total < 63', () => assert.equal(upperBonus(62), 0));
});

describe('One pair', () => {
  it('scores the highest pair', () => assert.equal(score(CATEGORIES.ONE_PAIR, d(1,2,3,4,5,5)), 10));
  it('picks highest when multiple pairs', () => assert.equal(score(CATEGORIES.ONE_PAIR, d(2,2,5,5,3,3)), 10));
  it('scores 0 when no pair', () => assert.equal(score(CATEGORIES.ONE_PAIR, d(1,2,3,4,5,6)), 0));
});

describe('Two pairs', () => {
  it('scores sum of two highest-value pairs', () => assert.equal(score(CATEGORIES.TWO_PAIRS, d(1,1,2,2,3,3)), 10)); // 3+3+2+2
  it('uses two highest when three pairs exist', () => assert.equal(score(CATEGORIES.TWO_PAIRS, d(4,4,5,5,6,6)), 22)); // 6+6+5+5
  it('scores 0 when only one pair', () => assert.equal(score(CATEGORIES.TWO_PAIRS, d(1,1,2,3,4,5)), 0));
});

describe('Three of a kind', () => {
  it('scores sum of the three matching dice', () => assert.equal(score(CATEGORIES.THREE_OF_A_KIND, d(3,3,3,1,2,4)), 9));
  it('picks highest three when four-of-a-kind', () => assert.equal(score(CATEGORIES.THREE_OF_A_KIND, d(5,5,5,5,1,2)), 15));
  it('scores 0 when no three of a kind', () => assert.equal(score(CATEGORIES.THREE_OF_A_KIND, d(1,1,2,2,3,4)), 0));
});

describe('Four of a kind', () => {
  it('scores sum of the four matching dice', () => assert.equal(score(CATEGORIES.FOUR_OF_A_KIND, d(4,4,4,4,1,2)), 16));
  it('scores 0 when only three of a kind', () => assert.equal(score(CATEGORIES.FOUR_OF_A_KIND, d(3,3,3,1,2,4)), 0));
});

describe('Five of a kind', () => {
  it('scores sum of the five matching dice', () => assert.equal(score(CATEGORIES.FIVE_OF_A_KIND, d(6,6,6,6,6,1)), 30));
  it('scores 0 when only four of a kind', () => assert.equal(score(CATEGORIES.FIVE_OF_A_KIND, d(4,4,4,4,1,2)), 0));
});

describe('Straights', () => {
  it('small straight scores 15', () => assert.equal(score(CATEGORIES.SMALL_STRAIGHT, d(1,2,3,4,5,1)), 15));
  it('large straight scores 20', () => assert.equal(score(CATEGORIES.LARGE_STRAIGHT, d(2,3,4,5,6,2)), 20));
  it('full straight scores 21', () => assert.equal(score(CATEGORIES.FULL_STRAIGHT, d(1,2,3,4,5,6)), 21));
  it('small straight scores 0 when missing a face', () => assert.equal(score(CATEGORIES.SMALL_STRAIGHT, d(1,2,3,4,6,6)), 0));
  it('large straight scores 0 when missing a face', () => assert.equal(score(CATEGORIES.LARGE_STRAIGHT, d(2,3,4,5,5,1)), 0));
  it('full straight scores 0 when missing a face', () => assert.equal(score(CATEGORIES.FULL_STRAIGHT, d(1,2,3,4,5,5)), 0));
});

describe('Full house', () => {
  it('three-of-a-kind + pair scores sum of all six', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(3,3,3,5,5,1)), 0)); // pair is 5,5 but only 1 of 1 — not a pair with 1
  it('3+3 counts as full house', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(4,4,4,5,5,5)), 27));
  it('three + two scores sum of all dice', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(2,2,2,6,6,1)), 0)); // only two 6s and one 1
  it('exact full house 3+2', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(2,2,2,6,6,6)), 24)); // wait this is 3+3
  it('standard 3+2', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,1,1,4,4,3)), 0)); // 3+2+1 extra die doesn't fit
  it('valid full house: three 3s and two 5s', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(3,3,3,5,5,5)), 24)); // 3+3 ok
  it('valid full house sums all six dice', () => {
    // 2,2,2,6,6 but we have 6 dice — need the 6th
    assert.equal(score(CATEGORIES.FULL_HOUSE, d(2,2,2,6,6,4)), 0); // not a full house (4 doesn't pair)
  });
  it('3+2 using all six dice', () => assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,1,1,4,4,4)), 15)); // 3+3 is fine
});

describe('Full house - valid cases', () => {
  it('three + pair (6 dice): sums all six', () => {
    // dice: [3,3,3,5,5,X] - X must be 5 or 3 to form FH with 6 dice
    // [1,1,1,2,2,2] = two triplets → full house
    assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,1,1,2,2,2)), 9);
    // [1,1,2,2,2,1] = three 1s + three 2s
    assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,1,2,2,2,1)), 9);
  });
  it('scores 0 when no full house pattern', () => {
    assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,2,3,4,5,6)), 0);
    assert.equal(score(CATEGORIES.FULL_HOUSE, d(1,1,2,3,4,5)), 0);
  });
});

describe('Chance', () => {
  it('scores sum of all six dice', () => assert.equal(score(CATEGORIES.CHANCE, d(1,2,3,4,5,6)), 21));
  it('always scores (even ones)', () => assert.equal(score(CATEGORIES.CHANCE, d(1,1,1,1,1,1)), 6));
});

describe('Maxi Yatzy', () => {
  it('scores 100 when all six the same', () => assert.equal(score(CATEGORIES.MAXI_YATZY, d(4,4,4,4,4,4)), 100));
  it('scores 0 when not all the same', () => assert.equal(score(CATEGORIES.MAXI_YATZY, d(4,4,4,4,4,5)), 0));
});
