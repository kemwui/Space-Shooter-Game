'use strict';

class HUD {
  constructor(assets) {
    this.assets = assets;
  }

  draw(ctx, score, lives, canvasW, canvasH, opts = {}) {
    const { stage = 1, killCount = 0, killQuota = 0, shieldHp = 0, speedTimer = 0, rapidFireTimer = 0 } = opts;
    const lifeImg = this.assets.images.playerLife;
    const pad = 10;

    // Life icons
    for (let i = 0; i < Math.max(0, lives); i++) {
      ctx.drawImage(lifeImg, pad + i * (lifeImg.width + 4), pad);
    }

    // Score
    ctx.font = '20px KenvectorFuture, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(score.toString(), canvasW - pad, pad + 20);

    // Stage / kill counter
    ctx.font = '12px KenvectorFuture, sans-serif';
    ctx.fillStyle = '#aaaaaa';
    ctx.textAlign = 'center';
    ctx.fillText(`STAGE ${stage}   ${killCount} / ${killQuota}`, canvasW / 2, pad + 14);

    // Active power-up indicators (bottom-left)
    ctx.textAlign = 'left';
    ctx.font = '11px KenvectorFuture, sans-serif';
    let bx = pad;
    const by = canvasH - pad;
    if (shieldHp > 0) {
      ctx.fillStyle = '#44aaff';
      ctx.fillText('SHIELD', bx, by);
      bx += 55;
    }
    if (speedTimer > 0) {
      ctx.fillStyle = '#ffbb22';
      ctx.fillText(`SPEED ${Math.ceil(speedTimer)}s`, bx, by);
      bx += 65;
    }
    if (rapidFireTimer > 0) {
      ctx.fillStyle = '#ff6622';
      ctx.fillText(`RAPID ${Math.ceil(rapidFireTimer)}s`, bx, by);
    }
  }
}
