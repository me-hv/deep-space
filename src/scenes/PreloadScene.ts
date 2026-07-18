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

  /**
   * Generates procedurally drawn placeholder textures.
   */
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
  }
}
