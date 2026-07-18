import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';

/**
 * SettingsOverlay — accessible from PauseMenu.
 * Contains placeholder sliders and working toggles for FPS, Debug, Fullscreen.
 */
export class SettingsOverlay extends Phaser.GameObjects.Container implements Screen {
  private animator: UIAnimator;
  private onCloseCallback?: () => void;

  private showFpsEnabled = false;


  constructor(scene: Phaser.Scene, onClose?: () => void) {
    super(scene, 0, 0);
    this.animator = new UIAnimator(scene);
    this.onCloseCallback = onClose;

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const panelW = 440;
    const panelH = 360;

    // Dark overlay
    const bg = scene.add.graphics();
    bg.fillStyle(Colors.hex.bgDeep, 0.85);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.add(bg);

    // Panel
    const panel = scene.add.graphics();
    panel.fillStyle(Colors.hex.bgCard, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    panel.lineStyle(2, Colors.hex.primaryDark, 0.5);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, UIConstants.radius.lg);
    this.add(panel);

    // Title
    const title = scene.add.text(cx, cy - 155, UIText.settingsTitle, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xl,
      color: Colors.primary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0.5);
    this.add(title);

    // Divider
    const divider = scene.add.graphics();
    divider.lineStyle(1, Colors.hex.bgCardBorder, 0.6);
    divider.lineBetween(cx - panelW / 2 + 20, cy - 125, cx + panelW / 2 - 20, cy - 125);
    this.add(divider);

    let rowY = cy - 100;
    const rowStep = 48;

    // Music volume (placeholder)
    this.addRow(scene, cx, rowY, UIText.musicVolume, '🎵 ████░░░░ 70%', Colors.textSecondary);
    rowY += rowStep;

    // SFX volume (placeholder)
    this.addRow(scene, cx, rowY, UIText.sfxVolume, '🔊 ██████░░ 80%', Colors.textSecondary);
    rowY += rowStep;

    // Show FPS toggle
    this.addToggle(scene, cx, rowY, UIText.showFps, this.showFpsEnabled, (enabled) => {
      this.showFpsEnabled = enabled;
      scene.events.emit('settings-show-fps', enabled);
    });
    rowY += rowStep;

    // Fullscreen toggle
    this.addToggle(scene, cx, rowY, UIText.fullscreen, false, (enabled) => {
      if (enabled) {
        scene.scale.startFullscreen();
      } else {
        scene.scale.stopFullscreen();
      }
    });
    rowY += rowStep;

    // Control scheme (read-only display)
    const controlLabel = scene.sys.game.device.input.touch
      ? UIText.controlTouch
      : UIText.controlKeyboard;
    this.addRow(scene, cx, rowY, UIText.controlScheme, controlLabel, Colors.info);

    // Close button
    this.makeButton(scene, cx, cy + 145, UIText.close, Colors.primary, () => {
      this.onCloseCallback?.();
    });

    this.setScrollFactor(0).setDepth(UIConstants.depth.overlay);
    this.setVisible(false).setAlpha(0);
    scene.add.existing(this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy(true));
  }

  private addRow(
    scene: Phaser.Scene,
    cx: number,
    y: number,
    label: string,
    value: string,
    valueColor: string
  ): void {
    const row = scene.add.text(cx - 180, y, label, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
    }).setOrigin(0, 0.5);
    this.add(row);

    const val = scene.add.text(cx + 180, y, value, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: valueColor,
    }).setOrigin(1, 0.5);
    this.add(val);
  }

  private addToggle(
    scene: Phaser.Scene,
    cx: number,
    y: number,
    label: string,
    initial: boolean,
    onChange: (enabled: boolean) => void
  ): void {
    const labelText = scene.add.text(cx - 180, y, label, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
    }).setOrigin(0, 0.5);
    this.add(labelText);

    let enabled = initial;
    const toggle = scene.add
      .text(cx + 180, y, enabled ? '[ ON ]' : '[ OFF ]', {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.sm,
        color: enabled ? Colors.success : Colors.textMuted,
        fontStyle: Typography.weight.bold,
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true });

    toggle.on('pointerdown', () => {
      enabled = !enabled;
      toggle.setText(enabled ? '[ ON ]' : '[ OFF ]');
      toggle.setColor(enabled ? Colors.success : Colors.textMuted);
      onChange(enabled);
    });
    toggle.on('pointerover', () => toggle.setScale(1.05));
    toggle.on('pointerout', () => toggle.setScale(1.0));

    this.add(toggle);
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
