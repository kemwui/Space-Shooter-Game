'use strict';

class Bullet {
  constructor(x, y, img, vx, vy) {
    this.x  = x;
    this.y  = y;
    this.img = img;
    this.w  = img.width;
    this.h  = img.height;
    this.vx = vx !== undefined ? vx : 0;
    this.vy = vy !== undefined ? vy : -600;
    this.active = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h < 0 || this.x < -30 || this.x > 510) this.active = false;
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.drawImage(this.img, this.x - this.w / 2, this.y - this.h / 2);
  }
}
