import Phaser from 'phaser';
import { HealthBar } from './HealthBar';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class HUD {
  private scene: Phaser.Scene;

  private healthBar: HealthBar;
  private scoreText: Phaser.GameObjects.Text;
  private killsText: Phaser.GameObjects.Text;
  private weaponText: Phaser.GameObjects.Text;
  private timerText: Phaser.GameObjects.Text;
  private healthLabel: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // 1. Create Health label and Health bar at Top Left
    this.healthLabel = scene.add
      .text(20, 20, 'HEALTH', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '12px',
        color: '#94a3b8', // slate-400
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.healthBar = new HealthBar(scene, 20, 38);
    this.healthBar.setScrollFactor(0);
    this.healthBar.setDepth(100);

    // 2. Create Score at Top Right
    this.scoreText = scene.add
      .text(GAME_WIDTH - 20, 20, '0000000', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '28px',
        color: '#38bdf8', // Neon Sky Blue
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // 3. Create Kills below Score
    this.killsText = scene.add
      .text(GAME_WIDTH - 20, 55, 'Kills: 0', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // 4. Create Weapon details at Bottom Left
    this.weaponText = scene.add
      .text(20, GAME_HEIGHT - 35, 'Weapon: Default Blaster', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        color: '#94a3b8',
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    // 5. Create Time details at Bottom Right
    this.timerText = scene.add
      .text(GAME_WIDTH - 20, GAME_HEIGHT - 35, '00:00', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // 6. Subscribe to event notifications
    this.setupEvents();

    // Clean up event listeners on scene shutdown
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  /**
   * Binds event handlers to drive HUD text modifications dynamically.
   */
  private setupEvents(): void {
    const events = this.scene.events;

    events.on(GAME_EVENTS.HEALTH_CHANGED, this.onHealthChanged, this);
    events.on(GAME_EVENTS.SCORE_CHANGED, this.onScoreChanged, this);
    events.on(GAME_EVENTS.KILLS_CHANGED, this.onKillsChanged, this);
    events.on(GAME_EVENTS.TIMER_TICK, this.onTimerTick, this);
  }

  private onHealthChanged(value: number): void {
    this.healthBar.setHealth(value);
  }

  private onScoreChanged(value: number): void {
    // Format to 7 characters left-padded with zeroes: e.g. 0000100
    const formatted = String(value).padStart(7, '0');
    this.scoreText.setText(formatted);

    // Briefly pulse the score text size and scale it back to normal
    this.scene.tweens.add({
      targets: this.scoreText,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
  }

  private onKillsChanged(value: number): void {
    this.killsText.setText(`Kills: ${value}`);
  }

  private onTimerTick(seconds: number): void {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const formatted = `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    this.timerText.setText(formatted);
  }

  /**
   * Sets equipped weapon name display.
   */
  public setWeaponName(name: string): void {
    this.weaponText.setText(`Weapon: ${name}`);
  }

  /**
   * Deregisters event listeners.
   */
  private shutdown(): void {
    const events = this.scene.events;
    events.off(GAME_EVENTS.HEALTH_CHANGED, this.onHealthChanged, this);
    events.off(GAME_EVENTS.SCORE_CHANGED, this.onScoreChanged, this);
    events.off(GAME_EVENTS.KILLS_CHANGED, this.onKillsChanged, this);
    events.off(GAME_EVENTS.TIMER_TICK, this.onTimerTick, this);
  }

  /**
   * Cleans up all created visual elements.
   */
  public destroy(): void {
    this.healthLabel.destroy();
    this.healthBar.destroy();
    this.scoreText.destroy();
    this.killsText.destroy();
    this.weaponText.destroy();
    this.timerText.destroy();
  }
}
