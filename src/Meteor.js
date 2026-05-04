'use strict';

class Meteor {
  constructor(x, size, assets) {
    this.assets = assets;
    this.active = true;
    this.size = size;
    const imgKey = size === 'large' ? 'meteorBig' : 'meteorSmall';
    this.img = assets.images[imgKey];
    this.w = this.img.width;
    this.h = this.img.height;
    this.x = x !== undefined ? x : this.w / 2 + Math.random() * (480 - this.w);
    this.y = -this.h / 2;
    this.vy = size === 'large' ? 55 + Math.random() * 35 : 90 + Math.random() * 50;
    this.vx = (Math.random() - 0.5) * 40;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 2.5;
    this.hp = size === 'large' ? 3 : 1;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.x += this.vx * dt;
    this.rotation += this.rotSpeed * dt;
    if (this.y - this.h / 2 > 660) this.active = false;
  }

  // Returns array of child meteors spawned on destruction (large → 2 small).
  takeDamage() {
    this.hp--;
    if (this.hp <= 0) {
      this.active = false;
      if (this.size === 'large') {
        const a = new Meteor(this.x - 18, 'small', this.assets);
        const b = new Meteor(this.x + 18, 'small', this.assets);
        a.y = this.y;
        b.y = this.y;
        return [a, b];
      }
    }
    return [];
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.drawImage(this.img, -this.w / 2, -this.h / 2);
    ctx.restore();
  }
}
