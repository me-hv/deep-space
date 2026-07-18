import Phaser from 'phaser';
import { GAME_EVENTS, GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';

/**
 * GameOverOverlay — displayed when the player dies.
 * Supports both keyboard (ENTER) and touch (tap anywhere) to restart.
 */
export class GameOverOverlay extends Phaser.GameObjects.Container implements Screen {
  private titleText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private killsText: Phaser.GameObjects.Text;
  private accuracyText: Phaser.GameObjects.Text;
  private timeText: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;
  private animator: UIAnimator;

  private enterKey: Phaser.Input.Keyboard.Key | null = null;
  private isShown = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.animator = new UIAnimator(scene);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Dark overlay
    const bg = scene.add.graphics();
    bg.fillStyle(Colors.hex.bgDeep, 0.88);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.add(bg);

    // Panel card
    const panelW = 460;
    const panelH = 380;
    const panel = scene.add.graphics();
    panel.fillStyle(Colors.hex.bgCard, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    panel.lineStyle(2, Colors.hex.danger, 0.4);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    this.add(panel);

    // Title
    this.titleText = scene.add
      .text(cx, cy - 160, UIText.gameOver, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size['3xl'],
        color: Colors.danger,
        fontStyle: Typography.weight.bold,
        stroke: Colors.dangerDark,
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);
    this.add(this.titleText);

    // Divider
    const divider = scene.add.graphics();
    divider.lineStyle(1, Colors.hex.bgCardBorder, 0.6);
    divider.lineBetween(cx - panelW / 2 + 30, cy - 110, cx + panelW / 2 - 30, cy - 110);
    this.add(divider);

    // Stats
    const statsStyle = {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.lg,
      color: Colors.textPrimary,
      align: 'center' as const,
    };

    this.scoreText    = scene.add.text(cx, cy - 70, UIText.finalScore(0), statsStyle).setOrigin(0.5);
    this.killsText    = scene.add.text(cx, cy - 30, UIText.finalKills(0), statsStyle).setOrigin(0.5);
    this.accuracyText = scene.add.text(cx, cy + 10, UIText.finalAccuracy(0), statsStyle).setOrigin(0.5);
    this.timeText     = scene.add.text(cx, cy + 50, UIText.timeSurvived('00', '00'), statsStyle).setOrigin(0.5);
    this.add([this.scoreText, this.killsText, this.accuracyText, this.timeText]);

    // Prompt
    this.promptText = scene.add
      .text(cx, cy + 130, UIText.pressRestart, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.lg,
        color: Colors.primary,
        fontStyle: Typography.weight.bold,
        align: 'center',
        backgroundColor: 'rgba(56,189,248,0.08)',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.add(this.promptText);

    this.animator.pulse(this.promptText, 0.3, UIConstants.duration.verySlow);

    this.setScrollFactor(0).setDepth(UIConstants.depth.overlay);
    this.setVisible(false).setAlpha(0);

    scene.events.on(GAME_EVENTS.GAME_OVER, this.show, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    scene.add.existing(this);
  }

  // ---------------------------------------------------------------------------
  // Screen interface
  // ---------------------------------------------------------------------------

  public show(
    stats?: { score: number; kills: number; accuracy: number; time: number }
  ): void {
    if (this.isShown) return;
    this.isShown = true;

    if (stats) {
      this.scoreText.setText(UIText.finalScore(stats.score));
      this.killsText.setText(UIText.finalKills(stats.kills));
      this.accuracyText.setText(UIText.finalAccuracy(stats.accuracy));

      const mm = String(Math.floor(stats.time / 60)).padStart(2, '0');
      const ss = String(stats.time % 60).padStart(2, '0');
      this.timeText.setText(UIText.timeSurvived(mm, ss));
    }

    // On touch devices, update prompt text
    if (this.scene.sys.game.device.input.touch) {
      this.promptText.setText(UIText.tapRestart);
    }

    this.setVisible(true);
    this.setAlpha(0);
    this.setScale(0.8);
    
    this.animator.fadeIn(this, UIConstants.duration.slow as number, () => this.bindInput());
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.0,
      scaleY: 1.0,
      duration: UIConstants.duration.slow as number,
      ease: 'Back.easeOut',
    });
  }

  public hide(): void {
    if (!this.isShown) return;
    this.isShown = false;
    this.unbindInput();
    this.animator.fadeOut(this, UIConstants.duration.fast as number, () => {
      this.setVisible(false);
      this.setScale(1.0);
    });
  }

  // ---------------------------------------------------------------------------
  // Input binding
  // ---------------------------------------------------------------------------

  private bindInput(): void {
    // Keyboard restart
    if (this.scene.input.keyboard) {
      this.enterKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.enterKey.once('down', this.triggerRestart, this);
    }

    // Touch restart — tap the prompt button
    this.promptText.on('pointerdown', this.triggerRestart, this);
  }

  private unbindInput(): void {
    if (this.enterKey) {
      this.enterKey.off('down', this.triggerRestart, this);
      this.enterKey = null;
    }
    this.promptText.off('pointerdown', this.triggerRestart, this);
  }

  private triggerRestart(): void {
    this.scene.events.emit(GAME_EVENTS.REQUEST_RESTART);
    this.hide();
  }

  private cleanup(): void {
    this.scene.events.off(GAME_EVENTS.GAME_OVER, this.show, this);
    this.unbindInput();
  }
}
