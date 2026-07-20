import Phaser from 'phaser';
import { TopLeftHUD } from './TopLeftHUD';
import { TopRightHUD } from './TopRightHUD';
import { BottomLeftHUD } from './BottomLeftHUD';
import { BottomRightHUD } from './BottomRightHUD';
import { UILayoutManager } from '@/ui/UILayoutManager';

export class HUD {
  private bottomLeft: BottomLeftHUD;

  constructor(scene: Phaser.Scene, layout: UILayoutManager) {
    new TopLeftHUD(scene, layout);
    new TopRightHUD(scene, layout);
    this.bottomLeft = new BottomLeftHUD(scene, layout);
    new BottomRightHUD(scene, layout);
  }

  public setWeaponName(name: string): void {
    this.bottomLeft.setWeaponName(name);
  }
}
