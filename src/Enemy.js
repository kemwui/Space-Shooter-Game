'use strict';

const ENEMY_BASE_HP  = { 1: 1, 2: 2, 3: 5, 4: 10 };
const ENEMY_FIRE_INT = { 2: 2.0, 3: 2.5, 4: 1.5 };
const SCORE_BY_TIER  = { 1: 50, 2: 100, 3: 200, 4: 400, ufo: 500 };

class Enemy {
  constructor(x, img, tier) {
    this.tier  = tier;
    this.img   = img;
    this.w     = img.width;
    this.h     = img.height;
    this.x     = x;
    this.y     = -this.h / 2;
    this.hp    = ENEMY_BASE_HP[tier] || 1;
    this.active = true;

    this.startX     = x;
    this.vx         = 0;
    this.driftAngle = Math.random() * Math.PI * 2;
    this.zigzagDir  = Math.random() > 0.5 ? 1 : -1;
    this.zigzagTimer = 0.7 + Math.random() * 0.6;
    this.fireTimer   = tier >= 2 && tier <= 4 ? 0.6 + Math.random() * 1.4 : -1;

    if (tier === 4) this.vx = (Math.random() > 0.5 ? 1 : -1) * 45;

    // UFO special setup
    if (tier === 'ufo') {
      this.vx  = Math.random() > 0.5 ? 190 : -190;
      this.x   = this.vx > 0 ? -this.w / 2 : 480 + this.w / 2;
      this.y   = 110 + Math.random() * 200;
      this.hp  = 2;
      this.ufoTimer = 4; // points bonus window
    }
  }

  get score() {
    if (this.tier === 'ufo') return this.ufoTimer > 0 ? 500 : 100;
    return SCORE_BY_TIER[this.tier] || 50;
  }

  update(dt, px, py, enemyBullets, laserImg) {
    switch (this.tier) {
      case 1:
        this.y += 120 * dt;
        break;

      case 2:
        this.zigzagTimer -= dt;
        if (this.zigzagTimer <= 0) {
          this.zigzagTimer = 0.7 + Math.random() * 0.6;
          this.zigzagDir = -this.zigzagDir;
        }
        this.x += this.zigzagDir * 80 * dt;
        this.y += 100 * dt;
        this.x = Math.max(this.w / 2, Math.min(480 - this.w / 2, this.x));
        break;

      case 3:
        this.driftAngle += 2.0 * dt;
        this.x = this.startX + Math.sin(this.driftAngle) * 80;
        this.y += 80 * dt;
        break;

      case 4:
        this.x += this.vx * dt;
        this.y += 60 * dt;
        if (this.x < this.w / 2 || this.x > 480 - this.w / 2) this.vx = -this.vx;
        break;

      case 'ufo':
        this.x += this.vx * dt;
        if (this.ufoTimer > 0) this.ufoTimer -= dt;
        if (this.x < -this.w || this.x > 480 + this.w) this.active = false;
        return;
    }

    if (this.y - this.h / 2 > 655) this.active = false;

    if (this.fireTimer >= 0) {
      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        const interval = ENEMY_FIRE_INT[this.tier] || 2;
        this.fireTimer = interval * (0.8 + Math.random() * 0.4);
        this._fire(px, py, enemyBullets, laserImg);
      }
    }
  }

  _fire(px, py, enemyBullets, laserImg) {
    if (this.tier === 2) {
      enemyBullets.push(new EnemyBullet(this.x, this.y + this.h / 2, 0, 250, laserImg));
    } else if (this.tier === 3) {
      for (let a = -0.25; a <= 0.26; a += 0.25) {
        const spd = 210;
        enemyBullets.push(new EnemyBullet(this.x, this.y + this.h / 2, Math.sin(a) * spd, Math.cos(a) * spd, laserImg));
      }
    } else if (this.tier === 4) {
      const dx = px - this.x, dy = py - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const spd = 270;
      enemyBullets.push(new EnemyBullet(this.x, this.y + this.h / 2, (dx / dist) * spd, (dy / dist) * spd, laserImg));
    }
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp === 0) this.active = false;
    return !this.active;
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.drawImage(this.img, this.x - this.w / 2, this.y - this.h / 2);
  }
}
