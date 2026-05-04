'use strict';

class Explosion {
  constructor(x, y, assets, scale = 1) {
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.frame = 0;
    this.timer = 0;
    this.done = false;
    this.frames = [];
    for (let i = 1; i <= 11; i++) {
      this.frames.push(assets.images[`boom${String(i).padStart(2, '0')}`]);
    }
  }

  update(dt) {
    this.timer += dt;
    const FRAME_DUR = 1 / 12;
    if (this.timer >= FRAME_DUR) {
      this.timer -= FRAME_DUR;
      this.frame++;
      if (this.frame >= this.frames.length) this.done = true;
    }
  }

  draw(ctx) {
    if (this.done) return;
    const img = this.frames[this.frame];
    const w = img.width * this.scale;
    const h = img.height * this.scale;
    ctx.drawImage(img, this.x - w / 2, this.y - h / 2, w, h);
  }
}
