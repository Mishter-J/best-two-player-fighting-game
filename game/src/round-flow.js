// Round flow: menu, countdown, fighting, round end, match end.
// Best of three rounds; the timer decides a round with no knockout.

import { STAGE } from './move-table.js';
import { resetFighterForRound } from './fighter-state.js';

export const PHASES = {
  MENU: 'menu',
  COUNTDOWN: 'countdown',
  FIGHTING: 'fighting',
  ROUND_END: 'round-end',
  MATCH_END: 'match-end',
  PAUSED: 'paused',
};

export function createMatch(fighters) {
  return {
    fighters,
    phase: PHASES.MENU,
    phaseBeforePause: null,
    roundNumber: 1,
    framesLeft: STAGE.roundSeconds * 60,
    phaseFrames: 0,
    bannerText: '',
    roundWinner: null,
    matchWinner: null,
  };
}

export function startMatch(match) {
  for (const fighter of match.fighters) {
    fighter.roundWins = 0;
    resetFighterForRound(fighter);
  }
  match.roundNumber = 1;
  match.matchWinner = null;
  beginCountdown(match);
}

export function beginCountdown(match) {
  for (const fighter of match.fighters) resetFighterForRound(fighter);
  match.phase = PHASES.COUNTDOWN;
  match.phaseFrames = 0;
  match.framesLeft = STAGE.roundSeconds * 60;
  match.roundWinner = null;
  match.bannerText = `ROUND ${match.roundNumber}`;
}

export function togglePause(match) {
  if (match.phase === PHASES.PAUSED) {
    match.phase = match.phaseBeforePause || PHASES.FIGHTING;
    match.phaseBeforePause = null;
  } else if (match.phase === PHASES.FIGHTING || match.phase === PHASES.COUNTDOWN) {
    match.phaseBeforePause = match.phase;
    match.phase = PHASES.PAUSED;
  }
}

function decideRoundWinner(match) {
  const [a, b] = match.fighters;
  if (a.health === b.health) return null;
  return a.health > b.health ? a : b;
}

export function stepRoundFlow(match) {
  match.phaseFrames += 1;

  if (match.phase === PHASES.COUNTDOWN) {
    match.bannerText = match.phaseFrames < 50 ? `ROUND ${match.roundNumber}` : 'FIGHT!';
    if (match.phaseFrames >= 80) {
      match.phase = PHASES.FIGHTING;
      match.phaseFrames = 0;
      match.bannerText = '';
    }
    return;
  }

  if (match.phase === PHASES.FIGHTING) {
    match.framesLeft -= 1;
    const knockedOut = match.fighters.find((f) => f.health <= 0);
    if (knockedOut || match.framesLeft <= 0) {
      match.roundWinner = knockedOut
        ? match.fighters.find((f) => f !== knockedOut)
        : decideRoundWinner(match);
      if (match.roundWinner) match.roundWinner.roundWins += 1;
      match.phase = PHASES.ROUND_END;
      match.phaseFrames = 0;
      match.bannerText = knockedOut ? 'K.O.!' : 'TIME!';
    }
    return;
  }

  if (match.phase === PHASES.ROUND_END && match.phaseFrames >= 170) {
    const champion = match.fighters.find((f) => f.roundWins >= STAGE.roundsToWin);
    if (champion) {
      match.matchWinner = champion;
      match.phase = PHASES.MATCH_END;
      match.phaseFrames = 0;
      match.bannerText = '';
    } else {
      match.roundNumber += 1;
      beginCountdown(match);
    }
  }
}

export function secondsLeft(match) {
  return Math.max(0, Math.ceil(match.framesLeft / 60));
}
