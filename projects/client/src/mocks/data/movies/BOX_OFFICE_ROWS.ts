import type { MovieResponse } from '@trakt/api';

const REVENUES = [
  29000000,
  24500000,
  18200000,
  12750000,
  9400000,
  7100000,
  5350000,
  3900000,
  2600000,
  1450000,
];

type BoxOfficeRow = {
  revenue: number;
  ids: MovieResponse['ids'];
};

export const BOX_OFFICE_ROWS: ReadonlyArray<BoxOfficeRow> = REVENUES.map(
  (revenue, index) => ({
    revenue,
    ids: {
      trakt: 7001 + index,
      slug: `box-office-${index + 1}`,
      imdb: `tt${7000001 + index}`,
      tmdb: 7001 + index,
    },
  }),
);
