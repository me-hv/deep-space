import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { GAME_WIDTH, GAME_HEIGHT } from '@/core/Constants';

export class PreloadScene extends BaseScene {
  constructor() {
    super(SceneKeys.PRELOAD);
  }

  preload(): void {
    // Create loading interface layout
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1e293b, 0.8); // Slate-800 background
    progressBox.fillRect(GAME_WIDTH / 2 - 160, GAME_HEIGHT / 2 - 15, 320, 30);

    const loadingText = this.make.text({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 - 50,
      text: 'LOADING...',
      style: {
        font: '20px "Courier New", Courier, monospace',
        color: '#f8fafc' // Slate-50
      }
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.make.text({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 40,
      text: '0%',
      style: {
        font: '18px "Courier New", Courier, monospace',
        color: '#38bdf8' // Sky-400 accent color
      }
    });
    percentText.setOrigin(0.5, 0.5);

    // Update loader graphics on progress events
    this.load.on('progress', (value: number) => {
      percentText.setText(`${Math.floor(value * 100)}%`);
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1); // Sky-400 loader bar
      progressBar.fillRect(GAME_WIDTH / 2 - 150, GAME_HEIGHT / 2 - 10, 300 * value, 20);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });

    // Mock load some assets if needed or just let it finish immediately.
    // For now we load no assets, so complete will fire immediately.
  }

  create(): void {
    // Smooth fade out transition to Menu Scene
    this.transitionTo(SceneKeys.MENU, 600);
  }
}
