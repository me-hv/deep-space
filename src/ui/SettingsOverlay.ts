import Phaser from 'phaser';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';
import { UIAnimator } from '@/ui/UIAnimator';
import { Screen } from '@/ui/ScreenManager';
import { UILayoutManager } from '@/ui/UILayoutManager';

/**
 * SettingsOverlay — accessible from PauseMenu.
 * Fully responsive portrait/landscape settings menu.
 */
export class SettingsOverlay extends Phaser.GameObjects.Container implements Screen {
  private animator: UIAnimator;
  private layoutMgr: UILayoutManager;
  private onCloseCallback?: () => void;

  private bg: Phaser.GameObjects.Graphics;
  private panel: Phaser.GameObjects.Graphics;
  private divider: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private closeBtn?: Phaser.GameObjects.Text;

  private menuItems: Phaser.GameObjects.GameObject[] = [];

  constructor(scene: Phaser.Scene, layoutMgr: UILayoutManager, onClose?: () => void) {
    super(scene, 0, 0);
    this.animator = new UIAnimator(scene);
    this.layoutMgr = layoutMgr;
    this.onCloseCallback = onClose;

    // Initial graphic objects
    this.bg = scene.add.graphics();
    this.add(this.bg);

    this.panel = scene.add.graphics();
    this.add(this.panel);

    this.divider = scene.add.graphics();
    this.add(this.divider);

    this.title = scene.add.text(0, 0, UIText.settingsTitle, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xl,
      color: Colors.primary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0.5);
    this.add(this.title);

    this.setScrollFactor(0).setDepth(UIConstants.depth.overlay);
    this.setVisible(false).setAlpha(0);
    scene.add.existing(this);

    // Initial layout build
    this.rebuildMenu();

    // Listen to resize
    scene.events.on('layout-updated', this.rebuildMenu, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  private rebuildMenu(): void {
    const l = this.layoutMgr.get();
    const w = l.width;
    const h = l.height;
    const cam = this.scene.cameras.main;
    const cx = cam.centerX;
    const cy = cam.centerY;
    const isPortrait = l.isPortrait;

    const panelW = isPortrait ? Math.min(w - 32, 400) : 480;
    const panelH = isPortrait ? Math.min(h - 64, 460) : 380;

    // Position container at camera center
    this.setPosition(cx, cy);

    // 1. Dark backdrop (centered at 0, 0)
    this.bg.clear();
    this.bg.fillStyle(Colors.hex.bgDeep, 0.85);
    this.bg.fillRect(-cx, -cy, w, h);

    // 2. Main panel (centered at 0, 0)
    this.panel.clear();
    const cardBgHex = parseInt(Colors.bgPanel.replace('#', ''), 16);
    this.panel.fillStyle(cardBgHex, 1);
    this.panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);
    const borderHex = parseInt(Colors.hex.primaryDark ? '0x0284c7' : Colors.primaryDark.replace('#', ''), 16);
    this.panel.lineStyle(2, borderHex, 0.5);
    this.panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, UIConstants.radius.lg);

    // 3. Title position (relative to container center)
    this.title.setPosition(0, -panelH / 2 + 30);

    // 4. Divider position (relative to container center)
    this.divider.clear();
    const borderLineHex = parseInt(Colors.bgCardBorder.replace('#', ''), 16);
    this.divider.lineStyle(1, borderLineHex, 0.6);
    this.divider.lineBetween(-panelW / 2 + 20, -panelH / 2 + 60, panelW / 2 - 20, -panelH / 2 + 60);

    // 5. Clean up old interactive menu rows
    this.menuItems.forEach(item => item.destroy());
    this.menuItems = [];

    // 6. Draw settings options (relative to container center)
    let rowY = -panelH / 2 + 100;
    const rowStep = isPortrait ? 42 : 48;
    const labelX = -panelW / 2 + 30;
    const valX = panelW / 2 - 30;

    // LocalStorage keys
    const currentHudScale = localStorage.getItem('deep_space_hud_scale') || 'auto';
    const currentControlSize = localStorage.getItem('deep_space_control_size') || 'medium';
    const currentCameraZoom = localStorage.getItem('deep_space_camera_zoom') || '100%';
    const currentDebug = localStorage.getItem('deep_space_debug') || (l.isTouch ? 'off' : 'on');

    // Music Volume Row (Display only)
    this.addRow(labelX, valX, rowY, UIText.musicVolume, '🎵 ████░░░ 70%', Colors.textSecondary);
    rowY += rowStep;

    // SFX Volume Row (Display only)
    this.addRow(labelX, valX, rowY, UIText.sfxVolume, '🔊 ██████░ 80%', Colors.textSecondary);
    rowY += rowStep;

    // HUD Scale Selectable Toggle
    this.addMultiToggle(labelX, valX, rowY, 'HUD Scale', ['small', 'medium', 'large', 'auto'], currentHudScale, (val) => {
      localStorage.setItem('deep_space_hud_scale', val);
      this.layoutMgr.recompute();
    });
    rowY += rowStep;

    // Control Size Selectable Toggle (touch screen only)
    if (l.isTouch) {
      this.addMultiToggle(labelX, valX, rowY, 'Control Size', ['small', 'medium', 'large'], currentControlSize, (val) => {
        localStorage.setItem('deep_space_control_size', val);
        this.layoutMgr.recompute();
      });
      rowY += rowStep;
    }

    // Camera Zoom Selectable Toggle
    this.addMultiToggle(labelX, valX, rowY, 'Camera Zoom', ['80%', '100%', '120%'], currentCameraZoom, (val) => {
      localStorage.setItem('deep_space_camera_zoom', val);
      this.layoutMgr.recompute();
    });
    rowY += rowStep;

    // Debug Toggle
    this.addToggle(labelX, valX, rowY, 'Debug UI', currentDebug === 'on', (enabled) => {
      localStorage.setItem('deep_space_debug', enabled ? 'on' : 'off');
      this.layoutMgr.recompute();
    });
    rowY += rowStep;

    // Fullscreen Toggle
    this.addToggle(labelX, valX, rowY, UIText.fullscreen, false, (enabled) => {
      if (enabled) {
        this.scene.scale.startFullscreen();
      } else {
        this.scene.scale.stopFullscreen();
      }
    });

    // Close Button
    if (this.closeBtn) this.closeBtn.destroy();
    this.closeBtn = this.scene.add
      .text(0, panelH / 2 - 35, UIText.close, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.lg,
        color: Colors.primary,
        fontStyle: Typography.weight.bold,
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: { x: 24, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.closeBtn.on('pointerover', () => this.closeBtn?.setScale(1.05));
    this.closeBtn.on('pointerout', () => this.closeBtn?.setScale(1.0));
    this.closeBtn.on('pointerdown', () => {
      if (this.closeBtn) this.animator.bounce(this.closeBtn);
      this.onCloseCallback?.();
    });
    this.add(this.closeBtn);
  }

  private addRow(
    lx: number,
    rx: number,
    y: number,
    label: string,
    value: string,
    valueColor: string
  ): void {
    const row = this.scene.add.text(lx, y, label, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
    }).setOrigin(0, 0.5);
    this.add(row);
    this.menuItems.push(row);

    const val = this.scene.add.text(rx, y, value, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: valueColor,
    }).setOrigin(1, 0.5);
    this.add(val);
    this.menuItems.push(val);
  }

  private addToggle(
    lx: number,
    rx: number,
    y: number,
    label: string,
    initial: boolean,
    onChange: (enabled: boolean) => void
  ): void {
    const labelText = this.scene.add.text(lx, y, label, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
    }).setOrigin(0, 0.5);
    this.add(labelText);
    this.menuItems.push(labelText);

    let enabled = initial;
    const toggle = this.scene.add
      .text(rx, y, enabled ? '[ ON ]' : '[ OFF ]', {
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
    this.menuItems.push(toggle);
  }

  private addMultiToggle(
    lx: number,
    rx: number,
    y: number,
    label: string,
    options: string[],
    currentValue: string,
    onChange: (value: string) => void
  ): void {
    const labelText = this.scene.add.text(lx, y, label, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
    }).setOrigin(0, 0.5);
    this.add(labelText);
    this.menuItems.push(labelText);

    let index = options.indexOf(currentValue);
    if (index === -1) index = 0;

    const toggle = this.scene.add
      .text(rx, y, `[ ${options[index].toUpperCase()} ]`, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.sm,
        color: Colors.primary,
        fontStyle: Typography.weight.bold,
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true });

    toggle.on('pointerdown', () => {
      index = (index + 1) % options.length;
      const nextVal = options[index];
      toggle.setText(`[ ${nextVal.toUpperCase()} ]`);
      onChange(nextVal);
    });
    toggle.on('pointerover', () => toggle.setScale(1.05));
    toggle.on('pointerout', () => toggle.setScale(1.0));

    this.add(toggle);
    this.menuItems.push(toggle);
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
