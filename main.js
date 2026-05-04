'use strict';

// ── Constants ─────────────────────────────────────────────────────────────────
const CANVAS_W = 480;
const CANVAS_H = 640;

const STAGE_CONFIG = {
  1: { kills: 20, bgKey: 'bgDarkPurple', bossHp: 80,  finalBoss: false, hasMeteors: false, hasUfo: false },
  2: { kills: 30, bgKey: 'bgBlue',       bossHp: 0,   finalBoss: false, hasMeteors: false, hasUfo: true  },
  3: { kills: 40, bgKey: 'bgBlack',      bossHp: 200, finalBoss: true,  hasMeteors: true,  hasUfo: false },
};

// Enemy spawn weights per stage: { tier: weight }
const STAGE_TIERS = {
  1: { 1: 1.0 },
  2: { 1: 0.6, 2: 0.4 },
  3: { 1: 0.2, 2: 0.3, 3: 0.3, 4: 0.2 },
};

const SPAWN_INTERVAL      = { 1: 1.0,  2: 0.9,  3: 0.8 };
const MAX_ENEMIES_SCREEN  = { 1: 6,    2: 7,    3: 8   };
const POWERUP_TYPES = ['speed', 'rapidFire', 'shield', 'life'];
const POWERUP_WEIGHTS     = [0.35, 0.30, 0.25, 0.10];

// ── Canvas & input ────────────────────────────────────────────────────────────
const canvas = document.getElementById('game');
const ctx    = canvas.getContext('2d');

function resize() {
  const s = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width  = `${CANVAS_W * s}px`;
  canvas.style.height = `${CANVAS_H * s}px`;
}
window.addEventListener('resize', resize);
resize();

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key] = false; });

canvas.addEventListener('click', e => {
  const r  = canvas.getBoundingClientRect();
  const cx = (e.clientX - r.left) * (CANVAS_W / r.width);
  const cy = (e.clientY - r.top)  * (CANVAS_H / r.height);
  handleClick(cx, cy);
});

// ── Game state ────────────────────────────────────────────────────────────────
let assets, player, hud;
let gameState    = 'loading';  // loading|title|playing|boss|stageClear|gameover|victory
let currentStage = 1;
let score        = 0;
let lives        = 3;
let killCount    = 0;
let killQuota    = 0;
let bgScrollY    = 0;
let lastTime     = 0;

let enemies      = [];
let bullets      = [];
let enemyBullets = [];
let explosions   = [];
let meteors      = [];
let powerUps     = [];
let boss         = null;

let enemySpawnTimer = 0;
let meteorTimer     = 0;
let ufoSpawned      = false;
let ufoTimer        = 10;

let stageClearTimer = 0;
let stageClearMsg   = '';

// ── Utility ───────────────────────────────────────────────────────────────────
function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

function playSFX(sfx) {
  if (!sfx) return;
  try { sfx.cloneNode().play().catch(() => {}); } catch (_) {}
}

function pickPowerUpType() {
  let r = Math.random();
  for (let i = 0; i < POWERUP_TYPES.length; i++) {
    r -= POWERUP_WEIGHTS[i];
    if (r <= 0) return POWERUP_TYPES[i];
  }
  return POWERUP_TYPES[0];
}

// ── Spawn helpers ─────────────────────────────────────────────────────────────
function spawnEnemy() {
  const weights = STAGE_TIERS[currentStage];
  let r = Math.random();
  let chosenTier = 1;
  for (const [t, w] of Object.entries(weights)) {
    r -= w;
    if (r <= 0) { chosenTier = parseInt(t); break; }
    chosenTier = parseInt(t);
  }
  const imgKeys = { 1: 'enemyBlack1', 2: 'enemyBlue2', 3: 'enemyGreen4', 4: 'enemyRed5' };
  const img = assets.images[imgKeys[chosenTier]];
  const x   = img.width / 2 + Math.random() * (CANVAS_W - img.width);
  enemies.push(new Enemy(x, img, chosenTier));
}

function spawnUFO() {
  const img = assets.images.ufoBlue;
  enemies.push(new Enemy(0, img, 'ufo'));
}

function spawnMeteor() {
  const size = Math.random() < 0.55 ? 'large' : 'small';
  meteors.push(new Meteor(undefined, size, assets));
}

// ── Stage management ──────────────────────────────────────────────────────────
function startStage(n) {
  currentStage = n;
  const cfg    = STAGE_CONFIG[n];
  killCount    = 0;
  killQuota    = cfg.kills;

  enemies      = [];
  bullets      = [];
  enemyBullets = [];
  explosions   = [];
  meteors      = [];
  powerUps     = [];
  boss         = null;
  enemySpawnTimer = 0;
  meteorTimer     = 0;
  ufoSpawned      = false;
  ufoTimer        = 10;
  bgScrollY       = 0;

  gameState = 'playing';
}

function resetGame() {
  score  = 0;
  lives  = 3;
  player = new Player(CANVAS_W / 2, CANVAS_H - 80, assets, CANVAS_W, CANVAS_H);
  startStage(1);
}

function startBoss() {
  const cfg = STAGE_CONFIG[currentStage];
  boss = new Boss(CANVAS_W, cfg.bossHp, cfg.finalBoss, assets);
  enemies      = [];
  enemyBullets = [];
  gameState    = 'boss';
}

function onKillQuotaMet() {
  const cfg = STAGE_CONFIG[currentStage];
  if (cfg.bossHp > 0) {
    startBoss();
  } else {
    enterStageClear();
  }
}

function enterStageClear() {
  stageClearTimer = 2.0;
  stageClearMsg   = `STAGE  ${currentStage}  CLEAR!`;
  gameState       = 'stageClear';
}

function handleKill(enemy) {
  score += enemy.score;
  if (Math.random() < 0.20) {
    powerUps.push(new PowerUp(enemy.x, enemy.y, pickPowerUpType(), assets));
    playSFX(assets.audio.powerup);
  }
  if (enemy.tier !== 'ufo') {
    killCount++;
    if (killCount >= killQuota && (gameState === 'playing')) {
      onKillQuotaMet();
    }
  }
  explosions.push(new Explosion(enemy.x, enemy.y, assets, enemy.tier === 4 ? 0.7 : 0.5));
}

function handlePlayerDeath() {
  explosions.push(new Explosion(player.x, player.y, assets, 0.9));
  lives--;
  if (lives <= 0) {
    gameState = 'gameover';
  } else {
    player.startRespawn();
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function updateBg(dt) {
  const bgKey = STAGE_CONFIG[currentStage]?.bgKey ?? 'bgDarkPurple';
  const bgH   = assets.images[bgKey].height;
  bgScrollY   = (bgScrollY + 60 * dt) % bgH;
}

function updatePlaying(dt) {
  updateBg(dt);

  const shots = player.update(dt, keys);
  if (shots && player.alive) {
    const img = assets.images.laserBlue;
    if (shots === 3) {
      bullets.push(new Bullet(player.x,      player.y - player.h / 2, img,   0, -600));
      bullets.push(new Bullet(player.x,      player.y - player.h / 2, img, -90, -570));
      bullets.push(new Bullet(player.x,      player.y - player.h / 2, img,  90, -570));
    } else {
      bullets.push(new Bullet(player.x, player.y - player.h / 2, img));
    }
    playSFX(assets.audio.laserFire);
  }

  const cfg = STAGE_CONFIG[currentStage];
  const maxE = MAX_ENEMIES_SCREEN[currentStage];

  // Enemy spawn
  if (enemies.length < maxE) {
    enemySpawnTimer -= dt;
    if (enemySpawnTimer <= 0) {
      enemySpawnTimer = SPAWN_INTERVAL[currentStage];
      spawnEnemy();
    }
  }

  // UFO spawn
  if (cfg.hasUfo && !ufoSpawned) {
    ufoTimer -= dt;
    if (ufoTimer <= 0) { spawnUFO(); ufoSpawned = true; }
  }

  // Meteor spawn
  if (cfg.hasMeteors) {
    meteorTimer -= dt;
    if (meteorTimer <= 0) {
      meteorTimer = 3.0 + Math.random() * 2;
      if (meteors.length < 5) spawnMeteor();
    }
  }

  enemies.forEach(e => e.update(dt, player.x, player.y, enemyBullets, assets.images.laserRed));
  enemies      = enemies.filter(e => e.active);

  bullets.forEach(b => b.update(dt));
  bullets      = bullets.filter(b => b.active);

  enemyBullets.forEach(b => b.update(dt));
  enemyBullets = enemyBullets.filter(b => b.active);

  meteors.forEach(m => m.update(dt));
  meteors      = meteors.filter(m => m.active);

  powerUps.forEach(p => p.update(dt));
  powerUps     = powerUps.filter(p => p.active);

  explosions.forEach(ex => ex.update(dt));
  explosions   = explosions.filter(ex => !ex.done);

  resolveCollisions();
}

function updateBoss(dt) {
  updateBg(dt);

  const shots = player.update(dt, keys);
  if (shots && player.alive) {
    const img = assets.images.laserBlue;
    if (shots === 3) {
      bullets.push(new Bullet(player.x, player.y - player.h / 2, img,   0, -600));
      bullets.push(new Bullet(player.x, player.y - player.h / 2, img, -90, -570));
      bullets.push(new Bullet(player.x, player.y - player.h / 2, img,  90, -570));
    } else {
      bullets.push(new Bullet(player.x, player.y - player.h / 2, img));
    }
    playSFX(assets.audio.laserFire);
  }

  boss.update(dt, player.x, player.y, enemyBullets);

  bullets.forEach(b => b.update(dt));
  bullets      = bullets.filter(b => b.active);

  enemyBullets.forEach(b => b.update(dt));
  enemyBullets = enemyBullets.filter(b => b.active);

  explosions.forEach(ex => ex.update(dt));
  explosions   = explosions.filter(ex => !ex.done);

  resolveBossCollisions();
}

function updateStageClear(dt) {
  updateBg(dt);
  explosions.forEach(ex => ex.update(dt));
  explosions = explosions.filter(ex => !ex.done);

  stageClearTimer -= dt;
  if (stageClearTimer <= 0) {
    if (currentStage < 3) {
      startStage(currentStage + 1);
    } else {
      gameState = 'victory';
    }
  }
}

// ── Collision detection ───────────────────────────────────────────────────────
function resolveCollisions() {
  // Player bullets vs enemies
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (!b.active) continue;
    const bb = b.getBounds();
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (!e.active) continue;
      if (overlaps(bb, e.getBounds())) {
        b.active = false;
        if (e.takeDamage(1)) handleKill(e);
        break;
      }
    }
  }

  // Player bullets vs meteors
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (!b.active) continue;
    const bb = b.getBounds();
    for (let j = meteors.length - 1; j >= 0; j--) {
      const m = meteors[j];
      if (!m.active) continue;
      if (overlaps(bb, m.getBounds())) {
        b.active = false;
        score   += m.size === 'large' ? 10 : 5;
        const children = m.takeDamage();
        meteors.push(...children);
        if (!m.active) explosions.push(new Explosion(m.x, m.y, assets, 0.4));
        break;
      }
    }
  }

  if (!player.alive) return;
  const pb = player.getBounds();

  // Enemies vs player
  for (let j = enemies.length - 1; j >= 0; j--) {
    const e = enemies[j];
    if (!e.active) continue;
    if (overlaps(pb, e.getBounds())) {
      e.active = false;
      explosions.push(new Explosion(e.x, e.y, assets, 0.5));
      if (player.takeDamage(34)) handlePlayerDeath();
      break;
    }
  }

  // Enemy bullets vs player
  for (let j = enemyBullets.length - 1; j >= 0; j--) {
    const b = enemyBullets[j];
    if (!b.active) continue;
    if (overlaps(pb, b.getBounds())) {
      b.active = false;
      if (player.takeDamage(34)) { handlePlayerDeath(); break; }
    }
  }

  // Meteors vs player
  for (let j = meteors.length - 1; j >= 0; j--) {
    const m = meteors[j];
    if (!m.active) continue;
    if (overlaps(pb, m.getBounds())) {
      m.active = false;
      explosions.push(new Explosion(m.x, m.y, assets, 0.4));
      if (player.takeDamage(34)) { handlePlayerDeath(); break; }
    }
  }

  // Power-ups vs player
  for (let j = powerUps.length - 1; j >= 0; j--) {
    const p = powerUps[j];
    if (!p.active) continue;
    if (overlaps(pb, p.getBounds())) {
      p.active = false;
      const result = player.applyPowerUp(p.type);
      if (result === 'life') lives = Math.min(lives + 1, 5);
      playSFX(assets.audio.powerup);
    }
  }
}

function resolveBossCollisions() {
  // Player bullets vs boss
  if (boss && boss.alive && !boss.entering) {
    const bb2 = boss.getBounds();
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (!b.active) continue;
      if (overlaps(b.getBounds(), bb2)) {
        b.active = false;
        if (boss.takeDamage(1)) {
          score += boss.isFinal ? 5000 : 2000;
          explosions.push(new Explosion(boss.x, boss.y, assets, 1.2));
          enterStageClear();
        }
      }
    }
  }

  if (!player.alive) return;
  const pb = player.getBounds();

  // Enemy bullets vs player (boss fires these)
  for (let j = enemyBullets.length - 1; j >= 0; j--) {
    const b = enemyBullets[j];
    if (!b.active) continue;
    if (overlaps(pb, b.getBounds())) {
      b.active = false;
      if (player.takeDamage(34)) { handlePlayerDeath(); break; }
    }
  }

  // Power-ups vs player (carry-overs from stage)
  for (let j = powerUps.length - 1; j >= 0; j--) {
    const p = powerUps[j];
    if (!p.active) continue;
    if (overlaps(pb, p.getBounds())) {
      p.active = false;
      const result = player.applyPowerUp(p.type);
      if (result === 'life') lives = Math.min(lives + 1, 5);
    }
  }
}

// ── Click handling ────────────────────────────────────────────────────────────
function handleClick(cx, cy) {
  if (gameState === 'title') {
    // Any click on the title screen starts the game.
    resetGame();
  } else if (gameState === 'gameover' || gameState === 'victory') {
    gameState = 'title';
  }
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawBackground() {
  const bgKey = STAGE_CONFIG[currentStage]?.bgKey ?? 'bgDarkPurple';
  const bg    = assets.images[bgKey];
  const bgW   = bg.width;
  const bgH   = bg.height;
  const startY = (bgScrollY % bgH) - bgH;
  for (let y = startY; y < CANVAS_H; y += bgH) {
    for (let x = 0; x < CANVAS_W; x += bgW) {
      ctx.drawImage(bg, x, y);
    }
  }
}

function drawEntities() {
  meteors.forEach(m => m.draw(ctx));
  powerUps.forEach(p => p.draw(ctx));
  enemies.forEach(e => e.draw(ctx));
  if (boss) boss.draw(ctx);
  bullets.forEach(b => b.draw(ctx));
  enemyBullets.forEach(b => b.draw(ctx));
  player.draw(ctx);
  explosions.forEach(ex => ex.draw(ctx));
}

function drawHUD() {
  hud.draw(ctx, score, lives, CANVAS_W, CANVAS_H, {
    stage:          currentStage,
    killCount:      killCount,
    killQuota:      killQuota,
    shieldHp:       player.shieldHp,
    speedTimer:     player.speedTimer,
    rapidFireTimer: player.rapidFireTimer,
  });
}

function drawTitle() {
  const img    = assets.images.titleScreen;
  const scale  = CANVAS_W / img.width;
  const dstH   = img.height * scale;
  const dstY   = (CANVAS_H - dstH) / 2;
  ctx.drawImage(img, 0, dstY, CANVAS_W, dstH);

  // START button
  const bw = 160, bh = 46, bx = (CANVAS_W - bw) / 2, by = CANVAS_H - 72;
  ctx.fillStyle = 'rgba(0,80,200,0.88)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#88bbff';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.font = '22px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('START', CANVAS_W / 2, by + 31);
}

function drawGameOver() {
  const img   = assets.images.gameOver;
  const scale = CANVAS_W / img.width;
  const dstH  = img.height * scale;
  const dstY  = (CANVAS_H - dstH) / 2 - 40;
  ctx.drawImage(img, 0, dstY, CANVAS_W, dstH);

  ctx.font = '20px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(`Final Score: ${score}`, CANVAS_W / 2, dstY + dstH + 28);

  ctx.font = '14px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#aaa';
  ctx.fillText('Click anywhere to return to title', CANVAS_W / 2, dstY + dstH + 60);
}

function drawVictory() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.textAlign = 'center';

  ctx.font = 'bold 54px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#ffdd44';
  ctx.fillText('YOU WIN!', CANVAS_W / 2, 220);

  ctx.font = '24px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Score: ${score}`, CANVAS_W / 2, 290);

  ctx.font = '16px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText('Click anywhere to play again', CANVAS_W / 2, 370);
}

function drawStageClear() {
  // Semi-transparent banner over the frozen game.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, CANVAS_H / 2 - 50, CANVAS_W, 100);
  ctx.font = 'bold 36px KenvectorFuture, sans-serif';
  ctx.fillStyle = '#ffdd44';
  ctx.textAlign = 'center';
  ctx.fillText(stageClearMsg, CANVAS_W / 2, CANVAS_H / 2 + 14);
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (gameState === 'title') { drawTitle(); return; }
  if (gameState === 'gameover') { drawBackground(); drawEntities(); drawHUD(); drawGameOver(); return; }
  if (gameState === 'victory') { drawVictory(); return; }

  drawBackground();
  drawEntities();
  drawHUD();
  if (gameState === 'stageClear') drawStageClear();
}

// ── Game loop ─────────────────────────────────────────────────────────────────
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  if      (gameState === 'playing')    updatePlaying(dt);
  else if (gameState === 'boss')       updateBoss(dt);
  else if (gameState === 'stageClear') updateStageClear(dt);

  draw();
  requestAnimationFrame(gameLoop);
}

// ── Init ──────────────────────────────────────────────────────────────────────
async function init() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Loading…', CANVAS_W / 2, CANVAS_H / 2);

  assets = await AssetLoader.load();
  await document.fonts.ready;

  player = new Player(CANVAS_W / 2, CANVAS_H - 80, assets, CANVAS_W, CANVAS_H);
  hud    = new HUD(assets);

  gameState    = 'title';
  currentStage = 1;

  requestAnimationFrame(ts => { lastTime = ts; requestAnimationFrame(gameLoop); });
}

init();
