import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { SceneKeys } from '@/core/SceneKeys';
import { AssetKeys } from '@/core/AssetKeys';
import { WORLD, GAME_EVENTS, COLORS, ENEMY } from '@/core/Constants';
import { Player } from '@/entities/Player';
import { Enemy } from '@/entities/Enemy';
import { InputManager, PlayerInputState } from '@/managers/InputManager';
import { WeaponSystem } from '@/systems/WeaponSystem';
import { EnemySystem } from '@/systems/EnemySystem';
import { CollisionSystem } from '@/systems/CollisionSystem';
import { Explosion } from '@/effects/Explosion';
import { DamageNumber } from '@/effects/DamageNumber';
import { GameStateManager } from '@/managers/GameStateManager';
import { GameState } from '@/types/GameState';
import { HUD } from '@/ui/HUD';
import { GameOverOverlay } from '@/ui/GameOverOverlay';
import { WaveSystem } from '@/systems/WaveSystem';
import { WaveBanner } from '@/ui/WaveBanner';
import { LootSystem } from '@/systems/LootSystem';
import { PowerUpSystem } from '@/systems/PowerUpSystem';

export class GameScene extends BaseScene {
  private player!: Player;
  private inputManager!: InputManager;
  private weaponSystem!: WeaponSystem;
  private enemySystem!: EnemySystem;

  private gameStateManager!: GameStateManager;
  private waveSystem!: WaveSystem;
  private lootSystem!: LootSystem;
  private powerUpSystem!: PowerUpSystem;

  private debugText?: Phaser.GameObjects.Text;
  private escKey?: Phaser.Input.Keyboard.Key;

  // Bookkeeping hits counter
  private bulletHits = 0;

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

    // Pass player to EnemySystem for targeting coordination
    this.enemySystem = new EnemySystem(this, this.player);

    // Initialize state manager, wave system, HUD, and Game Over overlays
    this.gameStateManager = new GameStateManager(this);
    this.waveSystem = new WaveSystem(this);

    // Instantiate loot and power-up systems
    this.lootSystem = new LootSystem(this);
    this.powerUpSystem = new PowerUpSystem(this, this.player, this.weaponSystem);

    new HUD(this);
    new GameOverOverlay(this);
    new WaveBanner(this);

    // Bind event bus listeners to decouple systems communication
    this.setupEventListeners();

    // Setup physical collision checks
    new CollisionSystem(
      this,
      this.player,
      this.weaponSystem.getProjectileGroup(),
      this.enemySystem.getGroup()
    );

    // Bind ESC key to toggle Pause state
    if (this.input.keyboard) {
      this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
      this.escKey.on('down', this.togglePause, this);
    }

    this.createCamera();
    this.createDebugUI();
  }

  update(time: number, delta: number): void {
    const currentState = this.gameStateManager.getState();

    // If PAUSED or GAME_OVER, freeze gameplay updates but keep UI ticking
    if (currentState === GameState.PAUSED || currentState === GameState.GAME_OVER) {
      this.updateDebugUI(this.inputManager.getInputState());
      this.updateFpsCounter();
      return;
    }

    // Update active wave state and countdown timer ticks
    this.waveSystem.update(time, delta);

    // Update active power-ups drifting in space and ticks active buff durations
    this.powerUpSystem.update(time, delta);

    // 1. Fetch current player input states
    const inputState = this.inputManager.getInputState();

    // 2. Update player locomotion and aim heading
    this.player.update(inputState);

    // 3. Update active weapon configurations and fire projectile ticks
    this.weaponSystem.update(time, delta, this.player, inputState);

    // 4. Update enemy AI pursuit vectors and spawning triggers
    this.enemySystem.update(time, delta, this.player);

    // 5. Update development debug stats panel
    this.updateDebugUI(inputState);

    // 6. Update base scene features (like base FPS counters if enabled)
    this.updateFpsCounter();
  }

  /**
   * Toggles the active pause state of the gameplay loop.
   */
  private togglePause(): void {
    const state = this.gameStateManager.getState();

    if (state === GameState.PLAYING) {
      this.gameStateManager.setState(GameState.PAUSED);
      this.physics.world.pause();
    } else if (state === GameState.PAUSED) {
      this.gameStateManager.setState(GameState.PLAYING);
      this.physics.world.resume();
    }
  }

  /**
   * Subscribes to central events to drive animations, visual feedback, and counters.
   */
  private setupEventListeners(): void {
    // 1. Listen to enemy deaths to spawn graphic explosions
    this.events.on(
      GAME_EVENTS.ENEMY_DIED,
      (enemy: Enemy) => {
        new Explosion(this, enemy.x, enemy.y);
      },
      this
    );

    // 2. Listen to player damage hits to trigger red ship flash overlays and floating damage text
    this.events.on(
      GAME_EVENTS.PLAYER_HIT,
      (player: Player, enemy: Enemy) => {
        player.setTint(COLORS.PLAYER_DAMAGE).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(ENEMY.PLAYER_HIT_FLASH, () => {
          if (player.active) {
            player.clearTint();
          }
        });

        // Spawn floating red damage text above the player
        new DamageNumber(this, player.x, player.y - 30, enemy.getDamageValue());
      },
      this
    );

    // 3. Listen to bullet impacts to calculate statistics
    this.events.on(
      GAME_EVENTS.BULLET_HIT,
      () => {
        this.bulletHits++;
      },
      this
    );

    // 4. Freeze physics on game over
    this.events.on(
      GAME_EVENTS.GAME_OVER,
      () => {
        this.physics.world.pause();
      },
      this
    );

    // 5. Bind restart flow handlers
    this.events.on(
      GAME_EVENTS.REQUEST_RESTART,
      () => {
        this.gameStateManager.reset();
      },
      this
    );

    this.events.on(
      GAME_EVENTS.GAME_RESTARTED,
      () => {
        this.physics.world.resume();
        this.player.respawn(WORLD.WIDTH / 2, WORLD.HEIGHT / 2);
        this.weaponSystem.reset();
        this.enemySystem.reset();
        this.bulletHits = 0;
      },
      this
    );

    // Clean up event bus handlers on scene shutdowns to prevent memory leaks
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(GAME_EVENTS.ENEMY_DIED);
      this.events.off(GAME_EVENTS.PLAYER_HIT);
      this.events.off(GAME_EVENTS.BULLET_HIT);
      this.events.off(GAME_EVENTS.GAME_OVER);
      this.events.off(GAME_EVENTS.REQUEST_RESTART);
      this.events.off(GAME_EVENTS.GAME_RESTARTED);

      if (this.escKey) {
        this.escKey.off('down');
      }
    });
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
      this.debugText = this.add.text(20, 70, '', {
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

    // GameStateManager metrics
    const stateName = GameState[this.gameStateManager.getState()];
    const score = this.gameStateManager.getScore();
    const kills = this.gameStateManager.getKills();
    const hp = this.gameStateManager.getHealth();
    const survivalTime = this.gameStateManager.getSurvivalTime();
    const accuracy = this.gameStateManager.getAccuracy();
    const shotsFired = this.gameStateManager.getShotsFired();
    const shotsHit = this.gameStateManager.getShotsHit();

    // WaveSystem metrics
    const currentWave = this.waveSystem.getWaveNumber();
    const enemiesRemaining = this.waveSystem.getEnemiesRemaining();
    const enemiesLeftToSpawn = this.waveSystem.getEnemiesLeftToSpawn();
    const waveState = this.waveSystem.getWaveState();
    const countdownVal = this.waveSystem.getCountdownTime();
    const difficultyMultiplier = this.waveSystem.getDifficultyMultiplier();

    // Weapon details
    const weaponName = this.weaponSystem.getWeaponName();
    const cooldown = Math.round(this.weaponSystem.getCooldownRemaining(this.time.now));
    const activeBullets = this.weaponSystem.getActiveBullets();
    const bulletPoolSize = this.weaponSystem.getPoolSize();

    // Enemy details
    const activeEnemies = this.enemySystem.getActiveCount();
    const enemyPoolSize = this.enemySystem.getPoolSize();

    // Phase 7 Power-up details
    const activeItems = this.powerUpSystem.getActiveCount();
    const itemPoolSize = this.powerUpSystem.getPoolSize();
    const shieldCharges = this.player.getShieldCharges();
    const lootDrops = this.lootSystem.getDropsCount();

    const activeBuffsList = this.powerUpSystem
      .getActiveBuffs()
      .map((b) => `${b.name} (${Math.ceil(b.durationRemaining / 1000)}s)`)
      .join(', ');
    const activeBuffsString = activeBuffsList || 'NONE';

    this.debugText.setText(
      `FPS: ${fps}\n\n` +
        'Game State\n' +
        `State: ${stateName}\n` +
        `Survival Time: ${survivalTime}s\n` +
        `Score: ${score}\n` +
        `Kills: ${kills}\n` +
        `Accuracy: ${accuracy}% (${shotsHit} / ${shotsFired})\n\n` +
        'Wave Info\n' +
        `Wave: ${currentWave}\n` +
        `Wave State: ${waveState}\n` +
        `Countdown: ${waveState === 'RESTING' ? countdownVal.toFixed(1) + 's' : 'N/A'}\n` +
        `Enemies Remaining: ${enemiesRemaining}\n` +
        `Enemies Left To Spawn: ${enemiesLeftToSpawn}\n` +
        `Difficulty Multiplier: ${difficultyMultiplier.toFixed(2)}x\n\n` +
        'Loot & Power-ups\n' +
        `Active Items: ${activeItems} / ${itemPoolSize}\n` +
        `Loot Drops Count: ${lootDrops}\n` +
        `Shield Charges: ${shieldCharges}\n` +
        `Active Buffs: ${activeBuffsString}\n\n` +
        'Player Status\n' +
        `HP: ${hp} / 100\n` +
        `Position: ${posX}, ${posY}\n` +
        `Velocity: ${velX}, ${velY}\n` +
        `Speed: ${speed} px/s\n\n` +
        'Aim / Camera\n' +
        `Mouse: ${mouseX}, ${mouseY}\n` +
        `Camera: ${camX}, ${camY}\n\n` +
        'Inputs\n' +
        `Keys: ${activeKeysString}\n\n` +
        'Weapon\n' +
        `Name: ${weaponName}\n` +
        `Cooldown: ${cooldown} ms\n` +
        `Bullets: ${activeBullets} / ${bulletPoolSize}\n\n` +
        'Enemies\n' +
        `Active: ${activeEnemies} / ${enemyPoolSize}`
    );
  }
}
