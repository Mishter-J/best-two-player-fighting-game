// Fighter art: two original silhouettes drawn with canvas shapes.
// Vela is slim and hooded in teal; Bram is broad and plated in rust.
// Poses change with state so attacks, blocks and hits read at a glance.

import { attackPhase } from './fighter-state.js';

const PALETTES = {
  vela: {
    main: '#17b6a6',
    dark: '#0b6e66',
    light: '#8ff2e2',
    skin: '#f2c79b',
    accent: '#ffd166',
  },
  bram: {
    main: '#e0632f',
    dark: '#93380f',
    light: '#ffb08a',
    skin: '#c98a5e',
    accent: '#ffe9a8',
  },
};

function drawVela(ctx, fighter, bob) {
  const p = PALETTES.vela;
  const w = fighter.profile.bodyWidth;
  const h = fighter.profile.bodyHeight;
  const cx = w / 2;
  // Legs in a runner's stance.
  ctx.fillStyle = p.dark;
  ctx.fillRect(cx - 20, h - 52 + bob, 13, 48);
  ctx.fillRect(cx + 8, h - 52 - bob, 13, 48);
  // Slim torso with a belt.
  ctx.fillStyle = p.main;
  ctx.beginPath();
  ctx.moveTo(cx - 17, 46);
  ctx.lineTo(cx + 17, 46);
  ctx.lineTo(cx + 12, h - 46);
  ctx.lineTo(cx - 12, h - 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.accent;
  ctx.fillRect(cx - 14, h - 58, 28, 7);
  // Hood and face.
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.arc(cx, 30, 21, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(cx - 21, 28, 42, 16);
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(cx + 4 * fighter.facing, 34, 12, 0, Math.PI * 2);
  ctx.fill();
  // Scarf trailing behind.
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 8 * fighter.facing, 44);
  ctx.quadraticCurveTo(cx - 34 * fighter.facing, 52 + bob * 2, cx - 46 * fighter.facing, 66 + bob * 2);
  ctx.stroke();
}

function drawBram(ctx, fighter, bob) {
  const p = PALETTES.bram;
  const w = fighter.profile.bodyWidth;
  const h = fighter.profile.bodyHeight;
  const cx = w / 2;
  // Heavy legs.
  ctx.fillStyle = p.dark;
  ctx.fillRect(cx - 27, h - 50 + bob, 19, 47);
  ctx.fillRect(cx + 9, h - 50 - bob, 19, 47);
  // Broad plated torso.
  ctx.fillStyle = p.main;
  ctx.beginPath();
  ctx.moveTo(cx - 30, 48);
  ctx.lineTo(cx + 30, 48);
  ctx.lineTo(cx + 25, h - 44);
  ctx.lineTo(cx - 25, h - 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 22, 66, 44, 30);
  // Kiln shoulder pads.
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.arc(cx - 30, 50, 15, 0, Math.PI * 2);
  ctx.arc(cx + 30, 50, 15, 0, Math.PI * 2);
  ctx.fill();
  // Head with a topknot.
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(cx, 32, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.dark;
  ctx.fillRect(cx - 4, 8, 8, 12);
  ctx.fillStyle = p.accent;
  ctx.fillRect(cx - 15, 40, 30, 5);
}

function drawArms(ctx, fighter) {
  const p = PALETTES[fighter.profileKey];
  const w = fighter.profile.bodyWidth;
  const cx = w / 2;
  const f = fighter.facing;
  const phase = attackPhase(fighter);
  ctx.strokeStyle = p.main;
  ctx.lineCap = 'round';

  if (fighter.blocking || fighter.state === 'blockstun') {
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx, 58);
    ctx.lineTo(cx + 22 * f, 84);
    ctx.moveTo(cx, 58);
    ctx.lineTo(cx + 22 * f, 52);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 30 * f, 68, 26, -1.1, 1.1, f < 0);
    ctx.stroke();
    return;
  }

  if (phase === 'active' || phase === 'startup') {
    const reach = fighter.profile.reach[fighter.attackKey] || 60;
    const ext = phase === 'active' ? reach : reach * 0.35;
    ctx.lineWidth = fighter.attackKey === 'heavy' ? 15 : 10;
    ctx.beginPath();
    ctx.moveTo(cx, 60);
    ctx.lineTo(cx + (w / 2 + ext * 0.72) * f, fighter.attackKey === 'heavy' ? 52 : 66);
    ctx.stroke();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(cx + (w / 2 + ext * 0.78) * f, fighter.attackKey === 'heavy' ? 52 : 66, 9, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (fighter.state === 'hitstun') {
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx, 60);
    ctx.lineTo(cx - 26 * f, 38);
    ctx.moveTo(cx, 60);
    ctx.lineTo(cx - 20 * f, 92);
    ctx.stroke();
    return;
  }

  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, 60);
  ctx.lineTo(cx + 24 * f, 76);
  ctx.moveTo(cx, 60);
  ctx.lineTo(cx - 18 * f, 88);
  ctx.stroke();
}

export function drawFighter(ctx, fighter, frameCount) {
  const bob = Math.sin(frameCount / 9 + (fighter.side === 'left' ? 0 : 2)) * 2;
  ctx.save();
  // Scale about the feet so fighters read large on the stage.
  ctx.translate(fighter.x + fighter.profile.bodyWidth / 2, fighter.y + fighter.profile.bodyHeight);
  ctx.scale(1.32, 1.32);
  ctx.translate(-fighter.profile.bodyWidth / 2, -fighter.profile.bodyHeight);
  // Ground shadow.
  ctx.fillStyle = 'rgba(10, 8, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(fighter.profile.bodyWidth / 2, fighter.profile.bodyHeight + 8, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (fighter.profileKey === 'vela') drawVela(ctx, fighter, bob);
  else drawBram(ctx, fighter, bob);
  drawArms(ctx, fighter);
  if (fighter.flashFrames > 0) {
    const glow = ctx.createRadialGradient(
      fighter.profile.bodyWidth / 2,
      fighter.profile.bodyHeight / 2,
      4,
      fighter.profile.bodyWidth / 2,
      fighter.profile.bodyHeight / 2,
      fighter.profile.bodyHeight / 2,
    );
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(
      fighter.profile.bodyWidth / 2,
      fighter.profile.bodyHeight / 2,
      fighter.profile.bodyWidth / 2,
      fighter.profile.bodyHeight / 2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

export function drawSparks(ctx, sparks) {
  for (const spark of sparks) {
    const alpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = spark.blocked
      ? `rgba(160, 220, 255, ${alpha})`
      : `rgba(255, 214, 90, ${alpha})`;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spark.blocked
      ? `rgba(200, 235, 255, ${alpha})`
      : `rgba(255, 150, 60, ${alpha})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(spark.x, spark.y);
    ctx.lineTo(spark.x - spark.vx * 2.4, spark.y - spark.vy * 2.4);
    ctx.stroke();
  }
}

export function drawProjectiles(ctx, projectiles) {
  for (const shot of projectiles) {
    const gradient = ctx.createRadialGradient(shot.x + 11, shot.y + 7, 2, shot.x + 11, shot.y + 7, 16);
    gradient.addColorStop(0, '#fff3b0');
    gradient.addColorStop(0.55, '#ff9f43');
    gradient.addColorStop(1, 'rgba(230, 80, 30, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(shot.x + 11, shot.y + 7, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}
