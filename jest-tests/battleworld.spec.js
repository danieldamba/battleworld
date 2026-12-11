import expect from 'expect';
import { GameBoard } from '../src/scripts/gameboard.js';
import { Ship } from '../src/scripts/ship.js';

test('add Ship', () => {
  const place = new GameBoard();
  expect(place.ships.length).toBe(0);

  place.placeShip(new Ship(5), [0, 0], true);
  expect(place.ships.length).toBe(1);
});

test('Strike it or no', () => {
  const striked = new GameBoard();
  striked.placeShip(new Ship(5), [0, 0], true);

  expect(striked.receiveAttack([0, 0])).toBe(true);
  expect(striked.receiveAttack([0, 1])).toBe(true);
  expect(striked.receiveAttack([0, 2])).toBe(true);
  expect(striked.receiveAttack([0, 3])).toBe(true);
  expect(striked.receiveAttack([0, 4])).toBe(true);

  expect(striked.ships[0].getHits()).toBe(5);
  expect(striked.lostBattle()).toBe(true);
});

test('misses and repeated attacks do not hit a ship', () => {
  const board = new GameBoard();
  const ship = new Ship(2);
  board.placeShip(ship, [1, 1], true);

  expect(board.receiveAttack([5, 5])).toBe(false);
  expect(board.receiveAttack([5, 5])).toBe(false);
  expect(ship.getHits()).toBe(0);
});

test('ship placement rejects overlap and board overflow', () => {
  const board = new GameBoard();
  board.placeShip(new Ship(3), [0, 0], true);

  expect(() => board.placeShip(new Ship(2), [0, 1], false)).toThrow();
  expect(() => board.placeShip(new Ship(3), [9, 8], false)).toThrow();
});

test('reset clears ships and board cells', () => {
  const board = new GameBoard();
  board.placeShip(new Ship(2), [2, 2], false);
  board.reset();

  expect(board.ships).toEqual([]);
  expect(board.board.flat().every((cell) => cell === '-')).toBe(true);
});

