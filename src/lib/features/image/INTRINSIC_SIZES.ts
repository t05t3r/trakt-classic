import type { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';

type IntrinsicSize = Readonly<{ width: number; height: number }>;

export const INTRINSIC_SIZES: Readonly<
  Record<keyof typeof PLACEHOLDERS | 'person', IntrinsicSize>
> = {
  poster: { width: 300, height: 450 },
  fanart: { width: 853, height: 480 },
  avatar: { width: 256, height: 256 },
  person: { width: 118, height: 177 },
};
