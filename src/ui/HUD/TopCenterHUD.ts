import Phaser from 'phaser';
import { GAME_EVENTS } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { LayoutManager } from '@/ui/LayoutManager';
import { WaveDifficulty } from '@/config/WaveConfig';

/**
 * TopCenterHUD — wave number label and enemies/countdown display.
 * Positioned at top-center, visible during active gameplay.
 */
export class TopCenterHUD extends Phaser.GameObjects.Container {
  private waveLabel: Phaser.GameObjects.Text;
  private statusLabel: Phaser.GameObjects.Text;

  private isResting = false;
  private enemiesLeft = 0;

  constructor(scene: Phaser.Scene, layout: LayoutManager) {
    const anchor = layout.anchors.topCenter;
    super(scene, anchor.x, anchor.y);

    this.waveLabel = scene.add
      .text(0, 0, UIText.waveLabel(1), {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.xl,
        color: Colors.primary,
        fontStyle: Typography.weight.bold,
        stroke: Colors.primaryDark,
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5, 0);
    this.add(this.waveLabel);

    this.statusLabel = scene.add
      .text(0, 36, '', {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.sm,
        color: Colors.textSecondary,
        align: 'center',
      })
      .setOrigin(0.5, 0);
    this.add(this.statusLabel);

    this.setScrollFactor(0).setDepth(UIConstants.depth.hud as number);
    (scene.add as unknown as { existing: (go: unknown) => void }).existing(this);

    // Events
    scene.events.on(GAME_EVENTS.WAVE_STARTED, this.onWaveStarted, this);
    scene.events.on(GAME_EVENTS.ENEMY_DIED, this.onEnemyDied, this);
    scene.events.on(GAME_EVENTS.WAVE_COMPLETED, this.onWaveCompleted, this);
    scene.events.on(GAME_EVENTS.WAVE_COUNTDOWN_TICK, this.onCountdownTick, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

    scene.events.on('layout-updated', () => {
      const a = layout.anchors.topCenter;
      this.setPosition(a.x, a.y);
    });
  }

  private onWaveStarted(waveNumber: number, config: WaveDifficulty): void {
    this.isResting = false;
    this.enemiesLeft = config.enemyCount;
    this.waveLabel.setText(UIText.waveLabel(waveNumber));
    this.waveLabel.setColor(Colors.primary);
    this.statusLabel.setText(UIText.enemiesLeft(this.enemiesLeft));
    this.statusLabel.setColor(Colors.textSecondary);
  }

  private onEnemyDied(): void {
    if (!this.isResting) {
      this.enemiesLeft = Math.max(0, this.enemiesLeft - 1);
      this.statusLabel.setText(UIText.enemiesLeft(this.enemiesLeft));
    }
  }

  private onWaveCompleted(): void {
    this.isResting = true;
    this.waveLabel.setColor(Colors.warning);
    this.statusLabel.setText(UIText.waveComplete);
    this.statusLabel.setColor(Colors.warning);
  }

  private onCountdownTick(seconds: number): void {
    if (this.isResting) {
      this.statusLabel.setText(UIText.nextWave(seconds.toFixed(1) + 's'));
    }
  }

  private onShutdown(): void {
    this.scene.events.off(GAME_EVENTS.WAVE_STARTED, this.onWaveStarted, this);
    this.scene.events.off(GAME_EVENTS.ENEMY_DIED, this.onEnemyDied, this);
    this.scene.events.off(GAME_EVENTS.WAVE_COMPLETED, this.onWaveCompleted, this);
    this.scene.events.off(GAME_EVENTS.WAVE_COUNTDOWN_TICK, this.onCountdownTick, this);
  }
}
