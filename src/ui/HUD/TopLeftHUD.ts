import Phaser from 'phaser';
import { PLAYER, GAME_EVENTS } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { Spacing } from '@/theme/Spacing';
import { UIText } from '@/theme/UIText';
import { LayoutManager } from '@/ui/LayoutManager';
import { ActiveBuff } from '@/systems/PowerUpSystem';

/**
 * TopLeftHUD — Unified Health & Status Card.
 *
 * Displays Health Bar, Health Values, Shield charges, and Active Buffs
 * inside a single, styled arcade-style panel card with smooth animations.
 */
export class TopLeftHUD extends Phaser.GameObjects.Container {
  // UI Objects
  private cardBg: Phaser.GameObjects.Graphics;
  private healthTrack: Phaser.GameObjects.Graphics;
  private healthFill: Phaser.GameObjects.Graphics;
  
  private healthLabelText: Phaser.GameObjects.Text;
  private healthValText: Phaser.GameObjects.Text;
  private shieldText: Phaser.GameObjects.Text;
  private buffTexts: Phaser.GameObjects.Text[] = [];

  // Data State
  private maxHealth: number = PLAYER.MAX_HEALTH;
  private currentHealth: number = PLAYER.MAX_HEALTH;
  private displayHealth: number = PLAYER.MAX_HEALTH;
  private shieldCharges = 0;
  private activeBuffs: ActiveBuff[] = [];

  // Layout Constants
  private readonly cardWidth = 280;
  private currentCardHeight = 60;

  constructor(scene: Phaser.Scene, layout: LayoutManager) {
    const pos = layout.topLeft();
    super(scene, pos.x, pos.y);

    // 1. Initialize card background graphics
    this.cardBg = scene.add.graphics();
    this.add(this.cardBg);

    // 2. Health Title & Values
    this.healthLabelText = scene.add.text(Spacing.internalPadding, Spacing.internalPadding, UIText.health, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xs,
      color: Colors.textSecondary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0, 0);

    this.healthValText = scene.add.text(this.cardWidth - Spacing.internalPadding, Spacing.internalPadding, `${PLAYER.MAX_HEALTH} / ${PLAYER.MAX_HEALTH}`, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.textPrimary,
      fontStyle: Typography.weight.bold,
    }).setOrigin(1, 0);

    this.add([this.healthLabelText, this.healthValText]);

    // 3. Health Bar graphics
    this.healthTrack = scene.add.graphics();
    this.healthFill = scene.add.graphics();
    this.add([this.healthTrack, this.healthFill]);

    // 4. Shield Text (positioned dynamically)
    this.shieldText = scene.add.text(Spacing.internalPadding, 0, '', {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.sm,
      color: Colors.buffShield,
      fontStyle: Typography.weight.bold,
    }).setOrigin(0, 0);
    this.add(this.shieldText);

    this.setScrollFactor(0).setDepth(UIConstants.depth.hud as number);
    (scene.add as unknown as { existing: (go: unknown) => void }).existing(this);

    // Draw initial state
    this.redrawCard();

    // Bind event bus listeners
    scene.events.on(GAME_EVENTS.HEALTH_CHANGED, this.onHealthChanged, this);
    scene.events.on(GAME_EVENTS.SHIELD_CHANGED, this.onShieldChanged, this);
    scene.events.on(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

    // Responsive layout updating
    scene.events.on('layout-updated', () => {
      const p = layout.topLeft();
      this.setPosition(p.x, p.y);
    });
  }

  // ---------------------------------------------------------------------------
  // Card Redrawing & Formatting
  // ---------------------------------------------------------------------------

  private redrawCard(): void {
    // 1. Calculate dynamic height based on active elements
    let targetHeight = Spacing.internalPadding * 2 + 18 + 14; // Padding + Label + Bar space
    
    const showShield = this.shieldCharges > 0;
    const showBuffs = this.activeBuffs.length > 0;

    if (showShield) {
      targetHeight += 20;
    }
    if (showBuffs) {
      targetHeight += this.activeBuffs.length * 20;
    }

    // Add extra bottom padding
    targetHeight += 4;

    this.currentCardHeight = targetHeight;

    // 2. Draw card background (semi-transparent panel slate-900)
    this.cardBg.clear();
    // Inner fill (rgba slate-900)
    const cardBgHex = parseInt(Colors.bgPanel.replace('#', ''), 16);
    this.cardBg.fillStyle(cardBgHex, 0.75);
    this.cardBg.fillRoundedRect(0, 0, this.cardWidth, this.currentCardHeight, Spacing.borderRadius);
    
    // Outer border outline
    const cardBorderHex = parseInt(Colors.bgCardBorder.replace('#', ''), 16);
    this.cardBg.lineStyle(1.5, cardBorderHex, 0.5);
    this.cardBg.strokeRoundedRect(0, 0, this.cardWidth, this.currentCardHeight, Spacing.borderRadius);

    // 3. Draw health bar track
    const barX = Spacing.internalPadding;
    const barY = Spacing.internalPadding + 18;
    const barW = this.cardWidth - Spacing.internalPadding * 2;
    const barH = 10;

    this.healthTrack.clear();
    const trackBgHex = parseInt(Colors.bgCard.replace('#', ''), 16);
    this.healthTrack.fillStyle(trackBgHex, 1);
    this.healthTrack.fillRoundedRect(barX, barY, barW, barH, 3);
    this.healthTrack.lineStyle(1, cardBorderHex, 0.4);
    this.healthTrack.strokeRoundedRect(barX, barY, barW, barH, 3);

    // 4. Draw health bar fill
    this.healthFill.clear();
    const ratio = this.displayHealth / this.maxHealth;
    const fillHexColor = ratio <= 0.25 ? Colors.hex.danger : ratio <= 0.5 ? Colors.hex.warning : Colors.hex.success;
    
    if (this.displayHealth > 0) {
      this.healthFill.fillStyle(fillHexColor, 1);
      this.healthFill.fillRoundedRect(barX, barY, Math.max(3, barW * ratio), barH, 3);
    }

    // Update label values
    this.healthValText.setText(`${Math.round(this.currentHealth)} / ${this.maxHealth}`);

    // 5. Position Shield charges row
    let currentY = barY + barH + Spacing.sm;
    if (showShield) {
      this.shieldText.setVisible(true);
      this.shieldText.setPosition(Spacing.internalPadding, currentY);
      this.shieldText.setText(`🛡 ${UIText.shield.toUpperCase()}: ${'█ '.repeat(this.shieldCharges)}`);
      currentY += 20;
    } else {
      this.shieldText.setVisible(false);
    }

    // 6. Draw Buff items
    this.buffTexts.forEach((t) => t.destroy());
    this.buffTexts = [];

    this.activeBuffs.forEach((buff) => {
      const secs = Math.ceil(buff.durationRemaining / 1000);
      const icon = this.getBuffIcon(buff.name);
      const t = this.scene.add.text(Spacing.internalPadding, currentY, `${icon} ${buff.name.toUpperCase()}: ${secs}s`, {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.xs,
        color: buff.color,
        fontStyle: Typography.weight.bold,
      }).setOrigin(0, 0);

      this.add(t);
      this.buffTexts.push(t);
      currentY += 20;
    });
  }

  private getBuffIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('rapid')) return '⚡';
    if (n.includes('damage')) return '⚔️';
    if (n.includes('speed')) return '🚀';
    return '⭐';
  }

  // ---------------------------------------------------------------------------
  // Event callbacks
  // ---------------------------------------------------------------------------

  private onHealthChanged(value: number): void {
    const clamped = Math.max(0, Math.min(this.maxHealth, value));
    const isDamage = clamped < this.currentHealth;
    this.currentHealth = clamped;

    this.scene.tweens.add({
      targets: this,
      displayHealth: clamped,
      duration: 200,
      ease: 'Cubic.easeOut',
      onUpdate: () => this.redrawCard(),
    });

    if (isDamage) {
      // Shake health card slightly on damage
      this.scene.tweens.add({
        targets: this,
        x: this.x + 4,
        duration: 50,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          // Reset coordinate exactly
          const pos = (this.scene as unknown as { layoutManager: LayoutManager }).layoutManager.topLeft();
          this.x = pos.x;
        }
      });
    }
  }

  private onShieldChanged(charges: number): void {
    this.shieldCharges = charges;
    this.redrawCard();
  }

  private onBuffsUpdated(buffs: ActiveBuff[]): void {
    this.activeBuffs = buffs;
    this.redrawCard();
  }

  private onShutdown(): void {
    this.scene.events.off(GAME_EVENTS.HEALTH_CHANGED, this.onHealthChanged, this);
    this.scene.events.off(GAME_EVENTS.SHIELD_CHANGED, this.onShieldChanged, this);
    this.scene.events.off(GAME_EVENTS.BUFFS_UPDATED, this.onBuffsUpdated, this);
  }
}
