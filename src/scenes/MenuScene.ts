import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';

export class MenuScene extends BaseScene {
  private stars!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private taglineText!: Phaser.GameObjects.Text;
  private promptText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private versionText!: Phaser.GameObjects.Text;

  constructor() {
    super(SceneKeys.MENU);
  }

  create(): void {
    this.fadeIn(600);

    // Background stars graphic
    this.stars = this.add.graphics();
    this.stars.setDepth(-10);

    // --- Title ---
    this.titleText = this.add.text(0, 0, UIText.gameTitle, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size['4xl'],
      color: Colors.primary,
      stroke: Colors.primaryDark,
      strokeThickness: 6,
      align: 'center',
    }).setOrigin(0.5);

    // Tagline
    this.taglineText = this.add.text(0, 0, '── TOP-DOWN ARCADE SHOOTER ──', {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.base,
      color: Colors.textMuted,
      align: 'center',
    }).setOrigin(0.5);

    // --- Start Prompt ---
    const isTouchDevice = this.sys.game.device.input.touch;
    const promptMsg = isTouchDevice ? UIText.tapStart : UIText.pressStart;

    this.promptText = this.add.text(0, 0, promptMsg, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xl,
      color: Colors.textPrimary,
      stroke: Colors.primaryDark,
      strokeThickness: 2,
      align: 'center',
      backgroundColor: 'rgba(56,189,248,0.07)',
      padding: { x: 28, y: 12 },
    }).setOrigin(0.5);

    // Blink animation
    this.tweens.add({
      targets: this.promptText,
      alpha: 0.2,
      duration: UIConstants.duration.verySlow,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Controls hint
    const hintMsg = isTouchDevice
      ? 'Left side — Move    Right side — Fire'
      : 'WASD / Arrow Keys — Move    Mouse — Aim    Click / Space — Fire';

    this.hintText = this.add.text(0, 0, hintMsg, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xs,
      color: Colors.textMuted,
      align: 'center',
    }).setOrigin(0.5);

    // Version
    this.versionText = this.add.text(0, 0, UIText.version, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xs,
      color: Colors.textMuted,
    }).setOrigin(1, 1);

    // Initial positioning
    this.updateLayout();

    // Listen to resize
    this.scale.on(Phaser.Scale.Events.RESIZE, this.updateLayout, this);

    // --- Input: Keyboard ENTER ---
    const enterKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    enterKey?.once('down', () => this.startGame());

    // --- Input: Touch / Click anywhere ---
    this.input.once(Phaser.Input.Events.POINTER_UP, () => this.startGame());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.updateLayout, this);
    });
  }

  private updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const isPortrait = h > w;

    // Reposition Text Elements
    this.titleText.setPosition(cx, cy - (isPortrait ? 120 : 100));
    this.titleText.setFontSize(isPortrait ? parseInt(Typography.size['2xl'], 10) || 32 : parseInt(Typography.size['4xl'], 10) || 64);

    this.taglineText.setPosition(cx, cy - (isPortrait ? 52 : 32));
    this.taglineText.setFontSize(isPortrait ? parseInt(Typography.size.xs, 10) || 12 : parseInt(Typography.size.base, 10) || 15);

    this.promptText.setPosition(cx, cy + (isPortrait ? 80 : 60));
    this.promptText.setFontSize(isPortrait ? parseInt(Typography.size.md, 10) || 16 : parseInt(Typography.size.xl, 10) || 28);

    this.hintText.setPosition(cx, cy + (isPortrait ? 160 : 130));
    this.hintText.setFontSize(isPortrait ? 10 : parseInt(Typography.size.xs, 10) || 11);

    this.versionText.setPosition(w - 20, h - 20);

    // Re-draw background stars
    this.stars.clear();
    let seed = 99887;
    const rng = () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); };
    for (let i = 0; i < 150; i++) {
      this.stars.fillStyle(0xffffff, 0.1 + rng() * 0.4);
      this.stars.fillCircle(rng() * w, rng() * h, 0.8 + rng() * 1.8);
    }
  }

  private startGame(): void {
    this.transitionTo(SceneKeys.GAME, 600);
  }
}
