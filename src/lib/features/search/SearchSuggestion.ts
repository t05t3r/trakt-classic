import type { ResolvedPathname } from '$app/types';
import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';

export type SearchSuggestion = Readonly<{
  key: string;
  // Gives the row its type tag.
  kind: 'movie' | 'show' | 'person' | 'list' | 'official';
  href: ResolvedPathname;
  title: string;
  year?: number;
  image: ImageUrl | undefined;
  // Set only where the row shows it, under Birthdays this month.
  birthday?: Date;
  // An official List has none.
  owner?: Readonly<{ name: string; slug: string }>;
  // Translated, in the order they show.
  chips: ReadonlyArray<string>;
}>;
