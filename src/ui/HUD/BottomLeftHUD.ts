import Phaser from 'phaser';
import { GAME_EVENTS } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { Spacing } from '@/theme/Spacing';
import { UIText } from '@/theme/UIText';
import { UILayoutManager, UILayout } from '@/ui/UILayoutManager';
import { ActiveBuff } from '@/systems/PowerUpSystem';

/**
 * BottomLeftHUD — Unified Weapon Card.
 *
 * Displays the current weapon name, level, and active firing status (e.g.
 * RAPID FIRE or DAMAGE BOOST) in a themed card container.
 */
export class BottomLeftHUD extends Phaser.GameObjects.Container {
  private cardBg: Phaser.GameObjects.Graphics;
  
  private labelText: Phaser.GameObjects.Text;
  private weaponNameText: Phaser.GameObjects.Text;
  private statusText: Phaser.GameObjects.Text;

  private currentWeaponName = 'Default Blaster';
  private currentWeaponLevel = 1;
  private activeStatus = 'READY';
  private statusColor: string = Colors.success;

  private cardWidth = 240;
  private cardHeight = 85;

  constructor(scene: Phaser.Scene, layoutMgr: UILayoutManager) {
    const l = layoutMgr.get();
    super(scene, l.anchors.bottomLeft.x, l.anchors.bottomLeft.y - 85);

    // 1. Background Graphics
    this.cardBg = scene.add.graphics();
    this.add(this.cardBg);

    // 2. Card Label (Orange/Warning Theme Accent)
    this.labelText = scene.add.text(Spacing.internalPadding, Spacing.internalPadding, UIText.weapon, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xs,
      color: Colors.warning, // Orange accent color for weapons
      fontStyle: Typography.weight.bold,
    }).setOrigin(0, 0);
    this.add(this.labelText);

    // 3. Weapon Name
    this.weaponNameText = scene.add.text(Spacing.internalPadding, Spacing.internalPadding + 14, this.currentWeaponName, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.md,
      color: Colors.textPrimary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0, 0);
    this.add(this.weaponNameText);

    // 4. Status Indicator (Level & Active Modifiers)
    this.statusText = scene.add.text(Spacing.internalPadding, Spacing.internalPadding + 38, `LV.${this.currentWeaponLevel}  |  STATUS: ${this.activeStatus}`, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.success,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0, 0);
    this.add(this.statusText);

    this.setScrollFactor(0).setDepth(UIConstants.depth.hud as number);
    (scene.add as unknown as { existing: (go: unknown) => void }).existing(this);

    this.updateLayout(l);

    // Event listeners
    scene.events.on(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
    scene.events.on(GAME_EVENTS.GAME_RESTARTED, this.onRestart, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

    // Responsive position updating
    scene.events.on('layout-updated', (newLayout: UILayout) => {
      this.updateLayout(newLayout);
    });
  }

  private updateLayout(l: UILayout): void {
    if (l.isPortrait) {
      this.cardWidth = l.weaponCardWidth; // Usually 180 on mobile
      const posX = l.anchors.bottomLeft.x;
      const posY = l.joystickPosition.y - (l.joystickBaseSize / 2) - l.gap - this.cardHeight;
      this.setPosition(posX, posY);
    } else {
      this.cardWidth = l.weaponCardWidth;
      const posX = l.anchors.bottomLeft.x;
      const posY = l.anchors.bottomLeft.y - this.cardHeight;
      this.setPosition(posX, posY);
    }
    
    // Adjust font size on mobile to fit weaponCardWidth if needed
    if (l.isPortrait) {
      this.weaponNameText.setFontSize(parseInt(Typography.size.sm, 10) || 14);
      this.statusText.setFontSize(parseInt(Typography.size.xs, 10) || 12);
    } else {
      this.weaponNameText.setFontSize(parseInt(Typography.size.md, 10) || 16);
      this.statusText.setFontSize(parseInt(Typography.size.sm, 10) || 14);
    }

    this.drawCard();
  }

  private drawCard(): void {
    this.cardBg.clear();
    // Inner fill (rgba slate-900)
    const cardBgHex = parseInt(Colors.bgPanel.replace('#', ''), 16);
    this.cardBg.fillStyle(cardBgHex, 0.75);
    this.cardBg.fillRoundedRect(0, 0, this.cardWidth, this.cardHeight, Spacing.borderRadius);
    
    // Outer border outline (orange weapon tint)
    const cardBorderHex = parseInt(Colors.warning.replace('#', ''), 16);
    this.cardBg.lineStyle(1.5, cardBorderHex, 0.4);
    this.cardBg.strokeRoundedRect(0, 0, this.cardWidth, this.cardHeight, Spacing.borderRadius);
  }

  public setWeaponName(name: string): void {
    this.currentWeaponName = name;
    this.weaponNameText.setText(name);
  }

  private onBuffsUpdated(buffs: ActiveBuff[]): void {
    const hasRapid = buffs.some((b) => b.name.toLowerCase().includes('rapid'));
    const hasDamage = buffs.some((b) => b.name.toLowerCase().includes('damage'));

    if (hasRapid && hasDamage) {
      this.activeStatus = 'OVERCHARGED!';
      this.statusColor = Colors.danger;
    } else if (hasRapid) {
      this.activeStatus = 'RAPID FIRE';
      this.statusColor = Colors.warning;
    } else if (hasDamage) {
      this.activeStatus = 'DAMAGE BOOST';
      this.statusColor = Colors.danger;
    } else {
      this.activeStatus = 'READY';
      this.statusColor = Colors.success;
    }

    this.statusText.setText(`LV.${this.currentWeaponLevel}  |  STATUS: ${this.activeStatus}`);
    this.statusText.setColor(this.statusColor);
  }

  private onRestart(): void {
    this.currentWeaponLevel = 1;
    this.activeStatus = 'READY';
    this.statusColor = Colors.success;
    this.statusText.setText(`LV.${this.currentWeaponLevel}  |  STATUS: ${this.activeStatus}`);
    this.statusText.setColor(this.statusColor);
  }

  private onShutdown(): void {
    this.scene.events.off(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
    this.scene.events.off(GAME_EVENTS.GAME_RESTARTED, this.onRestart, this);
  }
}
