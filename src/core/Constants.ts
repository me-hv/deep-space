export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const BG_COLOR = '#020617';

export const WORLD = {
  WIDTH: 4000,
  HEIGHT: 4000,
} as const;

export const PLAYER = {
  MAX_SPEED: 400,
  ACCELERATION: 1600,
  DRAG: 1000,
  MAX_HEALTH: 100,
  MUZZLE_OFFSET: 30,
} as const;

export const WEAPONS = {
  DEFAULT: {
    NAME: 'Default Blaster',
    FIRE_RATE: 200,
    SPEED: 800,
    DAMAGE: 10,
    LIFETIME: 2000,
    POOL_SIZE: 200,
  },
} as const;
