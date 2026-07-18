export const AssetKeys = {
  // Placeholder keys for future phases
  PLAYER: 'player',
  LASER: 'laser',
  BULLET: 'bullet',
  ENEMY: 'enemy',
  EXPLOSION: 'explosion',
} as const;

export type AssetKey = (typeof AssetKeys)[keyof typeof AssetKeys];
