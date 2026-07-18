import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class MenuScene extends BaseScene {
  constructor() {
    super(SceneKeys.MENU);
  }

  create(): void {
    // Fade in camera when entering menu
    this.fadeIn(600);

    // Main Game Title
    const titleText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 80, '★ DEEP SPACE ★', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '64px',
      color: '#38bdf8', // Neon Sky Blue
      stroke: '#0369a1', // Sky-700 stroke
      strokeThickness: 6,
      align: 'center'
    });
    titleText.setOrigin(0.5, 0.5);

    // Decorative Divider Line
    const dividerText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 20,
      '──────────────────────',
      {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '24px',
        color: '#475569', // Slate-600 color
        align: 'center'
      }
    );
    dividerText.setOrigin(0.5, 0.5);

    // Start Prompt
    const promptText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, 'Press ENTER to Start', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '28px',
      color: '#f8fafc', // Slate-50 off-white
      align: 'center'
    });
    promptText.setOrigin(0.5, 0.5);

    // Blinking effect for the prompt
    this.tweens.add({
      targets: promptText,
      alpha: 0.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Version details
    const versionText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'v0.1.0', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '16px',
      color: '#475569' // Slate-600
    });
    versionText.setOrigin(1, 1);

    // Listen for the Enter Key
    const enterKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    enterKey?.once('down', () => {
      // Trigger a smooth transition to Game Scene
      this.transitionTo(SceneKeys.GAME, 600);
    });
  }
}
