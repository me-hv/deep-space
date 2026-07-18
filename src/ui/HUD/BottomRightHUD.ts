import Phaser from 'phaser';
import { GAME_EVENTS } from '@/core/Constants';
import { Colors } from '@/theme/Colors';
import { Typography } from '@/theme/Typography';
import { UIConstants } from '@/theme/UIConstants';
import { LayoutManager } from '@/ui/LayoutManager';

/**
 * BottomRightHUD — clean, isolated survival timer.
 *
 * Positioned exactly in the bottom-right corner.
 * Displays only the time.
 */
export class BottomRightHUD extends Phaser.GameObjects.Container {
  private timerValue: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, layout: LayoutManager) {
    const anchor = layout.anchors.bottomRight;
    super(scene, anchor.x, anchor.y);

    // Render only the timer value (no labels) right-and-bottom aligned
    this.timerValue = scene.add
      .text(0, 0, '00:00', {
        fontFamily: Typography.fontMono,
        fontSize: Typography.size.lg, // medium / values size
        color: Colors.textPrimary,
        fontStyle: Typography.weight.bold,
      })
      .setOrigin(1, 1);
    this.add(this.timerValue);

    this.setScrollFactor(0).setDepth(UIConstants.depth.hud as number);
    (scene.add as unknown as { existing: (go: unknown) => void }).existing(this);

    scene.events.on(GAME_EVENTS.TIMER_TICK, this.onTimerTick, this);
    scene.events.on(GAME_EVENTS.GAME_RESTARTED, this.onRestart, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

    // Responsive repositioning
    scene.events.on('layout-updated', () => {
      const a = layout.anchors.bottomRight;
      this.setPosition(a.x, a.y);
    });
  }

  private onTimerTick(seconds: number): void {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    this.timerValue.setText(
      `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    );
  }

  private onRestart(): void {
    this.timerValue.setText('00:00');
  }

  private onShutdown(): void {
    this.scene.events.off(GAME_EVENTS.TIMER_TICK, this.onTimerTick, this);
    this.scene.events.off(GAME_EVENTS.GAME_RESTARTED, this.onRestart, this);
  }
}
