import Phaser from 'phaser';
import { UIConstants } from '@/theme/UIConstants';


export interface SafeArea {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface LayoutAnchors {
  topLeft:     Phaser.Math.Vector2;
  topCenter:   Phaser.Math.Vector2;
  topRight:    Phaser.Math.Vector2;
  bottomLeft:  Phaser.Math.Vector2;
  bottomCenter:Phaser.Math.Vector2;
  bottomRight: Phaser.Math.Vector2;
  center:      Phaser.Math.Vector2;
}

export type DeviceBreakpoint = 'mobile' | 'tablet' | 'desktop';

/**
 * LayoutManager — single source of truth for all UI positioning.
 *
 * All HUD widgets ask this class for their anchor position instead
 * of hardcoding coordinates. Handles safe areas, responsive margins,
 * and screen resize events.
 */
export class LayoutManager {
  private scene: Phaser.Scene;
  private _safeArea: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 };
  private _anchors: LayoutAnchors;
  private _breakpoint: DeviceBreakpoint = 'desktop';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.detectBreakpoint();
    this._anchors = this.computeAnchors();

    // Recompute on resize
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  public topLeft(): Phaser.Math.Vector2 {
    return this._anchors.topLeft;
  }

  public topCenter(): Phaser.Math.Vector2 {
    return this._anchors.topCenter;
  }

  public topRight(): Phaser.Math.Vector2 {
    return this._anchors.topRight;
  }

  public bottomLeft(): Phaser.Math.Vector2 {
    return this._anchors.bottomLeft;
  }

  public bottomRight(): Phaser.Math.Vector2 {
    return this._anchors.bottomRight;
  }

  public center(): Phaser.Math.Vector2 {
    return this._anchors.center;
  }

  public safeArea(): SafeArea {
    return this._safeArea;
  }

  /** Current layout anchors (safe-area adjusted) */
  get anchors(): LayoutAnchors {
    return this._anchors;
  }

  /** Active device breakpoint */
  get breakpoint(): DeviceBreakpoint {
    return this._breakpoint;
  }

  /** Current canvas width (game resolution) */
  get width(): number {
    return this.scene.scale.gameSize.width;
  }

  /** Current canvas height (game resolution) */
  get height(): number {
    return this.scene.scale.gameSize.height;
  }

  /** Margin from edge, already including safe area based on responsive rules */
  get margin(): number {
    if (this._breakpoint === 'mobile') return 24;
    if (this._breakpoint === 'tablet') return 20;
    return 16;
  }

  /**
   * Returns the X position for a left-aligned element including safe area.
   */
  leftX(): number {
    return this._safeArea.left + this.margin;
  }

  /**
   * Returns the X position for a right-aligned element including safe area.
   * Pass the element width to get the starting X (right-anchored).
   */
  rightX(elementWidth = 0): number {
    return this.width - this._safeArea.right - this.margin - elementWidth;
  }

  /**
   * Returns the Y position for a top-aligned element including safe area.
   */
  topY(): number {
    return this._safeArea.top + this.margin;
  }

  /**
   * Returns the Y position for a bottom-aligned element including safe area.
   */
  bottomY(elementHeight = 0): number {
    return this.height - this._safeArea.bottom - this.margin - elementHeight;
  }

  /**
   * Returns true if this is a touch-capable device.
   */
  isTouchDevice(): boolean {
    return this.scene.sys.game.device.input.touch;
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private computeAnchors(): LayoutAnchors {
    const w = this.scene.scale.gameSize.width;
    const h = this.scene.scale.gameSize.height;
    const sa = this._safeArea;
    const m = this.margin;

    return {
      topLeft:      new Phaser.Math.Vector2(sa.left  + m, sa.top    + m),
      topCenter:    new Phaser.Math.Vector2(w / 2,        sa.top    + m),
      topRight:     new Phaser.Math.Vector2(w - sa.right - m, sa.top + m),
      bottomLeft:   new Phaser.Math.Vector2(sa.left  + m, h - sa.bottom - m),
      bottomCenter: new Phaser.Math.Vector2(w / 2,        h - sa.bottom - m),
      bottomRight:  new Phaser.Math.Vector2(w - sa.right - m, h - sa.bottom - m),
      center:       new Phaser.Math.Vector2(w / 2,        h / 2),
    };
  }

  private detectBreakpoint(): void {
    const w = this.scene.scale.gameSize.width;
    if (w <= UIConstants.breakpoint.mobile) {
      this._breakpoint = 'mobile';
    } else if (w <= UIConstants.breakpoint.tablet) {
      this._breakpoint = 'tablet';
    } else {
      this._breakpoint = 'desktop';
    }
  }

  private onResize(): void {
    this._anchors = this.computeAnchors();
    this.detectBreakpoint();
    this.scene.events.emit('layout-updated', this._anchors);
  }

  private shutdown(): void {
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this);
  }
}
