import Phaser from 'phaser';
import { Enemy } from '@/entities/Enemy';
import { ENEMY, WORLD, GAME_EVENTS } from '@/core/Constants';
import { ENEMY_CONFIGS, EnemyType } from '@/config/EnemyConfig';
import { Player } from '@/entities/Player';
import { AssetKeys } from '@/core/AssetKeys';

export class EnemySystem {
  private scene: Phaser.Scene;
  private player: Player;
  private enemyGroup: Phaser.Physics.Arcade.Group;

  // Bookkeeping stats counters
  private enemiesSpawnedCount = 0;
  private enemiesDestroyedCount = 0;

  constructor(scene: Phaser.Scene, player: Player) {
    this.scene = scene;
    this.player = player;

    // Instantiate pooled Arcade Physics group
    this.enemyGroup = scene.physics.add.group({
      classType: Enemy,
      maxSize: ENEMY.POOL_SIZE,
      runChildUpdate: false // Updated manually inside our controller update for precision
    });

    // Pre-create full pool to eliminate runtime memory allocations
    this.enemyGroup.createMultiple({
      active: false,
      visible: false,
      key: AssetKeys.ENEMY,
      repeat: ENEMY.POOL_SIZE - 1
    });

    // Listen to decoupled events to drive spawning and stats tracking
    this.scene.events.on(GAME_EVENTS.ENEMY_DIED, this.handleEnemyDied, this);
    this.scene.events.on(GAME_EVENTS.ENEMY_SPAWN_REQUEST, this.handleSpawnRequest, this);

    // Clean up event listeners when the scene shuts down
    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scene.events.off(GAME_EVENTS.ENEMY_DIED, this.handleEnemyDied, this);
      this.scene.events.off(GAME_EVENTS.ENEMY_SPAWN_REQUEST, this.handleSpawnRequest, this);
    });
  }

  /**
   * Drives pursuit logic updates on active enemies. Spawning is delegated to WaveSystem events.
   */
  public update(time: number, delta: number, _player?: Player): void {
    // Drive AI updates on active enemies
    this.enemyGroup.getChildren().forEach((child) => {
      const enemy = child as Enemy;
      if (enemy.active) {
        enemy.setTarget(this.player);
        enemy.update(time, delta);
      }
    });
  }

  /**
   * Spawns an enemy at a random coordinate off-camera relative to the player using difficulty scaling.
   */
  private handleSpawnRequest(data: { hpMultiplier: number; speedMultiplier: number }): void {
    if (this.player.getIsDead()) return;

    // Generate random angle and distance coordinates
    const angle = Math.random() * Math.PI * 2;
    const distance =
      ENEMY.SPAWN_MIN_DIST + Math.random() * (ENEMY.SPAWN_MAX_DIST - ENEMY.SPAWN_MIN_DIST);

    let spawnX = this.player.x + Math.cos(angle) * distance;
    let spawnY = this.player.y + Math.sin(angle) * distance;

    // Clamp coordinates within world boundaries with a safe safety margin
    const margin = 60;
    spawnX = Phaser.Math.Clamp(spawnX, margin, WORLD.WIDTH - margin);
    spawnY = Phaser.Math.Clamp(spawnY, margin, WORLD.HEIGHT - margin);

    // Fetch an inactive enemy from the pool and spawn it
    const enemy = this.enemyGroup.get(spawnX, spawnY) as Enemy | null;
    if (enemy) {
      enemy.spawn(
        spawnX,
        spawnY,
        ENEMY_CONFIGS[EnemyType.SCOUT],
        data.hpMultiplier,
        data.speedMultiplier
      );
      this.enemiesSpawnedCount++;

      // Dispatch event to decouple HUD and system stats
      this.scene.events.emit(GAME_EVENTS.ENEMY_SPAWNED, enemy);
    }
  }

  /**
   * Callback to log enemy deaths and increment stats.
   */
  private handleEnemyDied(_enemy: Enemy): void {
    this.enemiesDestroyedCount++;
  }

  /* --- HUD & DIAGNOSTICS ACCESSORS --- */

  public getGroup(): Phaser.Physics.Arcade.Group {
    return this.enemyGroup;
  }

  public getActiveCount(): number {
    return this.enemyGroup.countActive(true);
  }

  public getPoolSize(): number {
    return this.enemyGroup.maxSize;
  }

  public getSpawnedCount(): number {
    return this.enemiesSpawnedCount;
  }

  public getDestroyedCount(): number {
    return this.enemiesDestroyedCount;
  }

  /**
   * Resets counts and returns all active enemies back to the pool.
   */
  public reset(): void {
    this.enemiesSpawnedCount = 0;
    this.enemiesDestroyedCount = 0;
    this.enemyGroup.getChildren().forEach((child) => {
      (child as Enemy).despawn();
    });
  }
}
