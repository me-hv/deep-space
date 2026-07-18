import Phaser from 'phaser';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class GameOverOverlay extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics;
  private titleText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private killsText: Phaser.GameObjects.Text;
  private accuracyText: Phaser.GameObjects.Text;
  private timeText: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;

  private enterKey: Phaser.Input.Keyboard.Key | null = null;
  private isShown = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);

    // 1. Create translucent dark background graphic overlay
    this.background = scene.add.graphics();
    this.background.fillStyle(0x020617, 0.85); // Very dark slate/black fill
    this.background.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.add(this.background);

    const centerX = GAME_WIDTH / 2;

    // 2. Title Text
    this.titleText = scene.add.text(centerX, GAME_HEIGHT / 2 - 140, 'GAME OVER', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '64px',
      color: '#ef4444', // Red-500
      fontStyle: 'bold',
      align: 'center'
    });
    this.titleText.setOrigin(0.5, 0.5);
    this.add(this.titleText);

    // 3. Stats text labels (arranged in a neat dashboard format)
    const statsConfig = {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '20px',
      color: '#f8fafc'
    };

    this.scoreText = scene.add
      .text(centerX, GAME_HEIGHT / 2 - 40, 'Score: 0', statsConfig)
      .setOrigin(0.5, 0.5);
    this.add(this.scoreText);

    this.killsText = scene.add
      .text(centerX, GAME_HEIGHT / 2, 'Kills: 0', statsConfig)
      .setOrigin(0.5, 0.5);
    this.add(this.killsText);

    this.accuracyText = scene.add
      .text(centerX, GAME_HEIGHT / 2 + 40, 'Accuracy: 0%', statsConfig)
      .setOrigin(0.5, 0.5);
    this.add(this.accuracyText);

    this.timeText = scene.add
      .text(centerX, GAME_HEIGHT / 2 + 80, 'Time Survived: 00:00', statsConfig)
      .setOrigin(0.5, 0.5);
    this.add(this.timeText);

    // 4. Prompt Text
    this.promptText = scene.add.text(centerX, GAME_HEIGHT / 2 + 160, 'Press ENTER to Restart', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '22px',
      color: '#38bdf8', // Neon Sky Blue
      fontStyle: 'bold'
    });
    this.promptText.setOrigin(0.5, 0.5);
    this.add(this.promptText);

    // Add blink tween to the restart prompt
    scene.tweens.add({
      targets: this.promptText,
      alpha: 0.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Hide container by default
    this.setVisible(false);
    this.setAlpha(0);
    this.setScrollFactor(0);
    this.setDepth(9999); // Place on top of everything

    // 5. Register overlay events
    scene.events.on(GAME_EVENTS.GAME_OVER, this.show, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);

    scene.add.existing(this);
  }

  /**
   * Displays the game over screens, sets final metrics, and binds restart listener.
   */
  private show(stats: { score: number; kills: number; accuracy: number; time: number }): void {
    if (this.isShown) return;
    this.isShown = true;

    // Set stats values
    this.scoreText.setText(`Score: ${stats.score}`);
    this.killsText.setText(`Kills: ${stats.kills}`);
    this.accuracyText.setText(`Accuracy: ${stats.accuracy}%`);

    const minutes = Math.floor(stats.time / 60);
    const seconds = stats.time % 60;
    this.timeText.setText(
      `Time Survived: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    );

    this.setVisible(true);

    // Fade overlay in slowly
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 500,
      ease: 'Power2',
      onComplete: () => {
        // Register ENTER key listener after animation completes
        if (this.scene.input.keyboard) {
          this.enterKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
          this.enterKey.once('down', this.triggerRestart, this);
        }
      }
    });
  }

  /**
   * Fires the request-restart action and hides the overlay.
   */
  private triggerRestart(): void {
    this.scene.events.emit(GAME_EVENTS.REQUEST_RESTART);
    this.hide();
  }

  /**
   * Fades out and disables overlay elements.
   */
  private hide(): void {
    if (!this.isShown) return;
    this.isShown = false;

    // Remove key listener immediately
    if (this.enterKey) {
      this.enterKey.off('down');
      this.enterKey = null;
    }

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        this.setVisible(false);
      }
    });
  }

  private cleanup(): void {
    this.scene.events.off(GAME_EVENTS.GAME_OVER, this.show, this);
    if (this.enterKey) {
      this.enterKey.off('down');
      this.enterKey = null;
    }
  }
}
