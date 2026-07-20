import Phaser from 'phaser';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';

/**
 * PauseMenu — shown when the player presses ESC or the pause button.
 * Supports responsive sizing.
 */
export class PauseMenu extends Phaser.GameObjects.Container implements Screen {
  private animator: UIAnimator;

  private onResumeCallback?: () => void;
  private onSettingsCallback?: () => void;
  private onQuitCallback?: () => void;

  private bg: Phaser.GameObjects.Graphics;
  private panel: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private buttons: Phaser.GameObjects.Text[] = [];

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

    // Background Graphic
    this.bg = scene.add.graphics();
    this.add(this.bg);

    // Panel Graphic
    this.panel = scene.add.graphics();
    this.add(this.panel);

    // Title Text
    this.title = scene.add.text(0, 0, UIText.paused, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xl,
      color: Colors.primary,
      fontStyle: Typography.weight.bold,
      stroke: Colors.primaryDark,
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.title);

    this.setScrollFactor(0).setDepth(UIConstants.depth.overlay);
    this.setVisible(false).setAlpha(0);
    scene.add.existing(this);

    // Initial Layout build
    this.rebuildMenu();

    scene.events.on('layout-updated', this.rebuildMenu, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  private rebuildMenu(): void {
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const cam = this.scene.cameras.main;
    const cx = cam.centerX;
    const cy = cam.centerY;
    const isPortrait = h > w;

    const panelW = isPortrait ? Math.min(w - 32, 320) : 340;
    const panelH = 300;

    // Position container at camera center
    this.setPosition(cx, cy);

    // 1. Backdrop (centered at 0, 0)
    this.bg.clear();
    this.bg.fillStyle(Colors.hex.bgDeep, 0.82);
    this.bg.fillRect(-cx, -cy, w, h);

    // 2. Panel (centered at 0, 0)
    this.panel.clear();
    const cardBgHex = parseInt(Colors.bgPanel.replace('#', ''), 16);
    this.panel.fillStyle(cardBgHex, 1);
    this.panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);
    const borderHex = parseInt(Colors.hex.primary ? '0x38bdf8' : Colors.primary.replace('#', ''), 16);
    this.panel.lineStyle(2, borderHex, 0.5);
    this.panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);

    // 3. Title position (relative to container center)
    this.title.setPosition(0, -110);

    // 4. Buttons position (relative to container center)
    this.buttons.forEach((btn) => btn.destroy());
    this.buttons = [];

    this.makeButton(0, -40, UIText.resume, Colors.primary, () => {
      this.onResumeCallback?.();
    });

    this.makeButton(0, 20, UIText.settings, Colors.textPrimary, () => {
      this.onSettingsCallback?.();
    });

    this.makeButton(0, 80, UIText.quitToMenu, Colors.danger, () => {
      this.onQuitCallback?.();
    });
  }

  private makeButton(
    x: number,
    y: number,
    label: string,
    color: string,
    onClick: () => void
  ): void {
    const btn = this.scene.add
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
    this.buttons.push(btn);
  }

  public show(): void {
    this.setVisible(true);
    this.rebuildMenu();
    this.animator.fadeIn(this);
  }

  public hide(): void {
    this.animator.fadeOut(this, UIConstants.duration.fast as number, () => this.setVisible(false));
  }

  private cleanup(): void {
    this.scene.events.off('layout-updated', this.rebuildMenu, this);
    this.destroy(true);
  }
}
