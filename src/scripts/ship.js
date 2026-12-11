export class Ship {
  #hits;
  constructor(size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error('Ship size must be a positive integer');
    }
    this.size = size;
    this.#hits = 0;
    this.locations = new Set();
  }

  hit() {
    if (this.#hits < this.size) {
      this.#hits++;
    }
  }

  isSunk() {
    return this.#hits >= this.size;
  }

  getHits() {
    return this.#hits;
  }
}