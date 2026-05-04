'use strict';

class Boss {
  constructor(canvasW, hp, isFinal, assets) {
    this.canvasW = canvasW;
    this.assets = assets;
    this.isFinal = isFinal;

    const img = assets.images.boss;
    this.w = img.width;
    this.h = img.height;

    this.x = canvasW / 2;
    this.y = -this.h;
    this.centerX = canvasW / 2;
    this.settleY = 140;

    this.hp = hp;
    this.maxHp = hp;
    this.alive = true;
    this.entering = true;

    this.driftAngle = 0;
    this.fireTimer = 0.5;
    this.shotTimer = 1.5;
  }

  get phase() {
    return (this.isFinal && this.hp <= this.maxHp * 0.5) ? 2 : 1;
  }

  update(dt, px, py, enemyBullets) {
    if (!this.alive) return;

    if (this.entering) {
      this.y += 90 * dt;
      if (this.y >= this.settleY) {
        this.y = this.settleY;
        this.entering = false;
      }
      return;
    }

    const driftSpeed = this.phase === 2 ? 1.1 : 0.65;
    this.driftAngle += driftSpeed * dt;
    this.x = this.centerX + Math.sin(this.driftAngle) * 150;

    const fireInterval = this.phase === 2 ? 0.9 : 1.4;
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = fireInterval;
      const img = this.assets.images.laserRed;
      enemyBullets.push(new EnemyBullet(this.x - 22, this.y + this.h / 2, 0, 290, img));
      enemyBullets.push(new EnemyBullet(this.x + 22, this.y + this.h / 2, 0, 290, img));
    }

    if (this.isFinal && this.phase === 2) {
      this.shotTimer -= dt;
      if (this.shotTimer <= 0) {
        this.shotTimer = 2.0;
        const dx = px - this.x;
        const dy = py - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const spd = 230;
        const img = this.assets.images.shotBig;
        enemyBullets.push(new EnemyBullet(this.x, this.y + this.h / 2, (dx / dist) * spd, (dy / dist) * spd, img));
      }
    }
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp === 0) this.alive = false;
    return !this.alive;
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    if (!this.alive) return;

    ctx.drawImage(this.assets.images.boss, this.x - this.w / 2, this.y - this.h / 2);

    // HP bar
    const barW = 200, barH = 12;
    const barX = this.canvasW / 2 - barW / 2;
    const barY = 16;
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barW, barH);
    const pct = this.hp / this.maxHp;
    ctx.fillStyle = pct > 0.5 ? '#22dd22' : '#dd2222';
    ctx.fillRect(barX, barY, barW * pct, barH);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.font = '11px KenvectorFuture, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(this.isFinal ? 'FINAL BOSS' : 'BOSS', this.canvasW / 2, barY + barH + 14);
  }
}
