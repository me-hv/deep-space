import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class GameScene extends BaseScene {
  constructor() {
    super(SceneKeys.GAME);
  }

  create(): void {
    // Smooth camera fade in upon entering gameplay
    this.fadeIn(600);

    // Initialize development FPS counter (visible only in development builds)
    this.createFpsCounter(20, 20);

    // Central placeholder text
    const placeholderText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Game Started', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '48px',
      color: '#f8fafc',
      align: 'center'
    });
    placeholderText.setOrigin(0.5, 0.5);
  }

  update(): void {
    // Update FPS indicator statistics
    this.updateFpsCounter();
  }
}
