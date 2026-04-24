import { GameState, PLAYER, COMPUTER } from './data/gameState.js';
import { score, ALL_CATEGORIES, UPPER_CATEGORIES, upperBonus } from './data/scoring.js';
import { decideDiceToKeep, shouldStopRolling, chooseCategory } from './data/computerAI.js';

const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

const game = new GameState();
let playerControlsLocked = false;

// ── DOM refs ─────────────────────────────────────────────────────────────────

const turnIndicator   = document.getElementById('turn-indicator');
const rollsRemaining  = document.getElementById('rolls-remaining');
const savedPlayer     = document.getElementById('saved-player');
const savedComputer   = document.getElementById('saved-computer');
const btnRoll         = document.getElementById('btn-roll');
const btnSavedThrow   = document.getElementById('btn-saved-throw');
const dieEls          = Array.from({ length: 6 }, (_, i) => document.getElementById(`die-${i}`));
const endDialog       = document.getElementById('end-dialog');
const endScores       = document.getElementById('end-scores');
const endWinner       = document.getElementById('end-winner');
const btnPlayAgain    = document.getElementById('btn-play-again');

// ── Render ────────────────────────────────────────────────────────────────────

function render() {
  const isPlayer = game.currentTurn === PLAYER;

  // Turn bar
  turnIndicator.textContent = isPlayer ? "Your turn" : "CPU's turn";
  rollsRemaining.textContent = game.rollsRemaining;

  // Saved throws
  savedPlayer.textContent   = game.savedThrows(PLAYER);
  savedComputer.textContent = game.savedThrows(COMPUTER);

  // Dice
  const vals = game.diceValues();
  dieEls.forEach((el, i) => {
    el.textContent = vals[i] ? DICE_FACES[vals[i]] : '·';
    el.classList.toggle('kept', game.isDieKept(i));
    el.classList.toggle('inactive', !isPlayer || playerControlsLocked);
  });

  // Buttons
  const canRoll = game.canRoll() && isPlayer && !playerControlsLocked;
  btnRoll.disabled = !canRoll;

  const canUseSaved = !game.canRoll()
    && game.savedThrows(PLAYER) > 0
    && isPlayer
    && !playerControlsLocked;
  btnSavedThrow.disabled = !canUseSaved;

  // Scorecard
  ALL_CATEGORIES.forEach(cat => {
    const playerScore   = game.getScore(PLAYER, cat);
    const computerScore = game.getScore(COMPUTER, cat);
    const row = document.querySelector(`.score-row[data-category="${cat}"]`);
    if (!row) return;

    const playerCell   = row.querySelector('.player-score');
    const computerCell = row.querySelector('.computer-score');

    playerCell.textContent   = playerScore !== null ? playerScore : '—';
    computerCell.textContent = computerScore !== null ? computerScore : '—';

    row.classList.toggle('scored', playerScore !== null || computerScore !== null);
    const clickable = isPlayer && !playerControlsLocked && playerScore === null;
    row.classList.toggle('clickable', clickable);
  });

  // Running totals
  updateTotals();
}

function updateTotals() {
  for (const who of [PLAYER, COMPUTER]) {
    const upper = game.upperTotal(who);
    const bonus = upperBonus(upper);
    const total = game.totalScore(who);
    const id = who === PLAYER ? 'player' : 'computer';
    document.getElementById(`score-${id}-bonus`).textContent = bonus > 0 ? `+${bonus}` : `${upper}/63`;
    document.getElementById(`score-${id}-total`).textContent = total;
  }
}

// ── Player interactions ───────────────────────────────────────────────────────

dieEls.forEach((el, i) => {
  el.addEventListener('click', () => {
    if (playerControlsLocked || game.currentTurn !== PLAYER) return;
    if (game.isDieKept(i)) game.unkeepDie(i); else game.keepDie(i);
    render();
  });
});

btnRoll.addEventListener('click', () => {
  if (playerControlsLocked || game.currentTurn !== PLAYER) return;
  game.roll();
  render();
});

btnSavedThrow.addEventListener('click', () => {
  if (playerControlsLocked || game.currentTurn !== PLAYER) return;
  game.useSavedThrow();
  render();
});

// Score row clicks and hover preview
document.getElementById('score-rows').addEventListener('click', e => {
  const row = e.target.closest('.score-row.clickable');
  if (!row || playerControlsLocked || game.currentTurn !== PLAYER) return;
  const cat = row.dataset.category;
  game.scoreCategory(cat);
  render();
  if (game.isGameOver()) { showEndDialog(); return; }
  if (game.currentTurn === COMPUTER) runComputerTurn();
});

document.getElementById('score-rows').addEventListener('mouseover', e => {
  const row = e.target.closest('.score-row.clickable');
  if (!row) return;
  const cat = row.dataset.category;
  const preview = score(cat, game.diceValues());
  row.querySelector('.player-score').textContent = preview;
});

document.getElementById('score-rows').addEventListener('mouseout', e => {
  const row = e.target.closest('.score-row');
  if (!row) return;
  const cat = row.dataset.category;
  const current = game.getScore(PLAYER, cat);
  row.querySelector('.player-score').textContent = current !== null ? current : '—';
});

// ── Computer turn ─────────────────────────────────────────────────────────────

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runComputerTurn() {
  playerControlsLocked = true;
  render();

  const openCats = ALL_CATEGORIES.filter(c => game.getScore(COMPUTER, c) === null);

  // Roll loop
  while (game.rollsRemaining > 0) {
    await delay(800);
    game.roll();
    render();

    const kept = decideDiceToKeep(game.diceValues(), openCats);
    game.diceValues().forEach((_, i) => {
      if (kept[i]) game.keepDie(i); else game.unkeepDie(i);
    });
    render();

    if (shouldStopRolling(game.diceValues(), openCats, game.rollsRemaining)) break;
  }

  // Use saved throws if available and worthwhile
  while (!game.canRoll() && game.savedThrows(COMPUTER) > 0
         && !shouldStopRolling(game.diceValues(), openCats, 0)) {
    game.useSavedThrow();
    await delay(800);
    game.roll();
    const kept = decideDiceToKeep(game.diceValues(), openCats);
    game.diceValues().forEach((_, i) => {
      if (kept[i]) game.keepDie(i); else game.unkeepDie(i);
    });
    render();
  }

  // Score
  await delay(800);
  const cat = chooseCategory(game.diceValues(), openCats);
  game.scoreCategory(cat);

  playerControlsLocked = false;
  render();

  if (game.isGameOver()) { showEndDialog(); return; }
  if (game.currentTurn === COMPUTER) runComputerTurn();
}

// ── End of game ───────────────────────────────────────────────────────────────

function showEndDialog() {
  const pUpper = game.upperTotal(PLAYER);
  const cUpper = game.upperTotal(COMPUTER);
  const pBonus = upperBonus(pUpper);
  const cBonus = upperBonus(cUpper);
  const pTotal = game.totalScore(PLAYER);
  const cTotal = game.totalScore(COMPUTER);

  const pLower = pTotal - pUpper - pBonus;
  const cLower = cTotal - cUpper - cBonus;

  endScores.innerHTML = `
    <table style="width:100%;border-collapse:collapse">
      <tr><th></th><th>You</th><th>CPU</th></tr>
      <tr><td>Upper total</td><td>${pUpper}</td><td>${cUpper}</td></tr>
      <tr><td>Bonus (+50)</td><td>${pBonus}</td><td>${cBonus}</td></tr>
      <tr><td>Lower total</td><td>${pLower}</td><td>${cLower}</td></tr>
      <tr><td><strong>Grand total</strong></td><td><strong>${pTotal}</strong></td><td><strong>${cTotal}</strong></td></tr>
    </table>`;

  const winner = game.winner();
  endWinner.textContent = winner === PLAYER ? '🎉 You win!'
    : winner === COMPUTER ? 'CPU wins!'
    : "It's a tie!";

  endDialog.showModal();
}

btnPlayAgain.addEventListener('click', () => {
  location.reload();
});

// ── Init ──────────────────────────────────────────────────────────────────────

render();
