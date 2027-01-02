import type { ResolvedPathname } from '$app/types';
import type { Count } from '#lib/utils/formatting/number/countText.ts';

export type GenreCount = Count & { href: ResolvedPathname };

export type GenreBar = {
  key: string;
  name: string;
  share: number;
  episodes: GenreCount;
  shows: { distinct: number; href: ResolvedPathname };
  movies: GenreCount;
};

export type GenreBarsProps = {
  genres: ReadonlyArray<GenreBar>;
};
