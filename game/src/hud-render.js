// HUD rendering: health and meter bars, round pips, the match timer,
// the banner text and the always-visible move panel with ranges.

import { FIGHTER_PROFILES, MOVE_TABLE, STAGE, moveTotalFrames } from './move-table.js';
import { secondsLeft } from './round-flow.js';

export function movePanelLines() {
  const vela = FIGHTER_PROFILES.vela;
  const bram = FIGHTER_PROFILES.bram;
  return [
    `LIGHT  reach ${vela.reach.light}/${bram.reach.light} · ${moveTotalFrames('light')}f · dmg ${vela.damage.light}/${bram.damage.light}`,
    `HEAVY  reach ${vela.reach.heavy}/${bram.reach.heavy} · ${moveTotalFrames('heavy')}f · dmg ${vela.damage.heavy}/${bram.damage.heavy}`,
    `EMBER SHARD  projectile · ${moveTotalFrames('special')}f · dmg ${MOVE_TABLE.special.projectileDamage} · costs ${MOVE_TABLE.special.meterCost} meter`,
    'BLOCK cuts damage to chip · double-tap ←/→ to DASH',
  ];
}

function drawHealthBar(ctx, fighter, x, mirrored) {
  const width = 470;
  const height = 26;
  const ratio = fighter.health / STAGE.maxHealth;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.72)';
  ctx.fillRect(x - 4, 22, width + 8, height + 8);
  ctx.fillStyle = '#3d1530';
  ctx.fillRect(x, 26, width, height);
  const fill = width * ratio;
  ctx.fillStyle = ratio > 0.3 ? '#ffd166' : '#ff5d5d';
  ctx.fillRect(mirrored ? x + width - fill : x, 26, fill, height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = mirrored ? 'right' : 'left';
  ctx.fillText(`${fighter.profile.name} · ${fighter.profile.title}`, mirrored ? x + width : x, 74);
  // Meter bar under the health bar.
  const meterWidth = 300;
  const meterRatio = fighter.meter / STAGE.maxMeter;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.72)';
  ctx.fillRect(mirrored ? x + width - meterWidth - 3 : x - 3, 84, meterWidth + 6, 14);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(mirrored ? x + width - meterWidth : x, 87, meterWidth, 8);
  ctx.fillStyle = '#6ee7ff';
  const meterFill = meterWidth * meterRatio;
  ctx.fillRect(mirrored ? x + width - meterFill : x, 87, meterFill, 8);
  // Round pips.
  for (let i = 0; i < STAGE.roundsToWin; i += 1) {
    ctx.beginPath();
    const pipX = mirrored ? x + width - 14 - i * 26 : x + 14 + i * 26;
    ctx.arc(pipX, 116, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < fighter.roundWins ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.fill();
  }
}

export function drawHud(ctx, match) {
  const [p1, p2] = match.fighters;
  drawHealthBar(ctx, p1, 36, false);
  drawHealthBar(ctx, p2, STAGE.width - 36 - 470, true);

  // Timer in the middle.
  ctx.fillStyle = 'rgba(10, 8, 24, 0.78)';
  ctx.fillRect(STAGE.width / 2 - 52, 18, 104, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(secondsLeft(match)), STAGE.width / 2, 62);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(`ROUND ${match.roundNumber}`, STAGE.width / 2, 96);

  if (match.bannerText) {
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(10, 8, 24, 0.55)';
    ctx.fillText(match.bannerText, STAGE.width / 2 + 4, 334);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(match.bannerText, STAGE.width / 2, 330);
  }
}

export function drawMovePanel(ctx) {
  const lines = movePanelLines();
  const x = 36;
  const y = STAGE.height - 92;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.66)';
  ctx.fillRect(x - 10, y - 24, 560, 92);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MOVES — reach VELA/BRAM · total frames · damage', x, y);
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '15px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + 22 + i * 18);
  });
}

export function drawControlsPanel(ctx) {
  const x = STAGE.width - 36 - 430;
  const y = STAGE.height - 92;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.66)';
  ctx.fillRect(x - 10, y - 24, 440, 92);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CONTROLS — two players, one keyboard', x, y);
  ctx.fillStyle = '#f4f1ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('P1  A/D move · W jump · S block · F light · G heavy · H shard', x, y + 22);
  ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · , light · . heavy · / shard', x, y + 40);
  ctx.fillText('Esc/P pause · mouse for Start, Rematch and Pause buttons', x, y + 58);
}
