# Space Shooter — Project Status for Claude

## What this project is

A vertical-scrolling HTML5 canvas space shooter (shmup) built in plain JavaScript with no external frameworks. Full spec is in `SPEC.md`. Assets live in `Game Asset/` and must not be moved or renamed.

## How to run

```bash
cd "Space Shooter Game"
python3 -m http.server 8080
# open http://localhost:8080
```

The game uses plain `<script>` tags (no ES modules) so it **requires a local HTTP server** — opening `index.html` directly via `file://` will block audio loading.

## Implementation status

### Milestones 1 & 2 — COMPLETE

All features below are implemented and wired together.

#### Stage system (3 stages)

| Stage | Background | Kill quota | Enemies | Extras | Boss |
|---|---|---|---|---|---|
| 1 (M1) | `darkPurple.png` | 20 | Tier 1 only | — | Mini-boss 80 HP |
| 2 (M2) | `blue.png` | 30 | Tier 1 (60%) + Tier 2 (40%) | UFO bonus enemy | None → Stage Clear |
| 3 (M2) | `black.png` | 40 | All tiers mixed | Meteors | Final Boss 200 HP |

#### Game-state machine (`main.js`)

```
title → playing → boss → stageClear → playing (next) → … → victory
                ↓ (0 lives)
            gameover → title
```

States: `loading | title | playing | boss | stageClear | gameover | victory`

#### Player (`src/Player.js`)

- Arrow keys / WASD movement, clamped to canvas
- Auto-fires every 0.4 s; rapid-fire mode: 0.15 s interval, 3-way spread
- `update(dt, keys)` returns `0` (no fire), `1` (single shot), or `3` (spread)
- `takeDamage(amount)` → returns `true` if killed; guards against dead-player double-hit
- `applyPowerUp(type)` → returns `'life'` if type is `'life'` (main.js increments lives), else `null`
- Power-up state: `speedTimer`, `rapidFireTimer`, `shieldHp`
- Damage overlays at ≤ 66 % HP (`playerDmg1`) and ≤ 33 % HP (`playerDmg2`)
- Shield visual: `shieldEffect` image drawn at 75 % alpha over player
- `startRespawn()` → invisible for 1.5 s then reappears at canvas centre-bottom with full HP

#### Enemies (`src/Enemy.js`)

| Tier | Sprite | Movement | HP | Fire |
|---|---|---|---|---|
| 1 Scout | `enemyBlack1` | Straight down 120 px/s | 1 | None |
| 2 Fighter | `enemyBlue2` | Zigzag (toggles dir every ~0.7–1.3 s) | 2 | Straight laser every 2 s |
| 3 Cruiser | `enemyGreen4` | Sine-wave drift around spawn X | 5 | 3-shot spread every 2.5 s |
| 4 Heavy | `enemyRed5` | Slow diagonal, bounces off walls | 10 | Aimed laser every 1.5 s |
| UFO | `ufoBlue` | Horizontal across screen | 2 | None |

- `enemy.score` getter: Tier 1=50, 2=100, 3=200, 4=400; UFO=500 if killed within 4 s, else 100
- `enemy.update(dt, px, py, enemyBullets, laserImg)` — pushes `EnemyBullet` objects directly

#### Boss (`src/Boss.js`)

- Enters from top, settles at y=140, then drifts left/right via `Math.sin`
- **Phase 1** (all bosses): dual laser burst every 1.4 s
- **Phase 2** (final boss only, at ≤ 50 % HP): faster drift (1.1 rad/s vs 0.65), fire interval 0.9 s, plus aimed `shotBig` cannon blast every 2 s
- HP bar drawn at top-centre of canvas; label reads "BOSS" or "FINAL BOSS"
- `boss.takeDamage(1)` called per player bullet hit

#### Meteors (`src/Meteor.js`)

- Sizes: `large` (101×84, 3 HP) and `small` (28×28, 1 HP)
- Rotate at random angular velocity
- `takeDamage()` returns array of child meteors: large → 2 smalls on destruction
- Stage 3 only; spawn every 3–5 s, max 5 on screen

#### Power-ups (`src/PowerUp.js`)

| Type | Image | Effect |
|---|---|---|
| `speed` | `powerupBlue_bolt.png` | +40 % move speed for 8 s |
| `rapidFire` | `powerupBlue_star.png` | 3-way spread, 0.15 s interval for 8 s |
| `shield` | `powerupBlue_shield.png` | Absorbs 1 hit |
| `life` | `pill_green.png` | +1 life (max 5) |

- Drop chance: 20 % on enemy kill; weights: speed 35 %, rapidFire 30 %, shield 25 %, life 10 %
- Fall at 65 px/s; despawn after 8 s; blink in last 2 s

#### HUD (`src/HUD.js`)

- Life icons (top-left), score (top-right), stage + kill counter (top-centre)
- Active power-up labels with timers at bottom-left

#### Screens

- **Title**: `TitleScreen.png` scaled to canvas width, click to start
- **Stage Clear**: 2 s banner overlay, then advances to next stage (or victory)
- **Game Over**: `GameOver.png` scaled to canvas width + final score
- **Victory**: Canvas-drawn "YOU WIN!" + score

## Key asset facts (discovered, not in spec)

- `darkPurple.png` background is 256×256 — must tile both X and Y to fill 480×640 canvas
- `TitleScreen.png` is 500×550 — scaled by `480/500` when drawn
- `GameOver.png` is 500×500 — scaled by `480/500` when drawn
- Explosion frames `boom01–11.png` are 250×250; enemy explosions use `scale=0.5`, boss uses `scale=1.2`
- `shieldEffect` (`shield1.png`) is 133×108 — drawn centred on player at 75 % alpha

## File structure

```
Space Shooter Game/
├── index.html          — canvas, @font-face, script tags in dependency order
├── main.js             — constants, state machine, spawn/collision/draw logic
├── SPEC.md             — original design spec
├── CLAUDE.md           — this file
└── src/
    ├── AssetLoader.js  — loads all images + 3 SFX; returns { images, audio }
    ├── Explosion.js    — 11-frame boom animation at 12 fps; scale param
    ├── Bullet.js       — player projectile; supports vx/vy for spread shots
    ├── EnemyBullet.js  — enemy/boss projectile with arbitrary velocity
    ├── Meteor.js       — rotating meteor; splits on destruction
    ├── PowerUp.js      — collectible drop; blinks before despawn
    ├── Enemy.js        — Tier 1–4 + UFO enemy types
    ├── Boss.js         — two-phase boss; draws its own HP bar
    ├── Player.js       — player ship with power-up state
    └── HUD.js          — score, lives, stage, power-up indicators
```

## What remains (Milestone 3)

- High score table with localStorage persistence and initials entry
- Web Audio API `AudioContext` wrapper with master volume control
- Parallax star-particle second scroll layer
- Screen shake on boss hits and player death
- Touch / mouse controls (player follows finger X)
- Object pools for bullets and explosions
- Pause on Escape / P
- `prefers-reduced-motion` support
