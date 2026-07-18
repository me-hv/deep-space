import Phaser from 'phaser';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';

/**
 * WaveBanner — animated announcement banner shown at start / complete of waves.
 *
 * Appears, slides + fades in, displays for 3 seconds, then slides + fades out.
 * Uses the centralized theme tokens and UIAnimator principles.
 */
export class WaveBanner extends Phaser.GameObjects.Container {
  private topLine: Phaser.GameObjects.Text;
  private bannerText: Phaser.GameObjects.Text;
  private bottomLine: Phaser.GameObjects.Text;

  private activeTween: Phaser.Tweens.Tween | null = null;
  private activeDelay: Phaser.Time.TimerEvent | null = null;

  private readonly centerY = GAME_HEIGHT / 2 - 80;
  private readonly slideDistance = 40;

  constructor(scene: Phaser.Scene) {
    super(scene, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 80);

    const borderStyle = {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.lg,
      color: Colors.primary,
      fontStyle: Typography.weight.bold,
    };

    // 1. Draw top border line
    this.topLine = scene.add.text(0, -45, '====================', borderStyle).setOrigin(0.5);
    this.add(this.topLine);

    // 2. Huge banner text (Huge size: '4xl')
    this.bannerText = scene.add.text(0, 0, 'WAVE 1', {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size['4xl'],
      color: Colors.textPrimary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0.5);
    this.add(this.bannerText);

    // 3. Draw bottom border line
    this.bottomLine = scene.add.text(0, 45, '====================', borderStyle).setOrigin(0.5);
    this.add(this.bottomLine);

    this.setScrollFactor(0).setDepth(UIConstants.depth.waveBanner as number);
    this.setVisible(false).setAlpha(0);

    // Event bus connections
    scene.events.on(GAME_EVENTS.WAVE_STARTED, this.announceWaveStarted, this);
    scene.events.on(GAME_EVENTS.WAVE_COMPLETED, this.announceWaveCompleted, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);

    scene.add.existing(this);
  }

  private announceWaveStarted(waveNumber: number): void {
    this.bannerText.setText(`WAVE ${waveNumber}`);
    this.bannerText.setColor(Colors.textPrimary);
    
    // Wave starting: wave color (Cyan/Primary)
    this.topLine.setColor(Colors.primary);
    this.bottomLine.setColor(Colors.primary);

    this.playSlideAnimation();
  }

  private announceWaveCompleted(): void {
    this.bannerText.setText('WAVE COMPLETE');
    this.bannerText.setColor(Colors.warning); // Yellow for complete
    this.topLine.setColor(Colors.warning);
    this.bottomLine.setColor(Colors.warning);

    this.playSlideAnimation();
  }

  /**
   * Slides in from above, pauses on screen, then slides out downwards.
   * Total animation lifecycle takes exactly 3.0 seconds.
   */
  private playSlideAnimation(): void {
    this.stopAnimations();

    this.setVisible(true);
    this.setAlpha(0);
    // Start above target position
    this.setPosition(GAME_WIDTH / 2, this.centerY - this.slideDistance);

    // 1. Slide + Fade In (400ms)
    this.activeTween = this.scene.tweens.add({
      targets: this,
      y: this.centerY,
      alpha: 1,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // 2. Display on screen (2200ms)
        this.activeDelay = this.scene.time.delayedCall(2200, () => {
          // 3. Slide + Fade Out downwards (400ms)
          this.activeTween = this.scene.tweens.add({
            targets: this,
            y: this.centerY + this.slideDistance,
            alpha: 0,
            duration: 400,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              this.setVisible(false);
              this.activeTween = null;
            }
          });
        });
      }
    });
  }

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
