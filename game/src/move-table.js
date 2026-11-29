// Move table for Ember Duel: every attack's reach, timing and payoff.
// Ranges are in stage pixels measured from the attacker's front edge;
// startup / active / recovery are in 60 fps frames. The HUD move panel
// prints these numbers so a screenshot shows the game's depth.

export const MOVE_TABLE = {
  light: {
    label: 'LIGHT',
    startup: 5,
    active: 4,
    recovery: 9,
    hitstun: 10,
    blockstun: 7,
    hitstop: 4,
    chip: 1,
    meterGain: 7,
  },
  heavy: {
    label: 'HEAVY',
    startup: 14,
    active: 5,
    recovery: 22,
    hitstun: 18,
    blockstun: 12,
    hitstop: 7,
    chip: 2,
    meterGain: 12,
  },
  special: {
    label: 'EMBER SHARD',
    startup: 12,
    active: 1,
    recovery: 20,
    hitstun: 14,
    blockstun: 10,
    hitstop: 5,
    chip: 2,
    meterGain: 0,
    meterCost: 30,
    projectileSpeed: 9,
    projectileDamage: 8,
  },
};

export const FIGHTER_PROFILES = {
  vela: {
    name: 'VELA',
    title: 'Rooftop Runner',
    walkSpeed: 5.4,
    jumpSpeed: 15.5,
    bodyWidth: 64,
    bodyHeight: 148,
    reach: { light: 92, heavy: 128 },
    damage: { light: 5, heavy: 11 },
    knockback: { light: 4, heavy: 10 },
  },
  bram: {
    name: 'BRAM',
    title: 'Kiln Warden',
    walkSpeed: 4.4,
    jumpSpeed: 14,
    bodyWidth: 78,
    bodyHeight: 158,
    reach: { light: 104, heavy: 144 },
    damage: { light: 6, heavy: 14 },
    knockback: { light: 5, heavy: 13 },
  },
};

export const STAGE = {
  width: 1280,
  height: 720,
  groundY: 606,
  leftWall: 36,
  rightWall: 1244,
  roundSeconds: 60,
  roundsToWin: 2,
  maxHealth: 100,
  maxMeter: 100,
};

export function moveTotalFrames(moveKey) {
  const move = MOVE_TABLE[moveKey];
  return move.startup + move.active + move.recovery;
}
