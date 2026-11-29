// Stage art: a quiet dusk rooftop that never fights the sprites.
// Flat shapes, low contrast, one warm sun and drifting ember motes.

import { STAGE } from './move-table.js';

const MOTES = [];
for (let i = 0; i < 26; i += 1) {
  MOTES.push({
    x: (i * 173) % STAGE.width,
    y: 90 + ((i * 97) % 380),
    drift: 0.3 + (i % 5) * 0.12,
    size: 1.6 + (i % 3),
  });
}

export function drawStage(ctx, frameCount) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE.groundY);
  sky.addColorStop(0, '#2b2a55');
  sky.addColorStop(0.55, '#5b3a63');
  sky.addColorStop(1, '#a85a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.width, STAGE.groundY);

  // Low sun, kept dim so fighters stay the brightest shapes.
  ctx.fillStyle = 'rgba(255, 190, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(640, 430, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 150, 0.35)';
  ctx.beginPath();
  ctx.arc(640, 430, 120, 0, Math.PI * 2);
  ctx.fill();

  // Distant rooftops, flat and dark.
  ctx.fillStyle = '#3a2c4e';
  ctx.fillRect(0, 452, 240, 154);
  ctx.fillRect(1020, 438, 260, 168);
  ctx.fillRect(300, 486, 150, 120);
  ctx.fillRect(830, 492, 140, 114);
  ctx.fillStyle = 'rgba(255, 205, 130, 0.55)';
  for (let i = 0; i < 12; i += 1) {
    ctx.fillRect(24 + i * 18, 478 + (i % 3) * 26, 7, 10);
    ctx.fillRect(1046 + i * 18, 466 + (i % 4) * 24, 7, 10);
  }

  // Drifting ember motes.
  ctx.fillStyle = 'rgba(255, 190, 110, 0.7)';
  for (const mote of MOTES) {
    const x = (mote.x + frameCount * mote.drift) % STAGE.width;
    const y = mote.y + Math.sin(frameCount / 30 + mote.x) * 6;
    ctx.beginPath();
    ctx.arc(x, y, mote.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rooftop floor with a clear fighting line.
  ctx.fillStyle = '#241c38';
  ctx.fillRect(0, STAGE.groundY, STAGE.width, STAGE.height - STAGE.groundY);
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(0, STAGE.groundY, STAGE.width, 6);
  ctx.fillStyle = 'rgba(255, 190, 120, 0.18)';
  for (let x = 60; x < STAGE.width; x += 120) {
    ctx.fillRect(x, STAGE.groundY + 26, 54, 4);
  }
  // Corner posts marking the walls.
  ctx.fillStyle = '#171126';
  ctx.fillRect(STAGE.leftWall - 14, STAGE.groundY - 120, 10, 120);
  ctx.fillRect(STAGE.rightWall + 4, STAGE.groundY - 120, 10, 120);
  ctx.fillStyle = '#ffb35c';
  ctx.beginPath();
  ctx.arc(STAGE.leftWall - 9, STAGE.groundY - 128, 6, 0, Math.PI * 2);
  ctx.arc(STAGE.rightWall + 9, STAGE.groundY - 128, 6, 0, Math.PI * 2);
  ctx.fill();
}
