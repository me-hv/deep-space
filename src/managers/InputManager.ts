import Phaser from 'phaser';

export interface PlayerInputState {
  moveX: number; // -1 to 1
  moveY: number; // -1 to 1
  aimX: number; // Mouse world coordinate X
  aimY: number; // Mouse world coordinate Y
  activeKeys: string[]; // List of currently active physical keys
  isFiring: boolean; // True if mouse left click or spacebar is pressed
}

export class InputManager {
  private scene: Phaser.Scene;
  private keys: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    if (!scene.input.keyboard) {
      throw new Error('Keyboard system is not initialized or available in this scene');
    }

    const keyboard = scene.input.keyboard;
    this.keys = {
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      left: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      down: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      right: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      space: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    };
  }

  /**
   * Translates keyboard and pointer state into PlayerInputState.
   */
  public getInputState(): PlayerInputState {
    let moveX = 0;
    let moveY = 0;
    const activeKeys: string[] = [];

    // Vertical movement check
    if (this.keys.w.isDown || this.keys.up.isDown) {
      moveY = -1;
      if (this.keys.w.isDown) activeKeys.push('W');
      if (this.keys.up.isDown) activeKeys.push('▲');
    } else if (this.keys.s.isDown || this.keys.down.isDown) {
      moveY = 1;
      if (this.keys.s.isDown) activeKeys.push('S');
      if (this.keys.down.isDown) activeKeys.push('▼');
    }

    // Horizontal movement check
    if (this.keys.a.isDown || this.keys.left.isDown) {
      moveX = -1;
      if (this.keys.a.isDown) activeKeys.push('A');
      if (this.keys.left.isDown) activeKeys.push('◀');
    } else if (this.keys.d.isDown || this.keys.right.isDown) {
      moveX = 1;
      if (this.keys.d.isDown) activeKeys.push('D');
      if (this.keys.right.isDown) activeKeys.push('▶');
    }

    // Aim position via mouse coordinates in world coordinates
    const pointer = this.scene.input.activePointer;

    const isFiring = pointer.isDown || this.keys.space.isDown;
    if (this.keys.space.isDown) activeKeys.push('SPACE');

    return {
      moveX,
      moveY,
      aimX: pointer.worldX,
      aimY: pointer.worldY,
      activeKeys,
      isFiring
    };
  }
}
