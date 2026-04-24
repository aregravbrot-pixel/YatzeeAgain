export class DiceSet {
  #values;
  #kept;

  constructor() {
    this.#values = new Array(6).fill(0);
    this.#kept = new Array(6).fill(false);
  }

  roll() {
    for (let i = 0; i < 6; i++) {
      if (!this.#kept[i]) {
        this.#values[i] = Math.ceil(Math.random() * 6);
      }
    }
  }

  keep(index) {
    this.#kept[index] = true;
  }

  unkeep(index) {
    this.#kept[index] = false;
  }

  keepAll() {
    this.#kept.fill(true);
  }

  keepNone() {
    this.#kept.fill(false);
  }

  isKept(index) {
    return this.#kept[index];
  }

  values() {
    return this.#values.slice();
  }

  reset() {
    this.#values.fill(0);
    this.#kept.fill(false);
  }
}
