import { z } from 'zod';
import type { ListItem } from '../models/ListItem.ts';
import { EpisodeFieldsSchema } from './mapToEpisodeEntry.ts';
import { MovieFieldsSchema } from './mapToMovieEntry.ts';
import { SeasonFieldsSchema } from './mapToSeason.ts';
import { ShowFieldsSchema } from './mapToShowEntry.ts';
import { mapToTitleEntry } from './mapToTitleEntry.ts';

const ListedFieldsSchema = z.object({
  id: z.number(),
  rank: z.number(),
  listed_at: z.string(),
  notes: z.string().nullish(),
});

const ListedRowSchema = z.discriminatedUnion('type', [
  ListedFieldsSchema.extend({
    type: z.literal('movie'),
    movie: MovieFieldsSchema.nullish(),
  }),
  ListedFieldsSchema.extend({
    type: z.literal('show'),
    show: ShowFieldsSchema.nullish(),
  }),
  ListedFieldsSchema.extend({
    type: z.literal('season'),
    season: SeasonFieldsSchema.nullish(),
    show: ShowFieldsSchema.nullish(),
  }),
  ListedFieldsSchema.extend({
    type: z.literal('episode'),
    episode: EpisodeFieldsSchema.nullish(),
    show: ShowFieldsSchema.nullish(),
  }),
]);

type ListedRow = z.infer<typeof ListedRowSchema>;

function mapListDetails(listedItem: ListedRow) {
  return {
    id: listedItem.id,
    key: `${listedItem.type}-${listedItem.id}`,
    rank: listedItem.rank,
    notes: listedItem.notes,
    listedAt: new Date(listedItem.listed_at),
  };
}

function mapToListItem(itemResponse: ListedRow): ListItem {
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
