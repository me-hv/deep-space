import Phaser from 'phaser';
import { PLAYER } from '@/core/Constants';

export class HealthBar extends Phaser.GameObjects.Container {
  private backgroundGraphics: Phaser.GameObjects.Graphics;
  private fillGraphics: Phaser.GameObjects.Graphics;
  private valText: Phaser.GameObjects.Text;

  private maxVal = PLAYER.MAX_HEALTH;
  private currentVal: number = PLAYER.MAX_HEALTH;

  // Value used for smooth sliding fill animations
  private displayVal: number = PLAYER.MAX_HEALTH;

  private barWidth = 200;
  private barHeight = 16;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    // 1. Create and add background graphics container
    this.backgroundGraphics = scene.add.graphics();
    this.add(this.backgroundGraphics);

    // 2. Create and add sliding fill graphics container
    this.fillGraphics = scene.add.graphics();
    this.add(this.fillGraphics);

    // 3. Create health numerical value text overlay
    this.valText = scene.add.text(
      this.barWidth + 12,
      -2,
      `${PLAYER.MAX_HEALTH} / ${PLAYER.MAX_HEALTH}`,
      {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#f8fafc', // Slate-50 off-white
        fontStyle: 'bold'
      }
    );
    this.add(this.valText);

    // Initial draw
    this.draw();

    // Add container itself to scene display lists
    scene.add.existing(this);
  }

  /**
   * Refreshes the graphics rendering vectors for track and fill.
   */
  private draw(): void {
    this.backgroundGraphics.clear();
    this.fillGraphics.clear();

    // Draw background track
    this.backgroundGraphics.fillStyle(0x1e293b, 1); // slate-800
    this.backgroundGraphics.fillRoundedRect(0, 0, this.barWidth, this.barHeight, 4);
    this.backgroundGraphics.lineStyle(2, 0x475569, 1); // slate-600 border
    this.backgroundGraphics.strokeRoundedRect(0, 0, this.barWidth, this.barHeight, 4);

    // Determine color based on health status ratio
    const ratio = this.displayVal / this.maxVal;
    let fillColor = 0x22c55e; // Green-500 default

    if (ratio <= 0.25) {
      fillColor = 0xef4444; // Red-500 below 25%
    } else if (ratio <= 0.5) {
      fillColor = 0xeab308; // Yellow-500 below 50%
    }

    // Draw fill rect if health is above zero
    if (this.displayVal > 0) {
      const fillWidth = Math.max(2, this.barWidth * ratio);
      this.fillGraphics.fillStyle(fillColor, 1);
      this.fillGraphics.fillRoundedRect(0, 0, fillWidth, this.barHeight, 4);
    }

    // Update text layout
    this.valText.setText(`${Math.round(this.currentVal)} / ${this.maxVal}`);
  }

  /**
   * Dynamically adjusts the health slider with sliding animation and hit flash effects.
   */
  public setHealth(value: number): void {
    const clampedValue = Math.max(0, Math.min(this.maxVal, value));
    const isDamage = clampedValue < this.currentVal;
    this.currentVal = clampedValue;

    // Smooth slider value transition tween
    this.scene.tweens.add({
      targets: this,
      displayVal: clampedValue,
      duration: 250,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        this.draw();
      }
    });

    // Flash visual feedback if taking damage
    if (isDamage) {
      this.scene.tweens.add({
        targets: this.fillGraphics,
        alpha: 0.3,
        duration: 80,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          this.fillGraphics.alpha = 1.0;
        }
      });
    }
  }
}
