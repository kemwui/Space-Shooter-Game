'use strict';

class EnemyBullet {
  constructor(x, y, vx, vy, img) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.img = img;
    this.w = img.width;
    this.h = img.height;
    this.active = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y > 660 || this.y < -30 || this.x < -30 || this.x > 510) {
      this.active = false;
    }
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.drawImage(this.img, this.x - this.w / 2, this.y - this.h / 2);
  }
}
