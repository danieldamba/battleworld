import { Ship } from './ship.js';

class GameBoard {
  constructor(size = 10) {
    this.size = size;
    this.board = Array.from({ length: size }, () =>
      Array(size).fill('-')
    );
    this.ships = [];
  }

  placeShip(ship = new Ship(3), coordinates, vertical = false) {
    if (!(ship instanceof Ship) || ship.size < 1) {
      throw new Error('A valid ship is required');
    }

    if (!Array.isArray(coordinates) || coordinates.length !== 2) {
      throw new Error('Coordinates must be [x, y]');
    }

    const [x, y] = coordinates;

    if (!this.isInsideBoard(x, y)) {
      throw new Error('Ship starts outside the board');
    }

    const cells = [];
    for (let i = 0; i < ship.size; i++) {
      const cell = vertical ? [x, y + i] : [x + i, y];
      if (!this.isInsideBoard(cell[0], cell[1])) {
        throw new Error('Ship goes outside the board');
      }
      if (this.board[cell[0]][cell[1]] !== '-') {
        throw new Error('Ship overlaps another ship');
      }
      cells.push(cell);
    }

    cells.forEach(([cellX, cellY]) => {
      this.board[cellX][cellY] = 0;
      ship.locations.add(`${cellX},${cellY}`);
    });

    this.ships.push(ship);
    return ship;
  }

  isInsideBoard(x, y) {
    return Number.isInteger(x) && Number.isInteger(y)
      && x >= 0 && x < this.size
      && y >= 0 && y < this.size;
  }

  receiveAttack(coordinates) {
    if (!Array.isArray(coordinates) || coordinates.length !== 2) {
      throw new Error('Coordinates must be [x, y]');
    }

    const [x, y] = coordinates;
    if (!this.isInsideBoard(x, y)) {
      throw new Error('Attack is outside the board');
    }

    const key = `${x},${y}`;
    if (this.board[x][y] === 1 || this.board[x][y] === 'X') {
      return false;
    }

    for (const ship of this.ships) {
      if (ship.locations.has(key)) {
        this.board[x][y] = 1;
        ship.hit();
        return true;
      }
    }

    this.board[x][y] = 'X';
    return false;
  }

  lostBattle() {
    return this.ships.length > 0 && this.ships.every((ship) => ship.isSunk());
  }

  reset() {
    this.board = Array.from({ length: this.size }, () =>
      Array(this.size).fill('-')
    );
    this.ships = [];
  }
}

export { GameBoard };