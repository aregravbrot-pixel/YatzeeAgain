import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DiceSet } from '../data/dice.js';

describe('DiceSet', () => {
  let dice;

  beforeEach(() => {
    dice = new DiceSet();
  });

  it('starts with 6 dice all at 0', () => {
    assert.equal(dice.values().length, 6);
    assert.ok(dice.values().every(v => v === 0));
  });

  it('roll sets all dice to 1-6', () => {
    dice.roll();
    assert.ok(dice.values().every(v => v >= 1 && v <= 6));
  });

  it('kept dice are not re-rolled', () => {
    dice.roll();
    const first = dice.values().slice();
    dice.keep(0);
    dice.keep(2);
    dice.roll();
    const second = dice.values();
    assert.equal(second[0], first[0]);
    assert.equal(second[2], first[2]);
  });

  it('un-kept dice can change on re-roll', () => {
    // Roll many times; at least one non-kept die should differ eventually
    dice.roll();
    dice.keep(0);
    let changed = false;
    for (let i = 0; i < 20; i++) {
      const before = dice.values()[1];
      dice.roll();
      if (dice.values()[1] !== before) { changed = true; break; }
    }
    assert.ok(changed, 'non-kept die never changed across 20 rolls');
  });

  it('toggle: keeping then un-keeping a die lets it re-roll', () => {
    dice.roll();
    dice.keep(3);
    dice.unkeep(3);
    const before = dice.values()[3];
    let changed = false;
    for (let i = 0; i < 20; i++) {
      dice.roll();
      if (dice.values()[3] !== before) { changed = true; break; }
    }
    assert.ok(changed, 'un-kept die never changed across 20 rolls');
  });

  it('keepAll keeps all dice', () => {
    dice.roll();
    const before = dice.values().slice();
    dice.keepAll();
    dice.roll();
    assert.deepEqual(dice.values(), before);
  });

  it('keepNone un-keeps all dice', () => {
    dice.roll();
    dice.keepAll();
    dice.keepNone();
    const before = dice.values().slice();
    let changed = false;
    for (let i = 0; i < 20; i++) {
      dice.roll();
      if (!dice.values().every((v, i) => v === before[i])) { changed = true; break; }
    }
    assert.ok(changed, 'no die changed after keepNone across 20 rolls');
  });

  it('isKept reflects current keep state', () => {
    dice.keep(1);
    assert.equal(dice.isKept(1), true);
    assert.equal(dice.isKept(0), false);
    dice.unkeep(1);
    assert.equal(dice.isKept(1), false);
  });

  it('values returns a copy, not a reference', () => {
    dice.roll();
    const v = dice.values();
    v[0] = 99;
    assert.notEqual(dice.values()[0], 99);
  });

  it('reset clears values and keep state', () => {
    dice.roll();
    dice.keepAll();
    dice.reset();
    assert.ok(dice.values().every(v => v === 0));
    assert.ok([0,1,2,3,4,5].every(i => !dice.isKept(i)));
  });
});
