// Combat resolution: hit tests, blocking, hitstop, knockback, sparks
// and the ember-shard projectile. Pure rules — drawing lives elsewhere.

import { MOVE_TABLE, STAGE } from './move-table.js';
import { attackHitbox, bodyBox } from './fighter-state.js';

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createCombatState() {
  return {
    hitstopFrames: 0,
    sparks: [],
    projectiles: [],
    lastEvent: null,
    rngState: 987654321,
  };
}

function nextRandom(combat) {
  combat.rngState = (combat.rngState * 1103515245 + 12345) % 2147483648;
  return combat.rngState / 2147483648;
}

export function spawnHitSparks(combat, x, y, blocked) {
  const count = blocked ? 10 : 18;
  for (let i = 0; i < count; i += 1) {
    const angle = nextRandom(combat) * Math.PI * 2;
    const speed = 2 + nextRandom(combat) * 6;
    combat.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 18 + Math.floor(nextRandom(combat) * 12),
      maxLife: 30,
      blocked,
    });
  }
}

export function stepSparks(combat) {
  for (const spark of combat.sparks) {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.25;
    spark.life -= 1;
  }
  combat.sparks = combat.sparks.filter((spark) => spark.life > 0);
}

function applyHit(combat, attacker, defender, moveKey, damage, knockback) {
  const move = MOVE_TABLE[moveKey];
  const blocked = defender.blocking && defender.state !== 'hitstun';
  const contactX = defender.x + defender.profile.bodyWidth / 2;
  const contactY = defender.y + 60;

  if (blocked) {
    defender.health = Math.max(0, defender.health - move.chip);
    defender.state = 'blockstun';
    defender.stunFrames = move.blockstun;
    defender.stateFrame = 0;
    defender.vx = knockback * 0.4 * attacker.facing;
    combat.lastEvent = { kind: 'block', moveKey, by: attacker.profile.name };
  } else {
    defender.health = Math.max(0, defender.health - damage);
    defender.state = 'hitstun';
    defender.stunFrames = move.hitstun;
    defender.stateFrame = 0;
    defender.flashFrames = 5;
    defender.vx = knockback * attacker.facing;
    attacker.meter = Math.min(STAGE.maxMeter, attacker.meter + move.meterGain);
    defender.meter = Math.min(STAGE.maxMeter, defender.meter + 5);
    combat.lastEvent = { kind: 'hit', moveKey, by: attacker.profile.name };
  }
  combat.hitstopFrames = move.hitstop;
  spawnHitSparks(combat, contactX, contactY, blocked);
  return blocked ? 'blocked' : 'hit';
}

export function resolveMeleeHits(combat, fighters) {
  for (const attacker of fighters) {
    const defender = fighters.find((f) => f !== attacker);
    const hitbox = attackHitbox(attacker);
    if (!hitbox || attacker.attackHasHit) continue;
    if (boxesOverlap(hitbox, bodyBox(defender))) {
      attacker.attackHasHit = true;
      const moveKey = attacker.attackKey;
      applyHit(
        combat,
        attacker,
        defender,
        moveKey,
        attacker.profile.damage[moveKey],
        attacker.profile.knockback[moveKey],
      );
    }
  }
}

export function launchProjectileIfReady(combat, fighter) {
  if (fighter.state !== 'attack' || fighter.attackKey !== 'special') return;
  const move = MOVE_TABLE.special;
  if (fighter.stateFrame !== move.startup || fighter.attackHasHit) return;
  fighter.attackHasHit = true;
  combat.projectiles.push({
    x: fighter.facing === 1 ? fighter.x + fighter.profile.bodyWidth + 6 : fighter.x - 22,
    y: fighter.y + 52,
    vx: move.projectileSpeed * fighter.facing,
    owner: fighter,
    life: 90,
  });
  combat.lastEvent = { kind: 'projectile', moveKey: 'special', by: fighter.profile.name };
}

export function stepProjectiles(combat, fighters) {
  const survivors = [];
  for (const shot of combat.projectiles) {
    shot.x += shot.vx;
    shot.life -= 1;
    const defender = fighters.find((f) => f !== shot.owner);
    const shotBox = { x: shot.x, y: shot.y, width: 22, height: 14 };
    let consumed = false;
    if (boxesOverlap(shotBox, bodyBox(defender))) {
      applyHit(combat, shot.owner, defender, 'special', MOVE_TABLE.special.projectileDamage, 7);
      consumed = true;
    }
    if (!consumed && shot.life > 0 && shot.x > -30 && shot.x < STAGE.width + 30) {
      survivors.push(shot);
    }
  }
  combat.projectiles = survivors;
}
