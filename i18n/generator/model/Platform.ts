/**
 * Platforms the i18n generator writes resources for
 */

export const Platform = {
  WEB: 'web',
} as const;

export type Platform = (typeof Platform)[keyof typeof Platform];
