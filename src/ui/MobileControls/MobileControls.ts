import Phaser from 'phaser';
import { VirtualJoystick } from './VirtualJoystick';
import { FireButton } from './FireButton';

export interface MobileInputState {
  moveX: number;
  moveY: number;
  isFiring: boolean;
}

/**
 * MobileControls — orchestrator for VirtualJoystick + FireButton.
 *
 * GameScene owns this object. InputManager reads from it.
 * Neither Joystick nor FireButton know about the other.
 *
 * Positioning:
 * - Joystick: bottom-left quarter of screen
 * - FireButton: bottom-right quarter of screen
 */
export class MobileControls {
  private joystick: VirtualJoystick;
  private fireButton: FireButton;

  constructor(scene: Phaser.Scene) {
    const W = scene.scale.gameSize.width;
    const H = scene.scale.gameSize.height;

    // Joystick: left side, 25% from bottom, 18% from left edge
    const joystickX = W * 0.18;
    const joystickY = H * 0.75;

    // Fire button: right side, 25% from bottom, 82% from left edge
    const fireX = W * 0.82;
    const fireY = H * 0.75;

    this.joystick = new VirtualJoystick(scene, joystickX, joystickY);
    this.fireButton = new FireButton(scene, fireX, fireY);

    // Reposition controls on resize
    scene.scale.on(Phaser.Scale.Events.RESIZE, () => {
      const nW = scene.scale.gameSize.width;
      const nH = scene.scale.gameSize.height;
      this.joystick.setPosition(nW * 0.18, nH * 0.75);
      this.fireButton.setPosition(nW * 0.82, nH * 0.75);
    });

    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown.bind(this));
  }

  /**
   * Returns the current combined mobile input state.
   * InputManager merges this with keyboard/gamepad state.
   */
  public getState(): MobileInputState {
    const js = this.joystick.getState();
    return {
      moveX: js.x,
      moveY: js.y,
      isFiring: this.fireButton.isFiring,
    };
  }

  private shutdown(): void {
    this.joystick.destroy();
    this.fireButton.destroy();
  }
}
