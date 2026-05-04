# Space Shooter Game — Design & Implementation Spec

## Overview

A vertical-scrolling space shooter (shmup) in the style of classic arcade games. The player pilots a spacecraft through three escalating waves of enemy fighters, meteors, and a final boss — all rendered with the pixel art assets from the bundled Kenney and Galagian packs.

**Platform:** Web browser (HTML5 Canvas + JavaScript)  
**Resolution:** 480 × 640 px (portrait, scales to fill window)  
**Frame rate:** 60 fps  
**Controls:** Keyboard (Arrow keys / WASD + Space) and mouse/touch

---

## Asset Inventory

All art is sourced from the `Game Asset/` folder. No external downloads required.

### Primary Packs

| Pack | Path | Used For |
|------|------|----------|
| SpaceShooterRedux | `SpaceShooterRedux/` | Player ships, enemies, lasers, meteors, power-ups, UI, SFX |
| Space Shooter Remastered | `kenney_space-shooter-remastered/` | Higher-res ship & background variants |
| Space Shooter Extension | `kenney_spaceShooterExtension/` | Space stations, extra rockets & ships for boss |
| GalagianArtwork | `GalagianArtwork/raw/` | HUD bars, alternate enemies, explosions, title/game-over screens |

### Asset Catalogue

**Player Ship**
- Sprite: `SpaceShooterRedux/PNG/playerShip1_blue.png` (idle)
- Damage overlays: `SpaceShooterRedux/PNG/Damage/playerShip1_damage1/2/3.png`
- Life icon: `SpaceShooterRedux/PNG/UI/playerLife1_blue.png`

**Backgrounds** (looping vertical scroll)
- Stage 1: `SpaceShooterRedux/Backgrounds/darkPurple.png`
- Stage 2: `SpaceShooterRedux/Backgrounds/blue.png`
- Stage 3 / Boss: `SpaceShooterRedux/Backgrounds/black.png`

**Enemy Ships** (assigned by tier)
- Tier 1 – Scout: `SpaceShooterRedux/PNG/Enemies/enemyBlack1.png`
- Tier 2 – Fighter: `SpaceShooterRedux/PNG/Enemies/enemyBlue2.png`
- Tier 3 – Cruiser: `SpaceShooterRedux/PNG/Enemies/enemyGreen4.png`
- Tier 4 – Heavy: `SpaceShooterRedux/PNG/Enemies/enemyRed5.png`
- Boss body: `kenney_spaceShooterExtension/PNG/Sprites/Ships/spaceShips_008.png`
- Boss cannon: `GalagianArtwork/raw/enemies/cannon-body.png` + `cannon-barrel.png`

**UFOs** (bonus enemies)
- `kenney_space-shooter-remastered/PNG/ufoBlue.png`, `ufoRed.png`, `ufoYellow.png`

**Meteors**
- Large: `SpaceShooterRedux/PNG/Meteors/meteorBrown_big1-4.png`
- Medium: `SpaceShooterRedux/PNG/Meteors/meteorBrown_med1.png`, `meteorGrey_med1-2.png`
- Small/Tiny: `meteorBrown_small1-2.png`, `meteorBrown_tiny1-2.png`

**Projectiles**
- Player laser: `SpaceShooterRedux/PNG/Lasers/laserBlue01.png`
- Player rapid fire: `SpaceShooterRedux/PNG/Lasers/laserBlue06.png` (thin bolt)
- Enemy laser: `SpaceShooterRedux/PNG/Lasers/laserRed01.png`
- Boss cannon shot: `GalagianArtwork/raw/projectiles/shotbig.png`
- Rocket (power-up): `GalagianArtwork/raw/projectiles/rocket.png`

**Explosions** (11-frame animated sequence)
- `GalagianArtwork/raw/explosion/boom01.png` … `boom11.png`

**Engine flame** (6-frame loop on player)
- `GalagianArtwork/raw/flame/flame0.png` … `flame5.png`

**Shield effect**
- `SpaceShooterRedux/PNG/Effects/shield1.png`, `shield2.png`, `shield3.png`
- Player shield sprite: `GalagianArtwork/raw/player/shield.png`

**Power-ups**
- Speed bolt: `SpaceShooterRedux/PNG/Power-ups/powerupBlue_bolt.png`
- Shield: `SpaceShooterRedux/PNG/Power-ups/powerupBlue_shield.png`
- Rapid fire star: `SpaceShooterRedux/PNG/Power-ups/powerupBlue_star.png`
- Extra life pill: `SpaceShooterRedux/PNG/Power-ups/pill_green.png`
- Score multiplier crystal: `GalagianArtwork/raw/bonus/crys0.png`

**HUD**
- Weapon bar: `GalagianArtwork/raw/hud/barweapon.png`
- Shield bar: `GalagianArtwork/raw/hud/barshield.png`
- Life icon: `GalagianArtwork/raw/hud/life.png`
- Numeric score digits: `SpaceShooterRedux/PNG/UI/numeral0-9.png`

**UI Screens**
- Title: `GalagianArtwork/raw/TitleScreen.png`
- Game Over: `GalagianArtwork/raw/GameOver.png`
- Buttons: `SpaceShooterRedux/PNG/UI/buttonBlue.png`, `buttonGreen.png`

**Fonts**
- In-game score / HUD: `SpaceShooterRedux/Bonus/kenvector_future.ttf`
- Subtitles / labels: `SpaceShooterRedux/Bonus/kenvector_future_thin.ttf`

**Sound Effects**
- Player fire: `SpaceShooterRedux/Bonus/sfx_laser1.ogg`
- Enemy fire: `SpaceShooterRedux/Bonus/sfx_laser2.ogg`
- Power-up collect: `SpaceShooterRedux/Bonus/sfx_twoTone.ogg`
- Shield up: `SpaceShooterRedux/Bonus/sfx_shieldUp.ogg`
- Shield down: `SpaceShooterRedux/Bonus/sfx_shieldDown.ogg`
- Zap / electric hit: `SpaceShooterRedux/Bonus/sfx_zap.ogg`
- Game over / stage clear: `SpaceShooterRedux/Bonus/sfx_lose.ogg`

---

## Game States

```
Title Screen → [Start] → Stage 1 → Stage 2 → Stage 3 → Victory Screen
                                  ↘ (0 lives)  ↘ Game Over Screen → [Retry / Menu]
```

Each stage ends when the wave quota is cleared. Clearing Stage 3 triggers the final boss encounter.

---

## Core Mechanics

### Player
- 3 lives; starts with 100 HP
- Moves freely within the viewport
- Auto-fires single blue laser (default); power-up upgrades to spread or rapid fire
- Takes damage from enemy projectiles, direct collision, and meteor contact
- Ship visually shows damage overlays at 66 % and 33 % HP

### Enemies
- Spawn from the top edge on scripted or random trajectories
- Fire downward lasers (Tier 2+) and shoot patterns (Tier 4+)
- Award score on destruction

### Meteors
- Fall from top, occasionally split into smaller pieces when shot
- Deal collision damage; cannot be destroyed by lasers unless hit enough

### Power-ups
- Drop from destroyed enemies (20 % chance) or spawn on a timer
- Persist on-screen for 8 seconds before despawning

### Scoring
- Tier 1 enemy: 50 pts | Tier 2: 100 | Tier 3: 200 | Tier 4: 400
- UFO: 500 pts
- Meteor (large): 10 pts | medium: 25 | small/tiny: 5
- Score multiplier crystal (×2 for 10 s)

---

## Milestone 1 — Playable Core

**Goal:** A running game loop where the player can fly, shoot enemies, and die.

### Deliverables

1. **Project scaffold**
   - `index.html` loading a single `<canvas id="game">`
   - `main.js` game loop using `requestAnimationFrame`
   - Asset loader that pre-loads all images and audio before the game starts

2. **Scrolling background**
   - `darkPurple.png` tiled and scrolled vertically at 60 px/s
   - Seamless loop

3. **Player ship**
   - Rendered with `playerShip1_blue.png` and `flame` animation underneath (6-frame loop at 12 fps)
   - Keyboard input: Arrow keys / WASD to move, clamped to canvas bounds
   - Auto-fires `laserBlue01.png` upward every 0.4 s
   - Fire SFX: `sfx_laser1.ogg` on each shot

4. **Basic enemies (Tier 1 Scout only)**
   - Spawn at the top at random X positions, move straight down at 120 px/s
   - 1 HP; destroyed on any laser hit
   - Spawn rate: 1 per second, max 6 on screen simultaneously

5. **Collision detection**
   - Axis-Aligned Bounding Box (AABB) for all entities
   - Player laser vs. enemy → destroy enemy, award 50 pts
   - Enemy vs. player → player loses 34 HP (one life = three hits)

6. **HUD**
   - Score displayed top-right using `kenvector_future.ttf`
   - 3 life icons (`playerLife1_blue.png`) top-left

7. **Player death**
   - At 0 HP: play 11-frame explosion (`boom01–11.png`) at player position
   - Lose one life; respawn with full HP after 1.5 s if lives remain
   - At 0 lives: stop game loop, show placeholder "Game Over" text

8. **Explosion animation utility**
   - Reusable `Explosion` class used for both enemy and player deaths

### Acceptance Criteria
- Game loads in under 3 s on a standard broadband connection
- Player can move, shoot, kill enemies, and die
- Score increments correctly
- Framerate stays at 60 fps with 6 enemies + 10 active lasers on screen

---

## Milestone 2 — Full Game Loop

**Goal:** Three stages with varied enemies, meteors, power-ups, and proper win/lose flow.

### Deliverables

1. **Stage system**
   - `StageManager` reads a wave config array defining enemy type, count, spawn interval, and formation
   - Stage 1 (dark purple bg): Tier 1 Scouts, sparse meteors — 20 enemies to clear
   - Stage 2 (blue bg): Tier 1 + Tier 2 Fighters, medium meteors, UFO bonus enemies — 30 enemies
   - Stage 3 (black bg): Tier 1–3 + Tier 4 Heavies, dense meteors — 40 enemies
   - "Wave cleared" banner between stages (2 s pause)

2. **Tier 2–4 enemies**
   - Tier 2 (Fighter): zigzag movement, fires `laserRed01.png` at player every 2 s — 2 HP
   - Tier 3 (Cruiser): sine-wave horizontal drift, fires burst of 3 shots — 5 HP
   - Tier 4 (Heavy): slow diagonal descent, aimed shots every 1.5 s — 10 HP
   - Enemy projectiles destroy on hitting player or canvas edge

3. **UFO bonus enemy**
   - Flies horizontal across screen at random Y; awards 500 pts if destroyed within 4 s
   - Spawns once per stage

4. **Meteors**
   - Large meteors split into 2 medium on destruction; medium split into 2 small; small destroyed directly
   - Meteors rotate slowly (random angular velocity)

5. **Power-up system**
   - Speed bolt (`powerupBlue_bolt.png`): move speed +40 % for 8 s
   - Rapid fire star (`powerupBlue_star.png`): fire rate 0.15 s, fires 3 spread shots for 8 s
   - Shield (`powerupBlue_shield.png`): activates `shield.png` overlay; absorbs one hit
   - Extra life (`pill_green.png`): +1 life (max 5)
   - Multiplier crystal (`crys0.png`): ×2 score for 10 s; render `crys1.png` when active
   - SFX: `sfx_twoTone.ogg` on collect

6. **HP system and damage overlays**
   - Player renders `playerShip1_damage1.png` overlay at ≤ 66 % HP
   - Renders `playerShip1_damage2.png` overlay at ≤ 33 % HP
   - Shield overlay pulsates using `shield1/2/3.png` on active shield

7. **HUD upgrades**
   - `barweapon.png` fills proportionally to rapid-fire timer remaining
   - `barshield.png` fills when shield power-up is active
   - Life icons update on life gain/loss

8. **Title screen**
   - Display `TitleScreen.png` full-canvas
   - Blue "START" button (`buttonBlue.png`) launches Stage 1
   - Font: `kenvector_future.ttf`

9. **Game Over screen**
   - Display `GameOver.png`
   - Show final score
   - "RETRY" and "MENU" buttons using `buttonGreen.png` / `buttonBlue.png`

10. **Victory screen**
    - Custom canvas-drawn "YOU WIN" using kenvector font
    - Final score display
    - "PLAY AGAIN" and "MENU" buttons

### Acceptance Criteria
- All three stages progress correctly and clear on quota
- Power-ups apply correctly and expire after their durations
- Meteors split as specified
- Title → game → game over / victory → title flow works without page reload
- No memory leaks (object pools used for bullets and explosions)

---

## Milestone 3 — Boss Fight, Audio Polish & High Score

**Goal:** Complete, polished, shippable game with a boss encounter, sound, and local high scores.

### Deliverables

1. **Boss encounter**
   - Triggers immediately after Stage 3 wave quota is cleared
   - Background shifts to `black.png`; dramatic pause, then boss descends from top
   - Boss sprite: `spaceShips_008.png` (large, ~160 × 120 px)
   - Boss cannon composed of `cannon-body.png` + `cannon-barrel.png` child sprites
   - Boss HP: 200; HP bar drawn as custom canvas rectangle above boss
   - **Phase 1 (100–201 HP):** fires two aimed `laserRed01.png` streams simultaneously; drifts side to side
   - **Phase 2 (1–100 HP):** adds `shotbig.png` cannon blasts every 2 s; movement speed doubles; fires `rocket.png` homing projectiles every 5 s
   - Rocket tracking: moves toward player at 200 px/s, expires after 4 s
   - Boss death: oversized 3× explosion sequence (boom01–11 at 150 % scale), 2 s pause, victory screen

2. **Score multiplier UI**
   - Active multiplier shown in HUD: `numeralX.png` + `numeral2.png` from UI sheet
   - Pulses white for 1 s when activated

3. **High score (localStorage)**
   - Top 5 scores stored in `localStorage` under key `space_shooter_scores`
   - High score table shown on Title Screen below START button
   - New high score entry prompts player initials (3 chars) via simple on-canvas input

4. **Sound system**
   - Web Audio API `AudioContext` wraps all `.ogg` playback
   - Master volume control (slider on title screen, persisted in `localStorage`)
   - SFX mapped:
     - Player fire → `sfx_laser1.ogg`
     - Enemy fire → `sfx_laser2.ogg`
     - Power-up → `sfx_twoTone.ogg`
     - Shield up/down → `sfx_shieldUp.ogg` / `sfx_shieldDown.ogg`
     - Electric/zap hit → `sfx_zap.ogg`
     - Stage clear / game over → `sfx_lose.ogg` (pitch-shifted via `playbackRate`)
   - All SFX pooled to allow simultaneous playback

5. **Background scrolling parallax**
   - Two scroll layers: background tile at 60 px/s; star-particle layer at 20 px/s

6. **Screen shake**
   - Canvas offset shaken ±4 px for 200 ms on boss cannon hit and player death

7. **Touch / mouse controls**
   - On mobile: player follows finger/mouse X position; tap/click fires
   - Responsive canvas scaling to `window.innerWidth × window.innerHeight` maintaining aspect ratio

8. **Performance**
   - Object pool for bullets (max 80), explosions (max 20), meteors (max 30)
   - `offscreenCanvas` for static background tile pre-rendering
   - Consistent 60 fps on mid-range mobile (tested on Chrome DevTools device emulation)

9. **Accessibility**
   - Pause on `Escape` / `P` with semi-transparent overlay
   - Reduce-motion: if `prefers-reduced-motion` is set, disable screen shake and parallax

### Acceptance Criteria
- Boss phases transition correctly at 50 % HP
- All SFX play without audio glitches
- High scores persist across page reloads
- Game is fully playable by touch on a 375 × 667 viewport
- Total JavaScript bundle ≤ 150 KB unminified (no external frameworks required)

---

## File Structure (Target)

```
Space Shooter Game/
├── index.html
├── main.js              — bootstrap & game loop
├── src/
│   ├── AssetLoader.js   — pre-loads images & audio
│   ├── StageManager.js  — wave configs & stage progression
│   ├── Player.js
│   ├── Enemy.js
│   ├── Meteor.js
│   ├── Boss.js
│   ├── PowerUp.js
│   ├── Bullet.js
│   ├── Explosion.js
│   ├── HUD.js
│   ├── AudioManager.js
│   └── ScoreManager.js
└── Game Asset/          — existing asset folders (untouched)
```

---

## Out of Scope

- Multiplayer
- Procedurally generated levels
- Save/load mid-stage
- Mobile app packaging (Cordova/Capacitor)
- Custom music (no music assets are included)
