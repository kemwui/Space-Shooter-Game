'use strict';

const AssetLoader = {
  async load() {
    const B = 'Game Asset';

    const imgPaths = {
      // Backgrounds
      bgDarkPurple: `${B}/SpaceShooterRedux/Backgrounds/darkPurple.png`,
      bgBlue:       `${B}/SpaceShooterRedux/Backgrounds/blue.png`,
      bgBlack:      `${B}/SpaceShooterRedux/Backgrounds/black.png`,
      // Player
      playerShip:   `${B}/SpaceShooterRedux/PNG/playerShip1_blue.png`,
      playerDmg1:   `${B}/SpaceShooterRedux/PNG/Damage/playerShip1_damage1.png`,
      playerDmg2:   `${B}/SpaceShooterRedux/PNG/Damage/playerShip1_damage2.png`,
      playerLife:   `${B}/SpaceShooterRedux/PNG/UI/playerLife1_blue.png`,
      shieldEffect: `${B}/SpaceShooterRedux/PNG/Effects/shield1.png`,
      // Enemies
      enemyBlack1:  `${B}/SpaceShooterRedux/PNG/Enemies/enemyBlack1.png`,
      enemyBlue2:   `${B}/SpaceShooterRedux/PNG/Enemies/enemyBlue2.png`,
      enemyGreen4:  `${B}/SpaceShooterRedux/PNG/Enemies/enemyGreen4.png`,
      enemyRed5:    `${B}/SpaceShooterRedux/PNG/Enemies/enemyRed5.png`,
      ufoBlue:      `${B}/kenney_space-shooter-remastered/PNG/ufoBlue.png`,
      // Boss
      boss:         `${B}/kenney_spaceShooterExtension/PNG/Sprites/Ships/spaceShips_008.png`,
      // Projectiles
      laserBlue:    `${B}/SpaceShooterRedux/PNG/Lasers/laserBlue01.png`,
      laserRed:     `${B}/SpaceShooterRedux/PNG/Lasers/laserRed01.png`,
      shotBig:      `${B}/GalagianArtwork/raw/projectiles/shotbig.png`,
      // Meteors
      meteorBig:    `${B}/SpaceShooterRedux/PNG/Meteors/meteorBrown_big1.png`,
      meteorSmall:  `${B}/SpaceShooterRedux/PNG/Meteors/meteorBrown_small1.png`,
      // Power-ups
      powerupBolt:   `${B}/SpaceShooterRedux/PNG/Power-ups/powerupBlue_bolt.png`,
      powerupStar:   `${B}/SpaceShooterRedux/PNG/Power-ups/powerupBlue_star.png`,
      powerupShield: `${B}/SpaceShooterRedux/PNG/Power-ups/powerupBlue_shield.png`,
      powerupLife:   `${B}/SpaceShooterRedux/PNG/Power-ups/pill_green.png`,
      // Screens
      titleScreen: `${B}/GalagianArtwork/raw/TitleScreen.png`,
      gameOver:    `${B}/GalagianArtwork/raw/GameOver.png`,
    };

    for (let i = 0; i <= 5; i++) {
      imgPaths[`flame${i}`] = `${B}/GalagianArtwork/raw/flame/flame${i}.png`;
    }
    for (let i = 1; i <= 11; i++) {
      const k = `boom${String(i).padStart(2, '0')}`;
      imgPaths[k] = `${B}/GalagianArtwork/raw/explosion/boom${String(i).padStart(2, '0')}.png`;
    }

    const images = {};
    await Promise.all(Object.entries(imgPaths).map(([key, src]) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload  = () => { images[key] = img; resolve(); };
        img.onerror = () => reject(new Error(`Failed: ${src}`));
        img.src = src;
      })
    ));

    const audio = {};
    const sfxMap = {
      laserFire:  `${B}/SpaceShooterRedux/Bonus/sfx_laser1.ogg`,
      laserEnemy: `${B}/SpaceShooterRedux/Bonus/sfx_laser2.ogg`,
      powerup:    `${B}/SpaceShooterRedux/Bonus/sfx_twoTone.ogg`,
    };
    for (const [key, src] of Object.entries(sfxMap)) {
      const sfx = new Audio(src);
      sfx.preload = 'auto';
      audio[key] = sfx;
    }

    return { images, audio };
  }
};
