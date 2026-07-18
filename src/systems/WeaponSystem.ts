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

    // Instantiate DefaultWeapon as our primary blaster
    this.activeWeapon = new DefaultWeapon(scene);
  }

  /**
   * Tracks active keyboard firing ticks.
   */
  public update(time: number, delta: number, player: Player, inputState: PlayerInputState): void {
    // Tick update on active projectiles first
    this.activeWeapon.update(time, delta);

    // Process fire requests if spacebar or left click is held active
    if (inputState.isFiring && player.active) {
      const muzzlePos = player.getWeaponMuzzlePosition();
      this.activeWeapon.fire(this.scene, muzzlePos, player.rotation, time);
    }
  }

  /* --- DATA ACCESSORS --- */

  public getWeaponName(): string {
    return this.activeWeapon.name;
  }

  /**
   * Calculates the remaining cooldown interval before the weapon can fire again.
   */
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

  /* --- STAT MODIFIERS --- */

  public setCooldownMultiplier(multiplier: number): void {
    this.activeWeapon.setCooldownMultiplier(multiplier);
  }

  public setDamageMultiplier(multiplier: number): void {
    this.activeWeapon.setDamageMultiplier(multiplier);
  }
}
