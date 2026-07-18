import Phaser from 'phaser';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class WaveBanner extends Phaser.GameObjects.Container {
  private topLine: Phaser.GameObjects.Text;
  private bannerText: Phaser.GameObjects.Text;
  private bottomLine: Phaser.GameObjects.Text;

  private activeTween: Phaser.Tweens.Tween | null = null;
  private activeDelay: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 80);

    const borderStyle = {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '28px',
      color: '#38bdf8', // Neon Sky Blue
      fontWeight: 'bold'
    };

    // 1. Draw top line boundary
    this.topLine = scene.add.text(0, -45, '--------------------', borderStyle).setOrigin(0.5);
    this.add(this.topLine);

    // 2. Draw title text
    this.bannerText = scene.add
      .text(0, 0, 'WAVE 1', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '44px',
        color: '#f8fafc', // Slate-50 off-white
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    this.add(this.bannerText);

    // 3. Draw bottom line boundary
    this.bottomLine = scene.add.text(0, 45, '--------------------', borderStyle).setOrigin(0.5);
    this.add(this.bottomLine);

    // Setup positions and visibility defaults
    this.setScrollFactor(0);
    this.setDepth(500); // Renders above standard HUD stats
    this.setVisible(false);
    this.setAlpha(0);

    // 4. Bind event bus listeners to automate announcements display
    scene.events.on(GAME_EVENTS.WAVE_STARTED, this.announceWaveStarted, this);
    scene.events.on(GAME_EVENTS.WAVE_COMPLETED, this.announceWaveCompleted, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);

    scene.add.existing(this);
  }

  /**
   * Triggers the animation sequence for wave starting.
   */
  private announceWaveStarted(waveNumber: number): void {
    this.bannerText.setText(`WAVE ${waveNumber}`);
    this.bannerText.setColor('#f8fafc'); // White for starting banner
    this.topLine.setColor('#38bdf8'); // Sky blue borders
    this.bottomLine.setColor('#38bdf8');

    this.playAnimation();
  }

  /**
   * Triggers the animation sequence for wave completion.
   */
  private announceWaveCompleted(): void {
    this.bannerText.setText('WAVE COMPLETE');
    this.bannerText.setColor('#eab308'); // Amber yellow for complete banner
    this.topLine.setColor('#eab308');
    this.bottomLine.setColor('#eab308');

    this.playAnimation();
  }

  /**
   * Handles scale, fade, and translation tweens for non-blocking banners.
   */
  private playAnimation(): void {
    // Cancel any active tweens or delay timers
    this.stopAnimations();

    this.setVisible(true);
    this.setAlpha(0);
    this.setScale(0.85);

    // 1. Fade In & Scale Up Tween
    this.activeTween = this.scene.tweens.add({
      targets: this,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 350,
      ease: 'Back.easeOut',
      onComplete: () => {
        // 2. Pause on screen for 1.2 seconds, then fade out
        this.activeDelay = this.scene.time.delayedCall(1200, () => {
          this.activeTween = this.scene.tweens.add({
            targets: this,
            alpha: 0,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 350,
            ease: 'Quad.easeIn',
            onComplete: () => {
              this.setVisible(false);
              this.activeTween = null;
            }
          });
        });
      }
    });
  }

  /**
   * Stops active animations and timers safely.
   */
  private stopAnimations(): void {
    if (this.activeTween) {
      this.activeTween.stop();
      this.activeTween = null;
    }
    if (this.activeDelay) {
      this.activeDelay.destroy();
      this.activeDelay = null;
    }
  }

  private cleanup(): void {
    this.scene.events.off(GAME_EVENTS.WAVE_STARTED, this.announceWaveStarted, this);
    this.scene.events.off(GAME_EVENTS.WAVE_COMPLETED, this.announceWaveCompleted, this);
    this.stopAnimations();
  }
}
