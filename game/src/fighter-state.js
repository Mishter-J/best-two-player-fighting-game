// Fighter state: creation, per-frame physics and attack bookkeeping.
// A fighter is a plain object; combat-resolution.js decides hits.

import { FIGHTER_PROFILES, MOVE_TABLE, STAGE, moveTotalFrames } from './move-table.js';

const GRAVITY = 0.85;
const DASH_SPEED = 13;
const DASH_FRAMES = 9;

export function createFighter(profileKey, side) {
  const profile = FIGHTER_PROFILES[profileKey];
  const startX = side === 'left' ? 360 : STAGE.width - 360;
  return {
    profileKey,
    profile,
    side,
    x: startX,
    y: STAGE.groundY - profile.bodyHeight,
    vx: 0,
    vy: 0,
    facing: side === 'left' ? 1 : -1,
    health: STAGE.maxHealth,
    meter: 0,
    state: 'idle',
    stateFrame: 0,
    attackKey: null,
    attackHasHit: false,
    dashFramesLeft: 0,
    dashDirection: 0,
    blocking: false,
    roundWins: 0,
    flashFrames: 0,
  };
}

export function resetFighterForRound(fighter) {
  const fresh = createFighter(fighter.profileKey, fighter.side);
  fresh.roundWins = fighter.roundWins;
  Object.assign(fighter, fresh);
}

export function isAirborne(fighter) {
  return fighter.y + fighter.profile.bodyHeight < STAGE.groundY - 0.5;
}

export function isBusy(fighter) {
  return fighter.state === 'attack' || fighter.state === 'hitstun' ||
    fighter.state === 'blockstun' || fighter.state === 'knocked';
}

export function startAttack(fighter, moveKey) {
  const move = MOVE_TABLE[moveKey];
  if (moveKey === 'special') {
    if (fighter.meter < move.meterCost) return false;
    fighter.meter -= move.meterCost;
  }
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  fighter.attackKey = moveKey;
  fighter.attackHasHit = false;
  fighter.blocking = false;
  return true;
}

export function attackPhase(fighter) {
  if (fighter.state !== 'attack') return 'none';
  const move = MOVE_TABLE[fighter.attackKey];
  if (fighter.stateFrame < move.startup) return 'startup';
  if (fighter.stateFrame < move.startup + move.active) return 'active';
  return 'recovery';
}

export function attackHitbox(fighter) {
  if (attackPhase(fighter) !== 'active' || fighter.attackKey === 'special') return null;
  const reach = fighter.profile.reach[fighter.attackKey];
  const front = fighter.facing === 1 ? fighter.x + fighter.profile.bodyWidth : fighter.x - reach;
  return {
    x: front,
    y: fighter.y + 34,
    width: reach,
    height: 84,
  };
}

export function bodyBox(fighter) {
  return {
    x: fighter.x,
    y: fighter.y,
    width: fighter.profile.bodyWidth,
    height: fighter.profile.bodyHeight,
  };
}

export function stepFighterPhysics(fighter, input, opponent) {
  fighter.stateFrame += 1;
  if (fighter.flashFrames > 0) fighter.flashFrames -= 1;

  if (fighter.state === 'attack' && fighter.stateFrame >= moveTotalFrames(fighter.attackKey)) {
    fighter.state = 'idle';
    fighter.stateFrame = 0;
    fighter.attackKey = null;
  }
  if ((fighter.state === 'hitstun' || fighter.state === 'blockstun') &&
      fighter.stateFrame >= fighter.stunFrames) {
    fighter.state = 'idle';
    fighter.stateFrame = 0;
  }

  fighter.facing = opponent.x >= fighter.x ? 1 : -1;
  fighter.blocking = false;

  if (!isBusy(fighter)) {
    const speed = fighter.profile.walkSpeed;
    if (input.block && !isAirborne(fighter)) {
      fighter.blocking = true;
      fighter.vx = 0;
    } else if (input.left) {
      fighter.vx = -speed;
    } else if (input.right) {
      fighter.vx = speed;
    } else {
      fighter.vx = 0;
    }
    if (input.jump && !isAirborne(fighter) && !fighter.blocking) {
      fighter.vy = -fighter.profile.jumpSpeed;
    }
    if (input.dash && fighter.dashFramesLeft === 0) {
      fighter.dashFramesLeft = DASH_FRAMES;
      fighter.dashDirection = input.dashDirection || fighter.facing;
    }
  }

  if (fighter.dashFramesLeft > 0) {
    fighter.vx = DASH_SPEED * fighter.dashDirection;
    fighter.dashFramesLeft -= 1;
  }

  fighter.vy += GRAVITY;
  fighter.x += fighter.vx;
  fighter.y += fighter.vy;

  const floorY = STAGE.groundY - fighter.profile.bodyHeight;
  if (fighter.y >= floorY) {
    fighter.y = floorY;
    fighter.vy = 0;
  }
  const minX = STAGE.leftWall;
  const maxX = STAGE.rightWall - fighter.profile.bodyWidth;
  if (fighter.x < minX) fighter.x = minX;
  if (fighter.x > maxX) fighter.x = maxX;
}

export function separateFighters(a, b) {
  const overlap = (a.x + a.profile.bodyWidth) - b.x;
  const overlapB = (b.x + b.profile.bodyWidth) - a.x;
  if (overlap > 0 && overlapB > 0 && !isAirborne(a) && !isAirborne(b)) {
    const push = Math.min(overlap, overlapB) / 2;
    if (a.x < b.x) {
      a.x -= push;
      b.x += push;
    } else {
      a.x += push;
      b.x -= push;
    }
  }
}
