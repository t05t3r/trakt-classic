import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
import { matchesTerm } from '$lib/utils/string/matchesTerm.ts';
import { toCardInput } from './_internal/toCardInput.ts';
import type { MediaCardInput } from './toMediaCard.ts';

function toTitles(input: MediaCardInput): ReadonlyArray<string> {
  switch (input.type) {
    case 'movie':
      return [input.movie.title];
    case 'show':
      return [input.show.title];
    case 'season': {
      const { show, season } = input;
      // A generic title is dropped from the season, so its label stands in.
      return [show.title, season.title ?? '', seasonLabel(season.number)];
    }
    case 'episode':
      return [input.show.title, input.episode.title];
  }
}

export function matchesItemTerm(
  item: ListItem | MediaCardInput,
  term: string,
): boolean {
  return toTitles(toCardInput(item)).some((title) => matchesTerm(title, term));
}
