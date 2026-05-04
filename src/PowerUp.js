'use strict';

const POWERUP_IMG_KEYS = {
  speed:     'powerupBolt',
  rapidFire: 'powerupStar',
  shield:    'powerupShield',
  life:      'powerupLife',
};

class PowerUp {
  constructor(x, y, type, assets) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.img = assets.images[POWERUP_IMG_KEYS[type]];
    this.w = this.img.width;
    this.h = this.img.height;
    this.vy = 65;
    this.timer = 8;
    this.active = true;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.timer -= dt;
    if (this.timer <= 0 || this.y > 655) this.active = false;
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    // Blink when about to despawn.
    const alpha = this.timer < 2 ? 0.35 + 0.65 * (Math.sin(Date.now() / 75) * 0.5 + 0.5) : 1;
    ctx.globalAlpha = alpha;
    ctx.drawImage(this.img, this.x - this.w / 2, this.y - this.h / 2);
    ctx.globalAlpha = 1;
  }
}
