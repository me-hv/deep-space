import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { UIText } from '@/theme/UIText';

export class MenuScene extends BaseScene {
  constructor() {
    super(SceneKeys.MENU);
  }

  create(): void {
    this.fadeIn(600);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Starfield background
    const stars = this.add.graphics();
    let seed = 99887;
    const rng = () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); };
    for (let i = 0; i < 150; i++) {
      stars.fillStyle(0xffffff, 0.1 + rng() * 0.4);
      stars.fillCircle(rng() * GAME_WIDTH, rng() * GAME_HEIGHT, 0.8 + rng() * 1.8);
    }
    stars.setDepth(-10);

    // --- Title ---
    this.add.text(cx, cy - 100, UIText.gameTitle, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size['4xl'],
      color: Colors.primary,
      stroke: Colors.primaryDark,
      strokeThickness: 6,
      align: 'center',
    }).setOrigin(0.5);

    // Subtitle / tagline
    this.add.text(cx, cy - 32, '── TOP-DOWN ARCADE SHOOTER ──', {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.base,
      color: Colors.textMuted,
      align: 'center',
    }).setOrigin(0.5);

    // --- Start Prompt ---
    const isTouchDevice = this.sys.game.device.input.touch;
    const promptMsg = isTouchDevice ? UIText.tapStart : UIText.pressStart;

    const promptText = this.add.text(cx, cy + 60, promptMsg, {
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
      targets: promptText,
      alpha: 0.2,
      duration: UIConstants.duration.verySlow,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Controls hint
    if (!isTouchDevice) {
      this.add.text(cx, cy + 130, 'WASD / Arrow Keys — Move    Mouse — Aim    Click / Space — Fire', {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.xs,
        color: Colors.textMuted,
        align: 'center',
      }).setOrigin(0.5);
    } else {
      this.add.text(cx, cy + 130, 'Left side — Move    Right side — Fire', {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.xs,
        color: Colors.textMuted,
        align: 'center',
      }).setOrigin(0.5);
    }

    // Version
    this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, UIText.version, {
      fontFamily: Typography.fontMono,
      fontSize: Typography.size.xs,
      color: Colors.textMuted,
    }).setOrigin(1, 1);

    // --- Input: Keyboard ENTER ---
    const enterKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    enterKey?.once('down', () => this.startGame());

    // --- Input: Touch / Click anywhere ---
    this.input.once(Phaser.Input.Events.POINTER_UP, () => this.startGame());
  }

  private startGame(): void {
    this.transitionTo(SceneKeys.GAME, 600);
  }
}
