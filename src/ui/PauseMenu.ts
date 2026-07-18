import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';

/**
 * PauseMenu — shown when the player presses ESC or the pause button.
 * Supports both keyboard (ESC to resume) and touch (tap Resume button).
 */
export class PauseMenu extends Phaser.GameObjects.Container implements Screen {
  private animator: UIAnimator;

  private onResumeCallback?: () => void;
  private onSettingsCallback?: () => void;
  private onQuitCallback?: () => void;

  constructor(
    scene: Phaser.Scene,
    onResume?: () => void,
    onSettings?: () => void,
    onQuit?: () => void
  ) {
    super(scene, 0, 0);
    this.animator = new UIAnimator(scene);
    this.onResumeCallback = onResume;
    this.onSettingsCallback = onSettings;
    this.onQuitCallback = onQuit;

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Dark overlay background
    const bg = scene.add.graphics();
    bg.fillStyle(Colors.hex.bgDeep, 0.82);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.add(bg);

    // Panel card
    const panelW = 340;
    const panelH = 300;
    const panel = scene.add.graphics();
    panel.fillStyle(Colors.hex.bgCard, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    panel.lineStyle(2, Colors.hex.primary, 0.5);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    this.add(panel);

    // Title
    const title = scene.add.text(cx, cy - 110, UIText.paused, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xl,
      color: Colors.primary,
      fontStyle: Typography.weight.bold,
      stroke: Colors.primaryDark,
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);
    this.add(title);

    // Buttons
    this.makeButton(scene, cx, cy - 40, UIText.resume, Colors.primary, () => {
      this.onResumeCallback?.();
    });

    this.makeButton(scene, cx, cy + 20, UIText.settings, Colors.textPrimary, () => {
      this.onSettingsCallback?.();
    });

    this.makeButton(scene, cx, cy + 80, UIText.quitToMenu, Colors.danger, () => {
      this.onQuitCallback?.();
    });

    this.setScrollFactor(0).setDepth(UIConstants.depth.overlay);
    this.setVisible(false).setAlpha(0);
    scene.add.existing(this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy(true));
  }

  private makeButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    color: string,
    onClick: () => void
  ): void {
    const btn = scene.add
      .text(x, y, label, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.lg,
        color,
        fontStyle: Typography.weight.bold,
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: { x: 24, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setScale(1.06));
    btn.on('pointerout', () => btn.setScale(1.0));
    btn.on('pointerdown', () => {
      this.animator.bounce(btn);
      onClick();
    });

    this.add(btn);
  }

  public show(): void {
    this.setVisible(true);
    this.animator.fadeIn(this);
  }

  public hide(): void {
    this.animator.fadeOut(this, UIConstants.duration.fast as number, () => this.setVisible(false));
  }
}
