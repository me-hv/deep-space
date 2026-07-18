import Phaser from 'phaser';
import { HealthBar } from './HealthBar';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { WaveDifficulty } from '@/config/WaveConfig';
import { ActiveBuff } from '@/systems/PowerUpSystem';

export class HUD {
  private scene: Phaser.Scene;

  private healthBar: HealthBar;
  private scoreText: Phaser.GameObjects.Text;
  private killsText: Phaser.GameObjects.Text;
  private weaponText: Phaser.GameObjects.Text;
  private timerText: Phaser.GameObjects.Text;
  private healthLabel: Phaser.GameObjects.Text;

  // New Wave Stats Display Labels
  private waveText: Phaser.GameObjects.Text;
  private enemiesText: Phaser.GameObjects.Text;

  // New Buffs Display Bookkeeping
  private buffTextObjects: Phaser.GameObjects.Text[] = [];
  private activeBuffs: ActiveBuff[] = [];
  private shieldCharges = 0;

  // Internal reactive state trackers
  private enemiesLeft = 0;
  private isResting = false;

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

    // 4. Create Wave Details below Kills
    this.waveText = scene.add
      .text(GAME_WIDTH - 20, 80, 'Wave: 1', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.enemiesText = scene.add
      .text(GAME_WIDTH - 20, 105, 'Enemies Left: 0', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        color: '#94a3b8',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // 5. Create Weapon details at Bottom Left
    this.weaponText = scene.add
      .text(20, GAME_HEIGHT - 35, 'Weapon: Default Blaster', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        color: '#94a3b8',
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    // 6. Create Time details at Bottom Right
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

    // 7. Subscribe to event notifications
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

    // Wave event bindings
    events.on(GAME_EVENTS.WAVE_STARTED, this.onWaveStarted, this);
    events.on(GAME_EVENTS.ENEMY_DIED, this.onEnemyDied, this);
    events.on(GAME_EVENTS.WAVE_COMPLETED, this.onWaveCompleted, this);
    events.on(GAME_EVENTS.WAVE_COUNTDOWN_TICK, this.onWaveCountdownTick, this);

    // Buffs and Shield event bindings
    events.on(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
    events.on(GAME_EVENTS.SHIELD_CHANGED, this.onShieldChanged, this);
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

  private onWaveStarted(waveNumber: number, config: WaveDifficulty): void {
    this.isResting = false;
    this.enemiesLeft = config.enemyCount;

    this.waveText.setText(`Wave: ${waveNumber}`);
    this.enemiesText.setText(`Enemies Left: ${this.enemiesLeft}`);
    this.enemiesText.setColor('#94a3b8'); // Reset to slate
  }

  private onEnemyDied(): void {
    if (!this.isResting) {
      this.enemiesLeft = Math.max(0, this.enemiesLeft - 1);
      this.enemiesText.setText(`Enemies Left: ${this.enemiesLeft}`);
    }
  }

  private onWaveCompleted(): void {
    this.isResting = true;
    this.enemiesText.setText('Wave Complete');
    this.enemiesText.setColor('#eab308'); // Set color to amber yellow
  }

  private onWaveCountdownTick(seconds: number): void {
    if (this.isResting) {
      this.enemiesText.setText(`Next Wave: ${seconds.toFixed(1)}s`);
    }
  }

  private onBuffsUpdated(buffList: ActiveBuff[]): void {
    this.activeBuffs = buffList;
    this.renderBuffs();
  }

  private onShieldChanged(charges: number): void {
    this.shieldCharges = charges;
    this.renderBuffs();
  }

  /**
   * Compiles active shields and active status buffs and renders them vertically.
   */
  private renderBuffs(): void {
    // 1. Destroy and clear old text containers
    this.buffTextObjects.forEach((t) => t.destroy());
    this.buffTextObjects = [];

    const displayList: { text: string; color: string }[] = [];

    // Add shield charge indicator if active
    if (this.shieldCharges > 0) {
      displayList.push({
        text: `Shield x${this.shieldCharges}`,
        color: '#3b82f6' // Blue-500
      });
    }

    // Add temporary timed buffs indicators
    this.activeBuffs.forEach((buff) => {
      const remainingSeconds = Math.ceil(buff.durationRemaining / 1000);
      displayList.push({
        text: `${buff.name} (${remainingSeconds}s)`,
        color: buff.color
      });
    });

    // Draw indicators starting above the equipped weapon text, stacking upwards
    let drawY = GAME_HEIGHT - 65;

    displayList.forEach((item) => {
      const textObj = this.scene.add
        .text(20, drawY, item.text, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '16px',
          color: item.color,
          fontStyle: 'bold'
        })
        .setScrollFactor(0)
        .setDepth(100);

      this.buffTextObjects.push(textObj);
      drawY -= 25; // Stack upward by subtracting coordinate pixels
    });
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

    events.off(GAME_EVENTS.WAVE_STARTED, this.onWaveStarted, this);
    events.off(GAME_EVENTS.ENEMY_DIED, this.onEnemyDied, this);
    events.off(GAME_EVENTS.WAVE_COMPLETED, this.onWaveCompleted, this);
    events.off(GAME_EVENTS.WAVE_COUNTDOWN_TICK, this.onWaveCountdownTick, this);

    events.off(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
    events.off(GAME_EVENTS.SHIELD_CHANGED, this.onShieldChanged, this);
  }

  /**
   * Cleans up all created visual elements.
   */
  public destroy(): void {
    this.healthLabel.destroy();
    this.healthBar.destroy();
    this.scoreText.destroy();
    this.killsText.destroy();
    this.timerText.destroy();
    this.weaponText.destroy();
    this.waveText.destroy();
    this.enemiesText.destroy();

    this.buffTextObjects.forEach((t) => t.destroy());
  }
}
