import { GameBoard } from './gameboard.js';
import { Ship } from './ship.js';


class Player {
  constructor(name = 'Player') {
    this.name = name;
    this.playerBoard = new GameBoard();
  }

  placeFleet() {
    const fleet = [5, 4, 3, 3, 2];

    for (const size of fleet) {
      let placed = false;
      while (!placed) {
        const coordinates = [
          Math.floor(Math.random() * this.playerBoard.size),
          Math.floor(Math.random() * this.playerBoard.size),
        ];
        const vertical = Math.random() < 0.5;

        try {
          this.playerBoard.placeShip(new Ship(size), coordinates, vertical);
          placed = true;
        } catch (_) {
          // Try another random position.
        }
      }
    }
  }
}

class AiPlayer extends Player {
  constructor() {
    super('Computer');
    this.attacks = new Set();
  }

  getAttack() {
    if (this.attacks.size >= this.playerBoard.size ** 2) {
      return null;
    }

    let coordinates;
    do {
      coordinates = [
        Math.floor(Math.random() * this.playerBoard.size),
        Math.floor(Math.random() * this.playerBoard.size),
      ];
    } while (this.attacks.has(coordinates.join(',')));

    this.attacks.add(coordinates.join(','));
    return coordinates;
  }

  tricks() {
    return this.getAttack();
  }
}

export { Player, AiPlayer };