import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { AssetKeys } from '@/core/AssetKeys';
import { WORLD } from '@/core/Constants';
import { Player } from '@/entities/Player';
import { InputManager, PlayerInputState } from '@/managers/InputManager';
import { WeaponSystem } from '@/systems/WeaponSystem';

export class GameScene extends BaseScene {
  private player!: Player;
  private inputManager!: InputManager;
  private weaponSystem!: WeaponSystem;
  private debugText?: Phaser.GameObjects.Text;

  constructor() {
    super(SceneKeys.GAME);
  }

  create(): void {
    // Smooth camera fade in upon entering gameplay
    this.fadeIn(600);

    // Initialize decoupled InputManager
    this.inputManager = new InputManager(this);

    // Orchestrated creation lifecycle steps
    this.createWorld();
    this.weaponSystem = new WeaponSystem(this);
    this.createPlayer();
    this.createCamera();
    this.createDebugUI();
  }

  update(time: number, delta: number): void {
    // 1. Fetch current player input states
    const inputState = this.inputManager.getInputState();

    // 2. Update player locomotion and aim heading
    this.player.update(inputState);

    // 3. Update active weapon configurations and fire projectile ticks
    this.weaponSystem.update(time, delta, this.player, inputState);

    // 4. Update development debug stats panel
    this.updateDebugUI(inputState);

    // 5. Update base scene features (like base FPS counters if enabled)
    this.updateFpsCounter();
  }

  /**
   * Configures the physics boundaries and draws a stable, pre-rendered starfield background.
   */
  private createWorld(): void {
    // Set boundaries for the arcade physics world
    this.physics.world.setBounds(0, 0, WORLD.WIDTH, WORLD.HEIGHT);

    // Generate static, seed-consistent starfield background (avoids visual randomness between runs)
    const starGraphics = this.add.graphics();
    let seed = 12345; // Fixed seed for reproducible star placement
    const pseudoRandom = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    const starCount = 300;
    for (let i = 0; i < starCount; i++) {
      const x = pseudoRandom() * WORLD.WIDTH;
      const y = pseudoRandom() * WORLD.HEIGHT;
      const size = 1 + pseudoRandom() * 2; // Star size: 1px to 3px
      const alpha = 0.2 + pseudoRandom() * 0.6; // Opacity: 0.2 to 0.8

      starGraphics.fillStyle(0xffffff, alpha);
      starGraphics.fillCircle(x, y, size);
    }

    starGraphics.setDepth(-10); // Position behind game entities
  }

  /**
   * Instantiates the player ship at the center of the world.
   */
  private createPlayer(): void {
    const startX = WORLD.WIDTH / 2;
    const startY = WORLD.HEIGHT / 2;
    this.player = new Player(this, startX, startY, AssetKeys.PLAYER);
  }

  /**
   * Sets up camera bounds, lock-follow on player, and active deadzone limits.
   */
  private createCamera(): void {
    const mainCamera = this.cameras.main;
    mainCamera.setBounds(0, 0, WORLD.WIDTH, WORLD.HEIGHT);
    mainCamera.startFollow(this.player, true, 0.08, 0.08); // Follow with lerping smooth lag
    mainCamera.setDeadzone(100, 100); // 100x100 deadzone to suppress minor jitters
  }

  /**
   * Creates the developer HUD stats text panel (visible only in dev mode).
   */
  private createDebugUI(): void {
    const isDev = import.meta.env.DEV;
    if (isDev) {
      this.debugText = this.add.text(20, 20, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '14px',
        color: '#38bdf8', // Neon Sky Blue text
        backgroundColor: 'rgba(2, 6, 23, 0.85)', // Sleek dark translucent background
        padding: { x: 10, y: 8 },
        lineSpacing: 4
      });
      this.debugText.setScrollFactor(0); // Pin to viewport
      this.debugText.setDepth(9999); // Always display on top
    }
  }

  /**
   * Compiles and draws live game parameters inside the debug text panel.
   */
  private updateDebugUI(inputState: PlayerInputState): void {
    if (!this.debugText || !this.player || !this.player.body) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const fps = Math.round(this.game.loop.actualFps);
    const posX = Math.round(this.player.x);
    const posY = Math.round(this.player.y);
    const velX = Math.round(body.velocity.x);
    const velY = Math.round(body.velocity.y);
    const speed = Math.round(body.velocity.length());
    const mouseX = Math.round(inputState.aimX);
    const mouseY = Math.round(inputState.aimY);
    const camX = Math.round(this.cameras.main.scrollX);
    const camY = Math.round(this.cameras.main.scrollY);
    const activeKeysString =
      inputState.activeKeys.length > 0 ? inputState.activeKeys.join(' ') : 'NONE';

    const weaponName = this.weaponSystem.getWeaponName();
    const cooldown = Math.round(this.weaponSystem.getCooldownRemaining(this.time.now));
    const activeBullets = this.weaponSystem.getActiveBullets();
    const poolSize = this.weaponSystem.getPoolSize();
    const shotsFired = this.weaponSystem.getShotsFired();

    this.debugText.setText(
      `FPS: ${fps}\n\n` +
        'Position\n' +
        `X: ${posX}\n` +
        `Y: ${posY}\n\n` +
        'Velocity\n' +
        `X: ${velX}\n` +
        `Y: ${velY}\n\n` +
        'Speed\n' +
        `${speed} px/s\n\n` +
        'Mouse\n' +
        `${mouseX}, ${mouseY}\n\n` +
        'Camera\n' +
        `${camX}, ${camY}\n\n` +
        'Keys\n' +
        `${activeKeysString}\n\n` +
        'Weapon\n' +
        `${weaponName}\n\n` +
        'Cooldown\n' +
        `${cooldown} ms\n\n` +
        'Pool\n' +
        `${activeBullets} / ${poolSize}\n\n` +
        'Shots\n' +
        `${shotsFired}`
    );
  }
}
