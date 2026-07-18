import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { AssetKeys } from '@/core/AssetKeys';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class PreloadScene extends BaseScene {
  constructor() {
    super(SceneKeys.PRELOAD);
  }

  preload(): void {
    // Create loading interface layout
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1e293b, 0.8); // Slate-800 background
    progressBox.fillRect(GAME_WIDTH / 2 - 160, GAME_HEIGHT / 2 - 15, 320, 30);

    const loadingText = this.make.text({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 - 50,
      text: 'LOADING...',
      style: {
        font: '20px "Courier New", Courier, monospace',
        color: '#f8fafc' // Slate-50
      }
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.make.text({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 40,
      text: '0%',
      style: {
        font: '18px "Courier New", Courier, monospace',
        color: '#38bdf8' // Sky-400 accent color
      }
    });
    percentText.setOrigin(0.5, 0.5);

    // Update loader graphics on progress events
    this.load.on('progress', (value: number) => {
      percentText.setText(`${Math.floor(value * 100)}%`);
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1); // Sky-400 loader bar
      progressBar.fillRect(GAME_WIDTH / 2 - 150, GAME_HEIGHT / 2 - 10, 300 * value, 20);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });
  }

  create(): void {
    // Generate dynamic assets prior to entering the game loop
    this.generateTextures();

    // Smooth fade out transition to Menu Scene
    this.transitionTo(SceneKeys.MENU, 600);
  }

  private generateTextures(): void {
    const graphics = this.make.graphics();

    // Draw engine flame first (layered behind the ship body)
    graphics.fillStyle(0xf97316, 0.85); // Orange-500 thruster
    graphics.beginPath();
    graphics.moveTo(24, 20);
    graphics.lineTo(4, 24);
    graphics.lineTo(24, 28);
    graphics.closePath();
    graphics.fillPath();

    // Draw ship body (Triangle pointing right for 0 degree alignment)
    graphics.fillStyle(0x38bdf8, 1); // Sky-400 wing surfaces
    graphics.lineStyle(2, 0x0284c7, 1); // Sky-600 outline
    graphics.beginPath();
    graphics.moveTo(48, 24); // Nose tip
    graphics.lineTo(16, 38); // Bottom wing tip
    graphics.lineTo(24, 24); // Tail indent
    graphics.lineTo(16, 10); // Top wing tip
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();

    // Generate texture and register in global texture cache
    graphics.generateTexture(AssetKeys.PLAYER, 64, 48);

    // Generate a simple glowing bullet texture (horizontal laser capsule pointing right)
    const bulletGraphics = this.make.graphics();
    bulletGraphics.fillStyle(0x38bdf8, 0.4); // Outer cyan glow
    bulletGraphics.fillRoundedRect(0, 0, 16, 6, 2);
    bulletGraphics.fillStyle(0xffffff, 1); // Inner solid core
    bulletGraphics.fillRoundedRect(2, 1.5, 12, 3, 1);
    bulletGraphics.generateTexture(AssetKeys.BULLET, 16, 6);

    // Generate red Scout enemy ship texture (triangle pointing right for 0 degree alignment)
    const enemyGraphics = this.make.graphics();
    enemyGraphics.fillStyle(0xef4444, 1); // Crimson surfaces
    enemyGraphics.lineStyle(2, 0xb91c1c, 1); // Dark outline
    enemyGraphics.beginPath();
    enemyGraphics.moveTo(40, 20); // Nose tip
    enemyGraphics.lineTo(10, 32); // Lower wing tip
    enemyGraphics.lineTo(16, 20); // Tail indent
    enemyGraphics.lineTo(10, 8); // Upper wing tip
    enemyGraphics.closePath();
    enemyGraphics.fillPath();
    enemyGraphics.strokePath();
    enemyGraphics.generateTexture(AssetKeys.ENEMY, 48, 40);

    // 1. Health Pack power-up texture (Green cross inside dark Slate backing)
    const healthPU = this.make.graphics();
    healthPU.fillStyle(0x1e293b, 1);
    healthPU.lineStyle(2, 0x22c55e, 1);
    healthPU.fillCircle(16, 16, 14);
    healthPU.strokeCircle(16, 16, 14);
    healthPU.fillStyle(0x22c55e, 1);
    healthPU.fillRect(13, 6, 6, 20);
    healthPU.fillRect(6, 13, 20, 6);
    healthPU.generateTexture('powerup_health', 32, 32);

    // 2. Rapid Fire power-up texture (Yellow lightning bolt)
    const rapidPU = this.make.graphics();
    rapidPU.fillStyle(0x1e293b, 1);
    rapidPU.lineStyle(2, 0xeab308, 1);
    rapidPU.fillCircle(16, 16, 14);
    rapidPU.strokeCircle(16, 16, 14);
    rapidPU.fillStyle(0xeab308, 1);
    rapidPU.beginPath();
    rapidPU.moveTo(17, 5);
    rapidPU.lineTo(25, 14);
    rapidPU.lineTo(19, 14);
    rapidPU.lineTo(23, 27);
    rapidPU.lineTo(11, 16);
    rapidPU.lineTo(17, 16);
    rapidPU.closePath();
    rapidPU.fillPath();
    rapidPU.generateTexture('powerup_rapid', 32, 32);

    // 3. Damage Boost power-up texture (Crimson double chevrons)
    const damagePU = this.make.graphics();
    damagePU.fillStyle(0x1e293b, 1);
    damagePU.lineStyle(2, 0xef4444, 1);
    damagePU.fillCircle(16, 16, 14);
    damagePU.strokeCircle(16, 16, 14);
    damagePU.fillStyle(0xef4444, 1);
    damagePU.beginPath();
    // Chevron 1
    damagePU.moveTo(16, 6);
    damagePU.lineTo(8, 14);
    damagePU.lineTo(12, 14);
    damagePU.lineTo(16, 10);
    damagePU.lineTo(20, 14);
    damagePU.lineTo(24, 14);
    damagePU.closePath();
    // Chevron 2
    damagePU.moveTo(16, 15);
    damagePU.lineTo(8, 23);
    damagePU.lineTo(12, 23);
    damagePU.lineTo(16, 19);
    damagePU.lineTo(20, 23);
    damagePU.lineTo(24, 23);
    damagePU.closePath();
    damagePU.fillPath();
    damagePU.generateTexture('powerup_damage', 32, 32);

    // 4. Speed Boost power-up texture (Cyan double right chevrons)
    const speedPU = this.make.graphics();
    speedPU.fillStyle(0x1e293b, 1);
    speedPU.lineStyle(2, 0x06b6d4, 1);
    speedPU.fillCircle(16, 16, 14);
    speedPU.strokeCircle(16, 16, 14);
    speedPU.fillStyle(0x06b6d4, 1);
    speedPU.beginPath();
    // Chevron 1
    speedPU.moveTo(26, 16);
    speedPU.lineTo(18, 8);
    speedPU.lineTo(18, 12);
    speedPU.lineTo(22, 16);
    speedPU.lineTo(18, 20);
    speedPU.lineTo(18, 24);
    speedPU.closePath();
    // Chevron 2
    speedPU.moveTo(17, 16);
    speedPU.lineTo(9, 8);
    speedPU.lineTo(9, 12);
    speedPU.lineTo(13, 16);
    speedPU.lineTo(9, 20);
    speedPU.lineTo(9, 24);
    speedPU.closePath();
    speedPU.fillPath();
    speedPU.generateTexture('powerup_speed', 32, 32);

    // 5. Shield power-up texture (Blue shield crest)
    const shieldPU = this.make.graphics();
    shieldPU.fillStyle(0x1e293b, 1);
    shieldPU.lineStyle(2, 0x3b82f6, 1);
    shieldPU.fillCircle(16, 16, 14);
    shieldPU.strokeCircle(16, 16, 14);
    shieldPU.fillStyle(0x3b82f6, 1);
    shieldPU.beginPath();
    shieldPU.moveTo(16, 7);
    shieldPU.lineTo(24, 10);
    shieldPU.lineTo(24, 18);
    shieldPU.lineTo(16, 25);
    shieldPU.lineTo(8, 18);
    shieldPU.lineTo(8, 10);
    shieldPU.closePath();
    shieldPU.fillPath();
    shieldPU.generateTexture('powerup_shield', 32, 32);
  }
}
