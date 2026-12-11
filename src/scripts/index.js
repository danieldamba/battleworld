import { Player, AiPlayer } from './player.js';

const newGameBtn = document.querySelector('#new-game');
const resetBtn = document.querySelector('#reset-game');
const newGameDialog = document.querySelector('#game-choice');
const startBtn = document.querySelector('#start-game');
const closeBtn = document.querySelector('#close-dialog');
const gameArea = document.querySelector('#game-area');
const playerBoardElement = document.querySelector('#player-board');
const computerBoardElement = document.querySelector('#computer-board');
const playerBoardTitle = document.querySelector('#player-board-title');
const computerBoardTitle = document.querySelector('#computer-board-title');
const statusElement = document.querySelector('#game-status');
const passTurnBtn = document.querySelector('#pass-turn');

let player;
let opponent;
let mode = 'ai';
let gameOver = false;
let playerTurn = true;
let waitingForHandOff = false;

function createBoard(element, owner, revealShips, attackable = false) {
  element.innerHTML = '';

  for (let y = 0; y < owner.playerBoard.size; y++) {
    for (let x = 0; x < owner.playerBoard.size; x++) {
      const cell = document.createElement('button');
      cell.className = 'board-cell';
      cell.dataset.x = x;
      cell.dataset.y = y;
      cell.setAttribute('aria-label', `Row ${y + 1}, column ${x + 1}`);

      const value = owner.playerBoard.board[x][y];
      if (value === 0 && revealShips) cell.classList.add('ship');
      if (value === 1) cell.classList.add('hit');
      if (value === 'X') cell.classList.add('miss');

      cell.disabled = !attackable || gameOver || waitingForHandOff
        || value === 1 || value === 'X';
      element.appendChild(cell);
    }
  }
}

function render() {
  if (mode === 'ai') {
    createBoard(playerBoardElement, player, true, false);
    createBoard(computerBoardElement, opponent, false, playerTurn);
    playerBoardTitle.textContent = 'Your Fleet';
    computerBoardTitle.textContent = 'Enemy Waters';
  } else {
    const active = playerTurn ? player : opponent;
    const target = playerTurn ? opponent : player;
    createBoard(playerBoardElement, active, true, false);
    createBoard(computerBoardElement, target, false, !waitingForHandOff);
    playerBoardTitle.textContent = `${active.name}'s Fleet`;
    computerBoardTitle.textContent = `${target.name}'s Waters`;
  }
}

function startGame() {
  mode = document.querySelector('input[name="game-mode"]:checked').value;
  player = new Player('Player 1');
  opponent = mode === 'ai' ? new AiPlayer() : new Player('Player 2');
  player.placeFleet();
  opponent.placeFleet();

  gameOver = false;
  playerTurn = true;
  waitingForHandOff = false;
  passTurnBtn.hidden = true;
  statusElement.textContent = mode === 'ai'
    ? 'Your turn — choose a coordinate.'
    : 'Player 1 turn — choose an enemy coordinate.';
  gameArea.hidden = false;
  render();
}

function finishGame(winner) {
  gameOver = true;
  waitingForHandOff = false;
  passTurnBtn.hidden = true;
  statusElement.textContent = `${winner} wins!`;
  render();
}

function handOffTurn() {
  waitingForHandOff = false;
  playerTurn = !playerTurn;
  passTurnBtn.hidden = true;
  statusElement.textContent = mode === 'ai'
    ? 'Your turn — choose a coordinate.'
    : `${playerTurn ? 'Player 1' : 'Player 2'} turn — choose an enemy coordinate.`;
  render();
}

computerBoardElement.addEventListener('click', (event) => {
  const cell = event.target.closest('.board-cell');
  if (!cell || gameOver || waitingForHandOff) return;

  const x = Number(cell.dataset.x);
  const y = Number(cell.dataset.y);
  const target = mode === 'ai'
    ? opponent
    : (playerTurn ? opponent : player);

  const hit = target.playerBoard.receiveAttack([x, y]);
  if (!hit && target.playerBoard.board[x][y] === 'X') {
    statusElement.textContent = 'Miss.';
  } else if (hit) {
    statusElement.textContent = 'Direct hit!';
  } else {
    statusElement.textContent = 'You already fired there.';
    return;
  }

  if (target.playerBoard.lostBattle()) {
    const winner = mode === 'ai'
      ? 'Player'
      : (playerTurn ? 'Player 1' : 'Player 2');
    finishGame(winner);
    return;
  }

  if (mode === 'ai') {
    playerTurn = false;
    render();

    window.setTimeout(() => {
      const attack = opponent.getAttack();
      if (!attack) return;

      const playerHit = player.playerBoard.receiveAttack(attack);
      statusElement.textContent = playerHit
        ? `Computer hit at ${attack[0] + 1}, ${attack[1] + 1}!`
        : `Computer missed at ${attack[0] + 1}, ${attack[1] + 1}.`;

      if (player.playerBoard.lostBattle()) {
        finishGame('Computer');
        return;
      }

      playerTurn = true;
      statusElement.textContent = `${statusElement.textContent} Your turn.`;
      render();
    }, 500);
  } else {
    waitingForHandOff = true;
    passTurnBtn.hidden = false;
    passTurnBtn.textContent = playerTurn
      ? 'Pass to Player 2'
      : 'Pass to Player 1';
    statusElement.textContent = `${statusElement.textContent} Turn complete.`;
    render();
  }
});

newGameBtn.addEventListener('click', () => newGameDialog.showModal());
startBtn.addEventListener('click', () => {
  newGameDialog.close();
  startGame();
});
closeBtn.addEventListener('click', () => newGameDialog.close());
resetBtn.addEventListener('click', startGame);
passTurnBtn.addEventListener('click', handOffTurn);

startGame();