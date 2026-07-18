import Phaser from 'phaser';
import { AssetKeys } from '@/core/AssetKeys';
import { WEAPONS } from '@/core/Constants';

export class Bullet extends Phaser.Physics.Arcade.Sprite {
  private birthTime: number = 0;
  private maxLifetime: number = WEAPONS.DEFAULT.LIFETIME;
  private damage: number = WEAPONS.DEFAULT.DAMAGE;

  // Vector direction representing bullet velocity axis
  private direction: Phaser.Math.Vector2 = new Phaser.Math.Vector2(0, 0);

  // Future modifications status flags
  private isPiercing: boolean = false;
  private isExplosive: boolean = false;
  private isHoming: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number, texture?: string) {
    super(scene, x, y, texture || AssetKeys.BULLET);
  }

  /**
   * Fires the bullet from a specific coordinates point and heading.
   * Optionally overrides the damage value for scaled weapon buffs.
   */
  public fire(x: number, y: number, angle: number, spawnTime: number, damage?: number): void {
    this.setActive(true);
    this.setVisible(true);
    this.setPosition(x, y);
    this.setRotation(angle);

    // Save birth timestamp for drift-free lifetime checks
    this.birthTime = spawnTime;

    // Apply optional damage override (e.g. from Damage Boost buff)
    if (damage !== undefined) {
      this.damage = damage;
    } else {
      this.damage = WEAPONS.DEFAULT.DAMAGE;
    }

    // Cache direction vector
    this.direction.set(Math.cos(angle), Math.sin(angle));

    // Configure and enable physics body
    if (this.body) {
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setEnable(true);

      const speed = WEAPONS.DEFAULT.SPEED;
      body.setVelocity(this.direction.x * speed, this.direction.y * speed);
    }

    // Apply speed-stretch aesthetics (elongated along the axis of movement)
    this.setScale(1.5, 0.85);
  }

  /**
   * Disables visual rendering and physics movement for the entity.
   */
  public deactivate(): void {
    this.setActive(false);
    this.setVisible(false);

    if (this.body) {
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setEnable(false);
      body.setVelocity(0, 0);
      body.setAcceleration(0, 0);
    }
  }

  /**
   * Checked lifecycle tick updates called by the weapon controller.
   */
  public update(time: number, _delta: number): void {
    if (!this.active) return;

    // Deactivate if the bullet exceeds its maximum lifetime
    if (time - this.birthTime >= this.maxLifetime) {
      this.deactivate();
      return;
    }

    // Deactivate if the bullet leaves the physical world boundaries
    const worldBounds = this.scene.physics.world.bounds;
    if (this.x < 0 || this.x > worldBounds.width || this.y < 0 || this.y > worldBounds.height) {
      this.deactivate();
    }
  }

  /* --- FUTURE-PROOF INTERFACE STUBS --- */

  public setDamage(damage: number): void {
    this.damage = damage;
  }

  public getDamage(): number {
    return this.damage;
  }

  public setPiercing(piercing: boolean): void {
    this.isPiercing = piercing;
  }

  public getIsPiercing(): boolean {
    return this.isPiercing;
  }

  public setExplosive(explosive: boolean): void {
    this.isExplosive = explosive;
  }

  public getIsExplosive(): boolean {
    return this.isExplosive;
  }

  public setHoming(homing: boolean): void {
    this.isHoming = homing;
  }

  public getIsHoming(): boolean {
    return this.isHoming;
  }

  public getDirection(): Phaser.Math.Vector2 {
    return this.direction;
  }
}
