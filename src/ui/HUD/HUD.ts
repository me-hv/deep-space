import Phaser from 'phaser';
import { TopLeftHUD } from './TopLeftHUD';
import { TopRightHUD } from './TopRightHUD';
import { BottomLeftHUD } from './BottomLeftHUD';
import { BottomRightHUD } from './BottomRightHUD';
import { LayoutManager } from '@/ui/LayoutManager';

/**
 * HUD — Orchestrator that composes HUD sub-widgets.
 *
 * GameScene creates exactly one HUD instance. All individual zones are
 * self-contained and event-driven — the HUD itself requires no per-frame
 * updates from the scene loop.
 */
export class HUD {
  private bottomLeft: BottomLeftHUD;

  constructor(scene: Phaser.Scene, layout: LayoutManager) {
    new TopLeftHUD(scene, layout);
    new TopRightHUD(scene, layout);
    this.bottomLeft = new BottomLeftHUD(scene, layout);
    new BottomRightHUD(scene, layout);
  }

  /** Pass weapon name to bottom-left display */
  public setWeaponName(name: string): void {
    this.bottomLeft.setWeaponName(name);
  }
}
