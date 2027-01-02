import type { ResolvedPathname } from '$app/types';

export type StatsValue =
  | { key: string; text: string; href?: ResolvedPathname; alt?: string }
  | { key: string; minutes: number; alt?: string };

export type StatsRow = {
  key: string;
  label: string;
  values: ReadonlyArray<StatsValue>;
};
