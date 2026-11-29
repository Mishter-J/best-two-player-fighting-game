// Game loop: wires input, fighter physics, combat, round flow,
// rendering and the menu / winner overlays into one fixed-step match.

import { createFighter, isBusy, separateFighters, startAttack, stepFighterPhysics } from './fighter-state.js';
import {
  createCombatState,
  launchProjectileIfReady,
  resolveMeleeHits,
  stepProjectiles,
  stepSparks,
} from './combat-resolution.js';
import { attachKeyboard, clearFramePresses, createInputState, readPlayerInput } from './input-mapping.js';
import { PHASES, createMatch, startMatch, stepRoundFlow, togglePause } from './round-flow.js';
import { drawFighter, drawProjectiles, drawSparks } from './fighter-art.js';
import { drawStage } from './stage-art.js';
import { drawControlsPanel, drawHud, drawMovePanel } from './hud-render.js';
import {
  playBlockSound,
  playHitSound,
  playProjectileSound,
  playRoundSound,
  playSwingSound,
  unlockAudio,
} from './sound-synth.js';

const STEP_MS = 1000 / 60;

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');
const pauseButton = document.getElementById('pause-button');

const fighters = [createFighter('vela', 'left'), createFighter('bram', 'right')];
const match = createMatch(fighters);
const combat = createCombatState();
const input = createInputState();

let frameCount = 0;
let lastPhase = match.phase;
let lastBanner = '';

function refreshOverlay() {
  if (match.phase === PHASES.MENU) {
    overlay.style.display = 'flex';
    overlayTitle.textContent = 'EMBER DUEL';
    overlayText.textContent =
      'Vela, the Rooftop Runner, faces Bram, the Kiln Warden. Best of three rounds — ' +
      'read your opponent, mind each move\'s reach and recovery, and spend meter on ember shards.';
    startButton.textContent = 'Start match';
  } else if (match.phase === PHASES.MATCH_END) {
    overlay.style.display = 'flex';
    overlayTitle.textContent = `${match.matchWinner.profile.name} WINS`;
    overlayText.textContent =
      `${match.matchWinner.profile.name}, ${match.matchWinner.profile.title}, takes the match ` +
      `${match.matchWinner.roundWins} rounds to ${fighters.find((f) => f !== match.matchWinner).roundWins}.`;
    startButton.textContent = 'Rematch';
  } else if (match.phase === PHASES.PAUSED) {
    overlay.style.display = 'flex';
    overlayTitle.textContent = 'PAUSED';
    overlayText.textContent = 'Press Esc or P, or click Resume, to keep fighting.';
    startButton.textContent = 'Resume';
  } else {
    overlay.style.display = 'none';
  }
}

function handleOverlayButton() {
  unlockAudio();
  if (match.phase === PHASES.PAUSED) togglePause(match);
  else startMatch(match);
  refreshOverlay();
}

startButton.addEventListener('click', handleOverlayButton);
pauseButton.addEventListener('click', () => {
  unlockAudio();
  togglePause(match);
  refreshOverlay();
});
canvas.addEventListener('pointerdown', unlockAudio);

attachKeyboard(input, () => {
  togglePause(match);
  refreshOverlay();
});

function tryAttacks(fighter, playerInput) {
  if (isBusy(fighter)) return;
  if (playerInput.light && startAttack(fighter, 'light')) playSwingSound('light');
  else if (playerInput.heavy && startAttack(fighter, 'heavy')) playSwingSound('heavy');
  else if (playerInput.special) startAttack(fighter, 'special');
}

function playCombatSounds() {
  const event = combat.lastEvent;
  if (!event) return;
  if (event.kind === 'hit') playHitSound(event.moveKey);
  else if (event.kind === 'block') playBlockSound();
  else if (event.kind === 'projectile') playProjectileSound();
  combat.lastEvent = null;
}

function stepMatch() {
  frameCount += 1;
  stepRoundFlow(match);

  if (match.bannerText === 'FIGHT!' && lastBanner !== 'FIGHT!') playRoundSound('fight');
  if (match.bannerText === 'K.O.!' && lastBanner !== 'K.O.!') playRoundSound('ko');
  lastBanner = match.bannerText;
  if (match.phase === PHASES.MATCH_END && lastPhase !== PHASES.MATCH_END) playRoundSound('win');
  if (match.phase !== lastPhase) {
    lastPhase = match.phase;
    refreshOverlay();
  }

  if (match.phase !== PHASES.FIGHTING) {
    stepSparks(combat);
    return;
  }

  if (combat.hitstopFrames > 0) {
    combat.hitstopFrames -= 1;
    stepSparks(combat);
    return;
  }

  const inputs = [readPlayerInput(input, 'p1'), readPlayerInput(input, 'p2')];
  fighters.forEach((fighter, i) => tryAttacks(fighter, inputs[i]));
  fighters.forEach((fighter, i) => {
    stepFighterPhysics(fighter, inputs[i], fighters[1 - i]);
    launchProjectileIfReady(combat, fighter);
  });
  separateFighters(fighters[0], fighters[1]);
  resolveMeleeHits(combat, fighters);
  stepProjectiles(combat, fighters);
  stepSparks(combat);
  playCombatSounds();
}

function renderMatch() {
  drawStage(ctx, frameCount);
  for (const fighter of fighters) drawFighter(ctx, fighter, frameCount);
  drawProjectiles(ctx, combat.projectiles);
  drawSparks(ctx, combat.sparks);
  drawHud(ctx, match);
  drawMovePanel(ctx);
  drawControlsPanel(ctx);
}

let accumulator = 0;
let lastTimestamp = performance.now();

function frame(timestamp) {
  accumulator += Math.min(100, timestamp - lastTimestamp);
  lastTimestamp = timestamp;
  while (accumulator >= STEP_MS) {
    stepMatch();
    clearFramePresses(input);
    accumulator -= STEP_MS;
  }
  renderMatch();
  requestAnimationFrame(frame);
}

refreshOverlay();
requestAnimationFrame(frame);

// Read-only handle for the maker's screenshot staging.
window.__emberDuel = { match, combat, fighters };
