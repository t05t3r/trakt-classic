import { type ListedAllResponse, listedAllResponseSchema } from '@trakt/api';
import { z } from 'zod';
import type { ListItem } from '../models/ListItem.ts';
import { mapToTitleEntry } from './mapToTitleEntry.ts';
import { withKnownGenres } from './withKnownGenres.ts';
import { withoutNullSeasonAirDate } from './withoutNullSeasonAirDate.ts';

const ListedRowSchema = z.preprocess(
  (row) => withoutNullSeasonAirDate(withKnownGenres(row)),
  listedAllResponseSchema,
);

function mapListDetails(
  listedItem: ListedAllResponse,
) {
  return {
    id: listedItem.id,
    key: `${listedItem.type}-${listedItem.id}`,
    rank: listedItem.rank,
    notes: listedItem.notes,
    listedAt: new Date(listedItem.listed_at),
  };
}

function mapToListItem(
  itemResponse: ListedAllResponse,
): ListItem {
  return {
    ...mapListDetails(itemResponse),
    ...mapToTitleEntry(itemResponse),
  };
}

// The watchlist contracts leave season and episode rows untyped and the List
// items contracts mistype a season's null air date, so the rows are parsed here.
export function mapToListItems(body: unknown): ListItem[] {
  return ListedRowSchema.array().parse(body).map(mapToListItem);
}
