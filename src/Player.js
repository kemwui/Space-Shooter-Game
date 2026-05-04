'use strict';

class Player {
  constructor(x, y, assets, canvasW, canvasH) {
    this.x = x;
    this.y = y;
    this.assets = assets;
    this.canvasW = canvasW;
    this.canvasH = canvasH;

    const img = assets.images.playerShip;
    this.w = img.width;
    this.h = img.height;

    this.hp     = 100;
    this.maxHp  = 100;
    this.alive  = true;
    this.respawning  = false;
    this.respawnTimer = 0;

    this.shootTimer    = 0;
    this.shootInterval = 0.4;
    this.flameFrame    = 0;
    this.flameTimer    = 0;

    // Power-up state
    this.speedTimer     = 0;
    this.rapidFireTimer = 0;
    this.shieldHp       = 0;
  }

  // Returns 0 (no fire), 1 (single), or 3 (rapid-fire spread).
  update(dt, keys) {
    if (this.respawning) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.respawning = false;
        this.alive      = true;
        this.hp         = this.maxHp;
        this.x          = this.canvasW / 2;
        this.y          = this.canvasH - 80;
      }
      return 0;
    }
    if (!this.alive) return 0;

    // Power-up timers
    if (this.speedTimer     > 0) this.speedTimer     -= dt;
    if (this.rapidFireTimer > 0) this.rapidFireTimer -= dt;

    const baseSpd = 280;
    const spd = (this.speedTimer > 0 ? baseSpd * 1.4 : baseSpd) * dt;

    if (keys['ArrowLeft'] || keys['a']) this.x -= spd;
    if (keys['ArrowRight'] || keys['d']) this.x += spd;
    if (keys['ArrowUp']   || keys['w']) this.y -= spd;
    if (keys['ArrowDown'] || keys['s']) this.y += spd;

    this.x = Math.max(this.w / 2, Math.min(this.canvasW - this.w / 2, this.x));
    this.y = Math.max(this.h / 2, Math.min(this.canvasH - this.h / 2, this.y));

    this.flameTimer += dt;
    if (this.flameTimer >= 1 / 12) {
      this.flameTimer -= 1 / 12;
      this.flameFrame = (this.flameFrame + 1) % 6;
    }

    const interval = this.rapidFireTimer > 0 ? 0.15 : 0.4;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = interval;
      return this.rapidFireTimer > 0 ? 3 : 1;
    }
    return 0;
  }

  // Returns true if this damage kills the player.
  takeDamage(amount) {
    if (!this.alive) return false;
    if (this.shieldHp > 0) {
      this.shieldHp--;
      return false;
    }
    this.hp = Math.max(0, this.hp - amount);
    return this.hp === 0;
  }

  // Returns 'life' if power-up grants a life (main.js handles it), else null.
  applyPowerUp(type) {
    if (type === 'speed')     { this.speedTimer     = 8; return null; }
    if (type === 'rapidFire') { this.rapidFireTimer = 8; return null; }
    if (type === 'shield')    { this.shieldHp       = 1; return null; }
    if (type === 'life')      return 'life';
    return null;
  }

  startRespawn() {
    this.alive      = false;
    this.respawning = true;
    this.respawnTimer = 1.5;
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    if (!this.alive) return;

    const flame = this.assets.images[`flame${this.flameFrame}`];
    ctx.drawImage(flame, this.x - flame.width / 2, this.y + this.h / 2 - 8);

    ctx.drawImage(this.assets.images.playerShip, this.x - this.w / 2, this.y - this.h / 2);

    const pct = this.hp / this.maxHp;
    if (pct <= 0.33) {
      ctx.drawImage(this.assets.images.playerDmg2, this.x - this.w / 2, this.y - this.h / 2);
    } else if (pct <= 0.66) {
      ctx.drawImage(this.assets.images.playerDmg1, this.x - this.w / 2, this.y - this.h / 2);
    }

    if (this.shieldHp > 0) {
      const s = this.assets.images.shieldEffect;
      ctx.globalAlpha = 0.75;
      ctx.drawImage(s, this.x - s.width / 2, this.y - s.height / 2);
      ctx.globalAlpha = 1;
    }
  }
}
