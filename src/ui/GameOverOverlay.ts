import Phaser from 'phaser';
import { GAME_EVENTS } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';

/**
 * GameOverOverlay — displayed when the player dies.
 * Supports responsive layout rendering.
 */
export class GameOverOverlay extends Phaser.GameObjects.Container implements Screen {
  private titleText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private killsText: Phaser.GameObjects.Text;
  private accuracyText: Phaser.GameObjects.Text;
  private timeText: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;
  private animator: UIAnimator;

  private bg: Phaser.GameObjects.Graphics;
  private panel: Phaser.GameObjects.Graphics;
  private divider: Phaser.GameObjects.Graphics;

  private enterKey: Phaser.Input.Keyboard.Key | null = null;
  private isShown = false;

  private latestStats = { score: 0, kills: 0, accuracy: 0, time: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.animator = new UIAnimator(scene);

    // Backdrop
    this.bg = scene.add.graphics();
    this.add(this.bg);

    // Panel
    this.panel = scene.add.graphics();
    this.add(this.panel);

    // Title
    this.titleText = scene.add
      .text(0, 0, UIText.gameOver, {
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
    this.divider = scene.add.graphics();
    this.add(this.divider);

    // Stats
    const statsStyle = {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.lg,
      color: Colors.textPrimary,
      align: 'center' as const,
    };

    this.scoreText    = scene.add.text(0, 0, UIText.finalScore(0), statsStyle).setOrigin(0.5);
    this.killsText    = scene.add.text(0, 0, UIText.finalKills(0), statsStyle).setOrigin(0.5);
    this.accuracyText = scene.add.text(0, 0, UIText.finalAccuracy(0), statsStyle).setOrigin(0.5);
    this.timeText     = scene.add.text(0, 0, UIText.timeSurvived('00', '00'), statsStyle).setOrigin(0.5);
    this.add([this.scoreText, this.killsText, this.accuracyText, this.timeText]);

    // Prompt
    this.promptText = scene.add
      .text(0, 0, UIText.pressRestart, {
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

    // Initial Layout build
    this.rebuildMenu();

    scene.events.on(GAME_EVENTS.GAME_OVER, this.show, this);
    scene.events.on('layout-updated', this.rebuildMenu, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    scene.add.existing(this);
  }

  private rebuildMenu(): void {
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const cam = this.scene.cameras.main;
    const cx = cam.centerX;
    const cy = cam.centerY;
    const isPortrait = h > w;

    const panelW = isPortrait ? Math.min(w - 32, 400) : 460;
    const panelH = isPortrait ? Math.min(h - 64, 420) : 380;

    // Position container at the camera center
    this.setPosition(cx, cy);

    // 1. Backdrop (centered at 0, 0)
    this.bg.clear();
    this.bg.fillStyle(Colors.hex.bgDeep, 0.88);
    this.bg.fillRect(-cx, -cy, w, h);

    // 2. Panel card (centered at 0, 0)
    this.panel.clear();
    const cardBgHex = parseInt(Colors.bgPanel.replace('#', ''), 16);
    this.panel.fillStyle(cardBgHex, 1);
    this.panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);
    const borderHex = parseInt(Colors.hex.danger ? '0xef4444' : Colors.danger.replace('#', ''), 16);
    this.panel.lineStyle(2, borderHex, 0.4);
    this.panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);

    // 3. Title position (relative to container center)
    this.titleText.setPosition(0, -panelH / 2 + 40);

    // 4. Divider position (relative to container center)
    this.divider.clear();
    const borderLineHex = parseInt(Colors.bgCardBorder.replace('#', ''), 16);
    this.divider.lineStyle(1, borderLineHex, 0.6);
    this.divider.lineBetween(-panelW / 2 + 30, -panelH / 2 + 80, panelW / 2 - 30, -panelH / 2 + 80);

    // 5. Stats positions (relative to container center)
    const step = isPortrait ? 36 : 40;
    let statY = -panelH / 2 + 120;

    this.scoreText.setPosition(0, statY);
    statY += step;
    this.killsText.setPosition(0, statY);
    statY += step;
    this.accuracyText.setPosition(0, statY);
    statY += step;
    this.timeText.setPosition(0, statY);

    // Update stats texts with current cached stats values
    this.scoreText.setText(UIText.finalScore(this.latestStats.score));
    this.killsText.setText(UIText.finalKills(this.latestStats.kills));
    this.accuracyText.setText(UIText.finalAccuracy(this.latestStats.accuracy));
    const mm = String(Math.floor(this.latestStats.time / 60)).padStart(2, '0');
    const ss = String(this.latestStats.time % 60).padStart(2, '0');
    this.timeText.setText(UIText.timeSurvived(mm, ss));

    // 6. Prompt position (relative to container center)
    this.promptText.setPosition(0, panelH / 2 - 45);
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
      this.latestStats = stats;
    }

    // On touch devices, update prompt text
    if (this.scene.sys.game.device.input.touch) {
      this.promptText.setText(UIText.tapRestart);
    } else {
      this.promptText.setText(UIText.pressRestart);
    }

    this.rebuildMenu();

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
    this.scene.events.off('layout-updated', this.rebuildMenu, this);
    this.unbindInput();
    this.destroy(true);
  }
}
