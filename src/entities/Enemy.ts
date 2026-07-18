import Phaser from 'phaser';
import { AssetKeys } from '@/core/AssetKeys';
import { ENEMY, COLORS, GAME_EVENTS } from '@/core/Constants';
import { EnemyStats } from '@/config/EnemyConfig';

export enum EnemyState {
  INACTIVE,
  SPAWNING,
  ALIVE,
  DYING
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  private currentState: EnemyState = EnemyState.INACTIVE;
  private health: number = 0;
  private speed: number = 0;
  private damage: number = 0;

  // Weak reference to player or other pursuit targets
  private target: { x: number; y: number } | null = null;

  // TimerEvent to clear damage flashes cleanly
  private flashTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, texture?: string) {
    super(scene, x, y, texture || AssetKeys.ENEMY);
  }

  /**
   * Spawns the enemy at the given coordinates, initializing health and active state.
   */
  public spawn(
    x: number,
    y: number,
    stats: EnemyStats,
    hpMultiplier = 1.0,
    speedMultiplier = 1.0
  ): void {
    this.currentState = EnemyState.ALIVE;
    this.health = Math.round(stats.hp * hpMultiplier);
    this.speed = stats.speed * speedMultiplier;
    this.damage = stats.damage;

    this.setActive(true);
    this.setVisible(true);
    this.setPosition(x, y);
    this.clearTint();

    if (this.body) {
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setEnable(true);
      body.reset(x, y);
    }
  }

  /**
   * Sets the pursuit coordinate target for this entity.
   */
  public setTarget(target: { x: number; y: number } | null): void {
    this.target = target;
  }

  /**
   * Applies damage to this enemy, flashing it white and killing it if HP is depleted.
   */
  public takeDamage(amount: number): void {
    if (this.currentState !== EnemyState.ALIVE) return;

    this.health = Math.max(0, this.health - amount);

    // Trigger visual hit feedback flash
    this.setTint(COLORS.ENEMY_DAMAGE).setTintMode(Phaser.TintModes.FILL);
    if (this.flashTimer) {
      this.flashTimer.destroy();
    }
    this.flashTimer = this.scene.time.delayedCall(ENEMY.HIT_FLASH_DURATION, () => {
      if (this.active) {
        this.clearTint();
      }
    });

    if (this.health <= 0) {
      this.die();
    }
  }

  /**
   * Handles enemy destruction, emitting events for listeners (such as effects and stats).
   */
  public die(): void {
    if (this.currentState !== EnemyState.ALIVE) return;

    this.currentState = EnemyState.DYING;

    // Dispatch death event to decoupled subscribers (Explosions/Scores)
    this.scene.events.emit(GAME_EVENTS.ENEMY_DIED, this);

    this.despawn();
  }

  /**
   * Returns the enemy back to the object pool.
   */
  public despawn(): void {
    this.currentState = EnemyState.INACTIVE;
    this.setActive(false);
    this.setVisible(false);
    this.target = null;

    if (this.flashTimer) {
      this.flashTimer.destroy();
      this.flashTimer = null;
    }

    if (this.body) {
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setEnable(false);
      body.setVelocity(0, 0);
      body.setAcceleration(0, 0);
    }
  }

  /**
   * Processes pursuit tracking updates per frame.
   */
  public update(_time: number, _delta: number): void {
    if (this.currentState !== EnemyState.ALIVE) return;

    if (!this.target) {
      if (this.body) {
        this.body.velocity.set(0, 0);
      }
      return;
    }

    // 1. Calculate heading direction vector to target
    const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);

    // 2. Face travel heading instantly
    this.rotation = angle;

    // 3. Drive arcade physics velocity towards coordinates
    if (this.body) {
      const body = this.body as Phaser.Physics.Arcade.Body;
      this.scene.physics.velocityFromRotation(angle, this.speed, body.velocity);
    }
  }

  /* --- LIFE STATISTICS GETTERS --- */

  public getCurrentState(): EnemyState {
    return this.currentState;
  }

  public getDamageValue(): number {
    return this.damage;
  }

  public getHealth(): number {
    return this.health;
  }
}
