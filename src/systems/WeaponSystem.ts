import Phaser from 'phaser';
import { Weapon } from './Weapon';
import { DefaultWeapon } from './DefaultWeapon';
import { Player } from '@/entities/Player';
import { PlayerInputState } from '@/managers/InputManager';

export class WeaponSystem {
  private scene: Phaser.Scene;
  private activeWeapon: Weapon;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    // Default to the standard machine gun style blaster
    this.activeWeapon = new DefaultWeapon(scene);
  }

  /**
   * Processes input triggers and delegates update ticks down to the active weapon.
   */
  public update(time: number, delta: number, player: Player, inputState: PlayerInputState): void {
    // 1. Process firing requests based on active state and health check
    if (inputState.isFiring && !player.getIsDead()) {
      const muzzlePos = player.getWeaponMuzzlePosition();
      this.activeWeapon.fire(this.scene, muzzlePos, player.rotation, time);
    }

    // 2. Drive physics movement and cleanup updates on active bullet children
    this.activeWeapon.update(time, delta);
  }

  /**
   * Swap out the current weapon (future-proofing hook for weapon upgrades/switches).
   */
  public changeWeapon(weapon: Weapon): void {
    this.activeWeapon = weapon;
  }

  /* --- HUD & STATISTICS GETTERS --- */

  public getWeaponName(): string {
    return this.activeWeapon.name;
  }

  public getCooldownRemaining(time: number): number {
    return Math.max(0, this.activeWeapon.nextFireTime - time);
  }

  public getActiveBullets(): number {
    return this.activeWeapon.getActiveBulletsCount();
  }

  public getPoolSize(): number {
    return this.activeWeapon.poolSize;
  }

  public getShotsFired(): number {
    return this.activeWeapon.shotsFired;
  }

  public getFireRate(): number {
    return this.activeWeapon.fireRate;
  }

  /**
   * Returns the physics projectile group of the active weapon.
   */
  public getProjectileGroup(): Phaser.Physics.Arcade.Group {
    return this.activeWeapon.getProjectileGroup();
  }

  /**
   * Resets active weapon projectile pools.
   */
  public reset(): void {
    this.activeWeapon.reset();
  }
}
